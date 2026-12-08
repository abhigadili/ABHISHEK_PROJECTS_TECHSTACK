import React, { useState, useEffect, useCallback, useRef } from 'react'
import {
  Button,
  Paper,
  TextField,
  Box,
  Select,
  Typography,
  Alert,
  Divider,
  DateTimePicker,
  DatePicker
} from '@lm-org/rds'
import {
  Autocomplete
} from '@mui/material'
import moment from 'moment'
import * as momenttz from 'moment-timezone'
import lodash from 'lodash'
import { useUiConfig } from '../../../hooks/useUiConfig'
import { useMember } from '../../../hooks/useMember'
import { useProgram } from '../../../hooks/useProgram'
import { useAuth } from '../../../hooks/useAuth'
import { useAlert } from '../../../hooks/useAlert'
import { useMemberAccount } from '../../../hooks/useMemberAccount'
import { useSidenav } from '../../../contexts/SidenavContext'
import { useUtils } from '../../../hooks/useUtils'
import { useAutoFocus } from '../../../hooks/useAutoFocus'
import DialogBox from '../dialog-box/DialogBox'

interface DynamicFormProps {
  refKey?: string
  ignoreClose?: boolean
  record?: any
  handlers?: any
  currentFilter?: any
  memberId?: any
  selectedInput?: any
  parentConfig?: string
  currentTierFilter?: any
  programData?: any
  onClose?: () => void
}

const DynamicForm: React.FC<DynamicFormProps> = ({
  refKey = '',
  ignoreClose = false,
  record = {},
  handlers = {},
  currentFilter = {},
  memberId,
  parentConfig,
  currentTierFilter,
  programData,
  onClose
}) => {
  const [config, setConfig] = useState<any>({})
  const [title, setTitle] = useState('Form')
  const [prevFormState, setPrevFormState] = useState<Record<string, any>>({})
  const [formConfig, setFormConfig] = useState<any[]>([])
  const [template, setTemplate] = useState<any>({})
  const [controls, setControls] = useState<Record<string, string>>({})
  const [doc, setDoc] = useState<any>({})
  const [options, setOptions] = useState<Record<string, any[]>>({})
  const [validationErrors, setValidationErrors] = useState<Record<string, boolean>>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [warningMessage, setWarningMessage] = useState<boolean>(false)
  const [adjustReceiptAlertText, setAdjustReceiptAlertText] = useState<string | null>(null)
  const [requiredFields, setRequiredFields] = useState<string[]>([])
  const [program, setProgram] = useState<any>(null)
  const [isPstTimezone, setIsPstTimezone] = useState<boolean>(false)
  const [dialogOpen, setDialogOpen] = useState<boolean>(false)
  const [dialogConfig, setDialogConfig] = useState<any>(null)
  const [dialogConfirmAction, setDialogConfirmAction] = useState<(() => Promise<void>) | null>(null)
  const [dialogConfirmParam, setDialogConfirmParam] = useState<any>(null)
  const [translateTierNames, setTranslateTierNames] = useState<boolean>(false)
  const [conditionFormField, setConditionFormField] = useState<any>({})
  const [isDropdownSelection, setIsDropdownSelection] = useState<boolean>(false)

  // Debounce timers
  const debounceTimers = useRef<Record<string, NodeJS.Timeout>>({})
  const autocompleteRefs = useRef<Record<string, any>>({})
  const inputRefs = useRef<Record<string, React.RefObject<HTMLInputElement | null>>>({})
  const settingUserRef = useRef<boolean>(false)
  const docRef = useRef<any>(doc)
  // Track if user has manually cleared/typed in autocomplete fields to prevent auto-fill
  const userClearedFields = useRef<Set<string>>(new Set())
  // Store the latest selected value for each field to use in onInputChange
  const latestSelectedValue = useRef<Record<string, any>>({})
  // Track if selectOption already handled the selection (to prevent onChange from overriding)
  const selectOptionHandled = useRef<Record<string, boolean>>({})
  
  // Keep docRef in sync with doc state
  useEffect(() => {
    docRef.current = doc
  }, [doc])

  const { getConfig, getActivityDateFormat, getChildConfig } = useUiConfig()
  const { getLocations, getEnums, getTiers, memberActivity, getMemberHistory, addNote } = useMember()
  const { populateProgramPurses, populateRewardPolicies, populateSegments, populateProgramAggregates } = useProgram()
  const { getUser, fetchUserByIds } = useAuth()
  const { successAlert, errorAlert } = useAlert()
  const { getActiveMemberInfo, fetchLoyaltyInfo, fetchLoyaltyInfoAsync } = useMemberAccount()
  const { closeSidenav, setTitleOfDrawer } = useSidenav()
  const { getTimeZoneOffset, getTierLevels, isFunction, fetchTierNameEnums, getTierDisplayName } = useUtils()

  const memberData = getActiveMemberInfo()
  const userExt = getUser('ext') || {}
  const user = getUser()

  // Action map for different form models
  const actionMap: Record<string, Function> = {
    pursepolicies: populateProgramPurses,
    enums: getEnums,
    locations: getLocations,
    rewardpolicies: populateRewardPolicies,
    users: fetchUserByIds,
    tierlevels: getTiers,
    aggregatepolicies: populateProgramAggregates,
    segments: populateSegments
  }

  useEffect(() => {
    const initialize = async () => {
      if (!refKey) return

      try {
        let configData
        if (parentConfig) {
          configData = getChildConfig(parentConfig, refKey)
        } else {
          configData = await getConfig(refKey)
        }
        setConfig(configData)
        setTitleOfDrawer(configData.title || 'Form')
        setFormConfig(configData.form || [])
        setTemplate(configData.template || {})
        setProgram(memberData?.program || null)

        // Fetch program settings to get translateTierNames setting
        await fetchProgramSettings()
        
        // Initialize doc with record data
        if (record && Object.keys(record).length > 0) {
          const initialDoc = JSON.parse(JSON.stringify(record))
          docRef.current = initialDoc
          setDoc(initialDoc)
        }

        if (configData && configData.checkError) {
          setErrorMessage(configData.warningMessage)
          setWarningMessage(true)
        }

        if (configData && configData.form) {
          configData.form.forEach((element: any) => {
            if (element.type === 'date') {
              if (element.initHandler && typeof handlers[element.initHandler] === 'function') {
                handlers[element.initHandler]()
              }
              if (element.timeZone === 'PST') {
                setIsPstTimezone(true)
              }
            }
          })
        }

        if (configData && configData.adjustReceiptAlertInfo && configData.adjustReceiptAlertInfo.getAdjustReceiptAlert) {
          await adjustTierAlertInfo(configData)
        }

        await initializeForm(configData)
      } catch (error) {
        // Error initializing form
        errorAlert('Failed to load form configuration')
      }
    }

    initialize()
  }, [refKey, memberData])

  // Handle autofocus for fields
  useEffect(() => {
    if (formConfig && formConfig.length > 0) {
      formConfig.forEach((element: any) => {
        if (element.autofocus && inputRefs.current[element.field]?.current) {
          setTimeout(() => {
            inputRefs.current[element.field]?.current?.focus()
          }, 100)
        }
      })
    }
  }, [formConfig])

  const fetchProgramSettings = async () => {
    // Only use program data passed from parent component
    if (programData && programData.enrollSettings && programData.enrollSettings.translateTierNames) {
      setTranslateTierNames(true)
      await fetchTierNameEnums(true)
    } else {
      setTranslateTierNames(false)
    }
  }

  const adjustTierAlertInfo = async (configData: any) => {
    try {
      const currentDate = moment().format('YYYY-MM-DDTHH:mm:ss.SSS')
      const activityType = configData.adjustReceiptAlertInfo.mcpConfigActivity.type
      const srcChannelType = configData.adjustReceiptAlertInfo.mcpConfigActivity.srcChannelType
      const srcChannelID = configData.adjustReceiptAlertInfo.mcpConfigActivity.srcChannelID
      const externalTxnIdPrefix = configData.adjustReceiptAlertInfo.mcpConfigActivity.externalTxnIdPrefix

      const activityparams: any = {
        type: activityType,
        srcChannelType: srcChannelType,
        srcChannelID: srcChannelID,
        date: currentDate,
        externalTxnId: externalTxnIdPrefix + getUser('_id') + '-' + currentDate
      }
      const loyaltyInfo = await fetchLoyaltyInfoAsync(memberId!);
      const loyaltyID = loyaltyInfo.loyaltyID || loyaltyInfo.altID;
      
      
      if (!!loyaltyID) {
        activityparams['loyaltyID'] = loyaltyID
      }
      const activity = await memberActivity(activityparams, 'persist=false')
      if (activity && activity.data && activity.data.mcpConfigInfo) {
        setAdjustReceiptAlertText(activity.data.mcpConfigInfo)
      }
    } catch (error) {
      // Error fetching adjust receipt alert
    }
  }

  const assignFormControlType = async (element: any, readOnly?: boolean) => {
    const { condition, enumType, booleanType, notEnumType } = element
    const field = condition?.field.split('.') || []

    let valueType = doc
    field.forEach((path: string) => {
      if (valueType && valueType[path]) {
        valueType = valueType[path]
      } else {
        valueType = null
      }
    })

    let formControl = notEnumType
    if (condition && 
      ((valueType === 'Enum' && enumType) ||
      (valueType === 'Boolean' && booleanType))) {
      formControl = valueType === 'Enum' ? enumType : booleanType
      formControl.isOptionsLoading = true
      await populateDropdownOptions(formControl)
    }

    let isValueControlAdded = false
    setFormConfig((prev) => {
      const updated = prev.map((control: any) => {
        if (control.field === 'value') {
          isValueControlAdded = true
          return formControl
        }
        return control
      })
      return updated
    })

    if (!isValueControlAdded) {
      setFormConfig((prev) => [...prev, formControl])
    }

    if (!readOnly) {
      setDoc((prev: any) => {
        const updated = { ...prev }
        delete updated[formControl.field]
        return updated
      })
    }
  }

  const onInputChange = (element?: any) => {
    setIsDropdownSelection(false)
    // Track that user is actively typing/clearing this field
    if (element && element.field) {
      userClearedFields.current.add(element.field)
    }
  }

  const clearInput = (element: any) => {
    // Don't clear if a selection was just made
    // Also check if there's a valid value in doc - if so, don't clear
    const hasValue = docRef.current[element.field] || doc[element.field]
    if (!isDropdownSelection && !hasValue) {
      setControls((prev) => ({ ...prev, [element.field]: '' }))
    }
  }

  const initializeForm = async (configData: any) => {
    setTitleOfDrawer(configData.title || 'Form')
    const formConfigData = configData.form || []
    setTemplate(configData.template || {})
    setRequiredFields([])

    const initialDoc: any = { ...doc } // Start with existing doc (from record)
    const initialControls: Record<string, string> = {}

    // First pass: build formConfig and handle dependencyQuery/conditionCheck
    const newFormConfig: any[] = []
    for (const e of formConfigData) {
      newFormConfig.push(e)
      if (e.dependencyQuery) {
        const selectedOption = await populateDropdownOptions(e)
        if (selectedOption && (initialDoc[e.field] === undefined || initialDoc[e.field] === null || initialDoc[e.field] === '')) {
          initialDoc[e.field] = selectedOption
        }
      }
      if (e.conditionCheck) {
        await assignFormControlType(e.conditionCheck, e.readOnly)
      }
    }
    setFormConfig(newFormConfig)

    // Update docRef before second pass to ensure dependent fields can access parent values
    docRef.current = initialDoc

    // Second pass: initialize controls and doc values
    // Process non-dependent fields first, then dependent fields
    const nonDependentFields = newFormConfig.filter(e => !e.dependsOn || e.dependsOn.length === 0)
    const dependentFields = newFormConfig.filter(e => e.dependsOn && e.dependsOn.length > 0)

    const allFieldsInOrder = [...nonDependentFields, ...dependentFields]

    for (const e of allFieldsInOrder) {
      if (['autocomplete', 'multicolumn-autocomplete', 'file'].includes(e['input-type'])) {
        initialControls[e.field] = ''
        addSubscribers(e, initialControls)
        // For autocomplete fields without dependencyQuery but with defaultValue, populate options to resolve defaults
        if (!e.dependencyQuery && e.defaultValue && (initialDoc[e.field] === undefined || initialDoc[e.field] === null || initialDoc[e.field] === '')) {
          const selectedOption = await populateDropdownOptions(e)
          if (selectedOption) {
            initialDoc[e.field] = selectedOption
            docRef.current = { ...initialDoc }
          }
        }
      } else if (e['input-type'] === 'dropdown' && !e.isOptionsLoading) {
        const selectedOption = await populateDropdownOptions(e)
        if (selectedOption && (initialDoc[e.field] === undefined || initialDoc[e.field] === null || initialDoc[e.field] === '')) {
          initialDoc[e.field] = selectedOption
          docRef.current = { ...initialDoc }
        }
      } else if (['datetime', 'date'].includes(e.type) || ['datetime', 'date'].includes(e['input-type'])) {
        if (e.defaultValue === 'current-date') {
          initialDoc[e.field] = new Date()
        } else if (initialDoc[e.field] === undefined || initialDoc[e.field] === null || initialDoc[e.field] === '') {
          // If no existing value and no default, leave it undefined (will show as empty)
          // Don't set to empty string for dates
        }
      } else {
        // Use existing doc value if present, otherwise use defaultValue
        initialDoc[e.field] = initialDoc[e.field] !== undefined ? initialDoc[e.field] : (e.defaultValue || '')
      }
    }

    // Update docRef before setting doc to ensure queries use latest values
    docRef.current = initialDoc
    setDoc(initialDoc)
    setControls(initialControls)
  }

  const onDateChange = async (event: Date | null, element: any) => {
    if (element && element.timeZone === 'PST' && event) {
      const selectedDate = momenttz.tz(event, 'America/Los_Angeles')
      const modifiedDate = selectedDate.format('YYYY-MM-DDTHH:mm:ss')
      if (moment(modifiedDate).isSameOrAfter(moment(element.minDateValue))) {
        const updatedDoc = { ...doc, [element.field]: modifiedDate }
        docRef.current = updatedDoc
        setDoc(updatedDoc)
        // Wait for state update before returning
        await new Promise(resolve => setTimeout(resolve, 0))
      }
    } else if (event) {
      // Convert Date to ISO string for storage, but keep Date object for display
      const dateValue = event instanceof Date ? event.toISOString() : event
      const updatedDoc = { ...doc, [element.field]: dateValue }
      docRef.current = updatedDoc
      setDoc(updatedDoc)
      // Wait for state update before returning
      await new Promise(resolve => setTimeout(resolve, 0))
    } else {
      // Handle null case - clear the field
      const updatedDoc = { ...doc, [element.field]: null }
      docRef.current = updatedDoc
      setDoc(updatedDoc)
      // Wait for state update before returning
      await new Promise(resolve => setTimeout(resolve, 0))
    }
  }

  const getDate = (element: any, range: 'min' | 'max') => {
    if (range === 'min' && element.minDate) {
      return element.minDateValue ? new Date(element.minDateValue) : new Date()
    }
    if (range === 'max' && element.maxDate) {
      return element.maxDateValue ? new Date(element.maxDateValue) : new Date()
    }
    return undefined
  }

  const populateDropdownOptions = async (e: any) => {
    if (!canEdit(e) && !e.dependencyQuery) {
      return null
    }

    try {
      // CRITICAL: Ensure we use the latest docRef.current for query construction
      // This is especially important for dependent fields that need parent field values
      // Wait a tick to ensure docRef.current is fully updated from any previous state changes
      await new Promise(resolve => setTimeout(resolve, 0))
      
      let params: any = { ...(e.queryOptions || {}) }
      // Build query only from what's specified in element.query (after interpolation)
      // filterResponseBasedOn is used to filter the response, not to add to the query
      // constructQuery will use docRef.current internally, which should now have the latest values
      let query = constructQuery({}, e)
      // Ensure query is properly set before stringifying
      params.query = JSON.stringify(query)

      let fetchedOptions: any[] = []

      if (e.options && e.optionsFilterHandler) {
        fetchedOptions = handlers[e.optionsFilterHandler](e.options)
      } else if (e.options) {
        fetchedOptions = e.options
      } else {
        const data = await actionMap[e.model](params)
        fetchedOptions = data || []

        // Handle custom request handler (crh)
        if (e.crh && isFunction(getTierLevels)) {
          const crHandler = getTierLevels
          const crOpts = constructQuery({}, { query: e.crOpts || {} })
          fetchedOptions = crHandler(fetchedOptions, crOpts, e.excludedLevels || [])
        }
      }
      setOptions((prev) => ({
        ...prev,
        [e.field]: fetchedOptions
      }))

      // Handle existing doc value - check if it's a valid option
      // Use docRef.current (not doc) to get the latest value — doc is from the closure and may be stale
      // when called from refreshDependents after a field was cleared
      const currentFieldValue = docRef.current[e.field]
      let hasValidOption = false
      let selectedOption: any = null
      
      if (currentFieldValue) {
        const displayFields = e.displayFields || e.displayKey;
        // Check if current value is already a valid option object
        if (typeof currentFieldValue === 'object' && fetchedOptions.some((opt: any) => opt === currentFieldValue || opt._id === currentFieldValue._id)) {
          hasValidOption = true
          selectedOption = currentFieldValue
        } else {
          // Try to find matching option
          selectedOption = fetchedOptions.find((option: any) => {
            if (typeof option === 'object' && option.value) {
              return option.value === currentFieldValue
            }
            // Also check by display value
            if (displayFields) {
              const optionDisplayValue = getValue(displayFields, option, e)
              if (optionDisplayValue == null || currentFieldValue == null) return optionDisplayValue === currentFieldValue
              return String(optionDisplayValue) === String(currentFieldValue)
            }
            return false
          })
          if (selectedOption) {
            setDoc((prev: any) => ({ ...prev, [e.field]: selectedOption }))
            hasValidOption = true
          }
        }
      }
      
      
      
      // Only set defaultValue if doc[e.field] is not already set or doesn't have a valid option
      const isFieldEmpty = currentFieldValue === null || currentFieldValue === undefined || currentFieldValue === '' || !hasValidOption
      if (e.defaultValue && isFieldEmpty) {
        const defaultValue = _isInterpolated(e.defaultValue)
          ? lodash.get({ memberData, userExt, user, program }, e.defaultValue.slice(1, -1))
          : e.defaultValue
        
        
        // Try multiple comparison strategies to find the matching option
        let foundOption = null
        
        // Strategy 1: Use defaultValueQueryKey if provided
        if (e.defaultValueQueryKey && !foundOption) {
          foundOption = fetchedOptions.find((o: any) => {
            const optionValue = getValue(e.defaultValueQueryKey, o, e)
            if (optionValue == null || defaultValue == null) return optionValue === defaultValue
            return String(optionValue) === String(defaultValue) || optionValue === defaultValue
          })
        }

        // Strategy 2: Try queryKey field if it exists
        if (!foundOption && e.queryKey) {
          foundOption = fetchedOptions.find((o: any) => {
            const optionValue = lodash.get(o, e.queryKey)
            if (optionValue == null || defaultValue == null) return optionValue === defaultValue
            return String(optionValue) === String(defaultValue) || optionValue === defaultValue
          })
        }
        
        // Strategy 3: Try _id field (common case)
        if (!foundOption && defaultValue != null && defaultValue !== '') {
          foundOption = fetchedOptions.find((o: any) => {
            if (o._id) {
              const optionId = String(o._id)
              const defaultValueStr = String(defaultValue)
              const matches = optionId === defaultValueStr || o._id === defaultValue || o._id?.toString() === defaultValueStr
              
              return matches
            }
            return false
          })
        }
        
        // Strategy 4: Use displayFields or displayKey (original logic)
        if (!foundOption) {
          const queryKey = e.displayFields || e.displayKey
          if (queryKey) {
            foundOption = fetchedOptions.find((o: any) => {
              const optionValue = getValue(queryKey, o, e)
              if (optionValue == null || defaultValue == null) return optionValue === defaultValue
              return String(optionValue) === String(defaultValue) || optionValue === defaultValue
            })
          }
        }
        
        // Strategy 5: Direct value comparison if option has a value property
        if (!foundOption) {
          foundOption = fetchedOptions.find((o: any) => {
            if (typeof o === 'object' && o.value !== undefined) {
              if (o.value == null || defaultValue == null) return o.value === defaultValue
              return String(o.value) === String(defaultValue) || o.value === defaultValue
            }
            return false
          })
        }
        
        // Strategy 6: Try name field as fallback
        if (!foundOption && defaultValue) {
          foundOption = fetchedOptions.find((o: any) => {
            if (o.name != null) {
              return String(o.name) === String(defaultValue) || o.name === defaultValue
            }
            return false
          })
        }
        
        if (foundOption) {
          docRef.current = { ...docRef.current, [e.field]: foundOption }
          setDoc((prev: any) => ({ ...prev, [e.field]: foundOption }))
          return foundOption
        }
      } else if (e.setFAD && isFieldEmpty) {
        if (fetchedOptions.length > 0) {
          docRef.current = { ...docRef.current, [e.field]: fetchedOptions[0] }
          setDoc((prev: any) => ({ ...prev, [e.field]: fetchedOptions[0] }))
          return fetchedOptions[0]
        }
      }
      
      // Return the selected option if it exists
      return selectedOption || null
    } catch (error) {
      // Error populating dropdown options
      return null
    }
  }

  const selectAll = (e: React.MouseEvent<HTMLInputElement>, element: any) => {
    if (element.selectAllOnClick) {
      // Find the actual input element - it might be nested inside the target
      const target = e.target as HTMLElement
      const inputElement = target.tagName === 'INPUT' 
        ? target as HTMLInputElement 
        : target.querySelector('input') as HTMLInputElement
      
      if (inputElement && typeof inputElement.select === 'function') {
        inputElement.select()
      }
    }
  }

  const getLabel = (label: string) => {
    if (_isInterpolated(label)) {
      return lodash.get({ memberData, userExt, user, program, doc }, label.slice(1, -1))
    } else {
      return label
    }
  }

  const evalExp = (exp: string) => {
    if (!exp) return false
    try {
      // Safe evaluation - replace with safer alternative if needed
      const context = { doc, memberData, userExt, user, program }
      return new Function('return ' + exp.replace(/\b(doc|memberData|userExt|user|program)\b/g, 'context.$1')).call(context)
    } catch {
      return false
    }
  }

  const onAutoCompleteClose = async (element: any) => {
    const fieldValue = docRef.current[element.field] ?? doc[element.field]
    const controlValue = controls[element.field] || ''
    const displayValue = displayFn(element, element['input-type'] === 'multicolumn-autocomplete')(fieldValue)

    // If a selection was just made (isDropdownSelection is true), don't clear
    // The field should already have the correct value
    if (isDropdownSelection) {
      setPrevFormState((prev) => ({ ...prev, [element.field]: controlValue }))
      if (fieldValue) {
        await refreshDependents(element)
      }
      return
    }

    if (prevFormState[element.field] === controlValue) {
      return
    }

    setPrevFormState((prev) => ({ ...prev, [element.field]: controlValue }))

    // Only clear if displayValue doesn't match AND there's no valid fieldValue
    // If fieldValue exists, it means a valid selection was made
    if (displayValue !== controlValue && !fieldValue) {
      onAutoCompleteSelect(element, null)
      // Only refresh dependents if we're clearing the field (invalid selection)
      await refreshDependents(element)
    } else if (fieldValue) {
      await refreshDependents(element)
    }
  }

  const refreshDependents = async (element: any, changedFields: Set<string> = new Set()) => {
    // Track which fields have been changed to prevent circular resets

    changedFields.add(element.field)
    
    // Ensure docRef.current is up to date before processing dependents
    // This is important for query interpolation to use the latest values
    
    for (let e of formConfig) {
      const { dependsOn = [] } = e || {}
      // Only process fields that depend on the changed field, and skip the field itself
      // Also skip fields that have already been changed in this chain to prevent circular resets
      if (dependsOn.includes(element.field) && e.field !== element.field && !changedFields.has(e.field)) {
        
        setRequiredFields((prev) => prev.filter((rf) => e.field !== rf))

        let isEditAllowed = canEdit(e)
        if (isEditAllowed) {
          let status = await validateFormElement(e)
          isEditAllowed = status
        }

        if (!e.donotResetOnRefresh) {
          // Don't clear date and datetime fields - they should preserve their values
          const isDateField = e.type === 'date' || e.type === 'datetime' ||
                              e['input-type'] === 'date' || e['input-type'] === 'datetime'

          if (e['input-type']?.indexOf('autocomplete') !== -1) {
            // Directly update doc state instead of calling onAutoCompleteSelect to avoid stale closure issues
            let updatedControls: Record<string, string> = {}
            // Update docRef synchronously for downstream reads (addSubscribers uses docRef.current)
            docRef.current = { ...docRef.current, [e.field]: null }
            // Use functional updater to preserve pending text field state changes
            setDoc((prev: any) => ({ ...prev, [e.field]: null }))
            setControls((prev: any) => {
              updatedControls = { ...prev, [e.field]: '' }
              return updatedControls
            })
            setPrevFormState((prev) => ({ ...prev, [e.field]: null }))
            // Clear options to force refresh when field is dependent on another field
            if (e.dependsOn && e.dependsOn.length > 0) {
              setOptions((prev) => ({ ...prev, [e.field]: [] }))
            }
            if (isEditAllowed) {
              // Wait for state to update before calling addSubscribers
              // For dependent fields, use a longer delay to ensure parent value is set in docRef
              const delayMs = (e.dependsOn && e.dependsOn.length > 0) ? 20 : 10
              await new Promise(resolve => setTimeout(resolve, delayMs))
              await addSubscribers(e, updatedControls)
            }
          } else if (e['input-type']?.indexOf('dropdown') !== -1) {
            docRef.current = { ...docRef.current, [e.field]: null }
            setDoc((prev: any) => ({ ...prev, [e.field]: null }))
            if (isEditAllowed) {
              // Wait for state to update before calling populateDropdownOptions
              await new Promise(resolve => setTimeout(resolve, 10))
              await populateDropdownOptions(e)
            }
          } else if (!isDateField) {
            // Only clear non-date/datetime fields
            docRef.current = { ...docRef.current, [e.field]: null }
            setDoc((prev: any) => ({ ...prev, [e.field]: null }))
          }
        } else {
          // donotResetOnRefresh: preserve current value but still re-validate
          // Re-run validation so REQUIRED_ON_CONDITION can re-evaluate with latest parent values
          if (isEditAllowed) {
            await validateFormElement(e)
          }
        }
        // Always refresh dependents recursively regardless of donotResetOnRefresh
        // This ensures transitive dependents and validations are properly propagated
        await refreshDependents(e, changedFields)
      }
    }
  }

  const onAutoCompleteSelect = async (element: any, data: any, controlValue?: string) => {
    setIsDropdownSelection(true)
    
    // Clear any pending debounce timer to prevent it from overriding the selected value
    if (debounceTimers.current[element.field]) {
      clearTimeout(debounceTimers.current[element.field])
      delete debounceTimers.current[element.field]
    }
    
    // Calculate display value for the selected option
    let displayValue = ''
    if (data) {
      if (typeof data === 'string') {
        displayValue = data
      } else {
        // Use the passed controlValue if available, otherwise calculate it
        if (controlValue !== undefined && controlValue !== null && controlValue !== '') {
          displayValue = controlValue
        } else {
          displayValue = getValue(element.displayFields || element.displayKey, data, element) || ''
        }
      }
    }
    
    // CRITICAL: Use docRef.current (not doc) to ensure we have the latest values
    // This prevents stale closure issues where doc might be outdated
    const updatedDoc = { ...docRef.current, [element.field]: data }
    docRef.current = updatedDoc
    setDoc(updatedDoc)

    // Always set controlValue to the display text of the selected option
    // This ensures the autocomplete input shows the selected value
    // Use the calculated displayValue to ensure consistency
    // Set it synchronously to ensure it displays immediately
    setControls((prev) => ({ ...prev, [element.field]: displayValue }))
    
    // Reset the dropdown selection flag after a brief delay to allow normal typing again
    // This prevents the debounced handler from being blocked
    setTimeout(() => {
      setIsDropdownSelection(false)
    }, 200)
    
    // Ensure the selected option is in the options array so it displays correctly
    if (data && !lodash.isEmpty(data)) {
      setOptions((prev) => {
        const currentOptions = prev[element.field] || []
        // Check if the option already exists in the array
        const exists = currentOptions.some((opt: any) => {
          if (typeof data === 'string' && typeof opt === 'string') {
            return opt === data
          }
          // Compare by _id if available, otherwise by display value
          if (data._id && opt._id) {
            return data._id === opt._id
          }
          const dataDisplay = getValue(element.displayFields || element.displayKey, data, element)
          const optDisplay = getValue(element.displayFields || element.displayKey, opt, element)
          return dataDisplay === optDisplay
        })
        
        if (!exists) {
          return { ...prev, [element.field]: [...currentOptions, data] }
        }
        return prev
      })
    }
    
    setValidationErrors((prev) => ({ ...prev, [element.field]: false }))
    if (element.conditionCheck) {
      assignFormControlType(element.conditionCheck)
    }
    
    // Wait for React to process the state update before refreshing dependents
    // This ensures the doc state is fully updated before refreshDependents runs
    await new Promise(resolve => setTimeout(resolve, 50))
    // CRITICAL: Refresh dependents - docRef.current now has the updated doc, so queries will use correct values
    // This must be called to populate dependent fields with the correct query parameters
    await refreshDependents(element)
  }

  const inValidInput = (element: any, options: any[], value: string) => {
    const displayFields = element.displayFields || element.displayKey;
    return !options.find((opt) => getValue(displayFields, opt, element) === value);
  }

  const displayFn = (element: any, isMultiColAutoComplete: boolean) => {
    if (isMultiColAutoComplete) {
      return (location: any) => {
        if (location && !lodash.isEmpty(location)) {
          let value = (element.optionTableColumns || [])
            .map((key: string) => lodash.get(location, key))
            .join('-')
          return value
        } else {
          return ''
        }
      }
    }
    return (obj: any) => {
      if (obj) {
        return getValue(element.displayFields || element.displayKey, obj, element);
      }
      return '';
    }
  }

  const addSubscribers = async (e: any, controlsState: Record<string, string>) => {
    const initialValue = controlsState[e.field] || '';

    // Load initial options immediately (like Angular version)
    const initialOptions = await _filter('', e);
    setOptions((prev) => ({ ...prev, [e.field]: initialOptions || [] }));

    // Apply default value immediately if it exists and field is not already set
    // Only apply on initial load, not if user has manually cleared
    if (e.defaultValue && !userClearedFields.current.has(e.field)) {
      let defaultValue = _isInterpolated(e.defaultValue)
        ? lodash.get({ memberData, userExt, user, program }, e.defaultValue.slice(1, -1))
        : e.defaultValue
      let queryKey = e.defaultValueQueryKey || e.displayFields
      let defaultOption = initialOptions.find((x: any) => {
        const optVal = lodash.get(x, queryKey)
        if (optVal == null || defaultValue == null) return optVal === defaultValue
        return optVal === defaultValue || String(optVal) === String(defaultValue)
      })
      if (defaultOption) {
        const displayValue = displayFn(e, e['input-type'] === 'multicolumn-autocomplete')(defaultOption)
        // Use onAutoCompleteSelect to ensure all related logic is executed
        onAutoCompleteSelect(e, defaultOption, displayValue)
        // Refresh dependents
        // await refreshDependents(e)
      }
    }

    if (e.field === 'file') {
      return // File handling will be done separately
    }

    // Set up debounced search
    const handleInputChange = (value: string) => {
      // Clear existing timer
      if (debounceTimers.current[e.field]) {
        clearTimeout(debounceTimers.current[e.field])
      }

      // Don't update control value if a selection was just made (isDropdownSelection is true)
      // This prevents the typed value from overriding the selected value
      // Reset the flag after a short delay to allow normal typing again
      if (!isDropdownSelection) {
        // Update control value immediately
        setControls((prev) => ({ ...prev, [e.field]: value }))
      } else {
        // Reset the flag after a brief moment to allow normal typing
        setTimeout(() => {
          setIsDropdownSelection(false)
        }, 100)
      }

      // Handle clearFields
      if (e.clearFields) {
        e.clearFields.forEach((clearField: string) => {
          let formCfg = formConfig.find((x) => x.field === clearField)
          let isDisabled = evalExp(formCfg?.disableBasedOn || 'false')
          if (isDisabled === false) {
            if (!requiredFields.includes(clearField)) {
              setRequiredFields((prev) => [...prev, clearField])
            }
          }
          if (docRef.current[clearField] && formCfg && isDisabled) {
            const fieldIndex = requiredFields.indexOf(clearField)
            if (fieldIndex !== -1) {
              setRequiredFields((prev) => prev.filter((_, idx) => idx !== fieldIndex))
            }
            setDoc((prev: any) => ({ ...prev, [clearField]: '' }))
          }
        })
      }

      // Debounce the API call
      debounceTimers.current[e.field] = setTimeout(async () => {
        // Check if a selection was made while this timer was running
        // If so, don't override the control value
        const hasSelection = docRef.current[e.field] && 
          (typeof docRef.current[e.field] === 'object' ? !lodash.isEmpty(docRef.current[e.field]) : !!docRef.current[e.field])
        
        // If there's a selection and the typed value doesn't match the selected display value, skip updating control
        if (hasSelection && value) {
          const selectedValue = docRef.current[e.field]
          let selectedDisplayValue = ''
          if (typeof selectedValue === 'string') {
            selectedDisplayValue = selectedValue
          } else if (selectedValue) {
            selectedDisplayValue = displayFn(e, e['input-type'] === 'multicolumn-autocomplete')(selectedValue) || ''
          }
          // If the typed value doesn't match the selected display value, a selection was made
          // Don't override the control value
          if (selectedDisplayValue && value !== selectedDisplayValue) {
            // A selection was made, just update options but don't change control value
            const filtered = await _filter(value, e)
            let opts = filtered || []
            setOptions((prev) => ({ ...prev, [e.field]: opts || [] }))
            return
          }
        }
        
        const filtered = await _filter(value, e)
        let opts = filtered || []

        const displayFields = e.displayFields || e.displayKey
        const keyToUse = Array.isArray(e.displayFields) ? e.displayFields[0] : displayFields
        if (e.createIfNotExists && !opts.find((o: any) => getValue(displayFields, o, e) === value) && value) {
          opts.unshift({
            [keyToUse]: value
          })
        }

        const nullify = () => {
          if (!e.firstEleInForm) {
            return opts
          }
          let docValue
          const currentVal = docRef.current[e.field]
          if (typeof currentVal === 'object' && currentVal !== null) {
            docValue = JSON.parse(JSON.stringify(currentVal))
          } else {
            docValue = currentVal
          }
          if (value && opts && inValidInput(e, opts, value)) {
            docValue = null
          }
          if (docValue && opts.find((x: any) => x._id === docValue._id) && value &&
            value === displayFn(e, e['input-type'] === 'multicolumn-autocomplete')(docValue)) {
            return []
          }
          return opts
        }

        // Fix validation check context
        // Check if there's a valid selected value in doc first
        const currentDocValue = docRef.current[e.field]
        const hasValidSelection = currentDocValue && 
          (typeof currentDocValue === 'object' ? !lodash.isEmpty(currentDocValue) : !!currentDocValue)
        
        if (value && opts) {
          // If there's a valid selection, check if the control value matches the selected value
          if (hasValidSelection) {
            if (typeof currentDocValue === 'object') {
              const selectedDisplayValue = displayFn(e, e['input-type'] === 'multicolumn-autocomplete')(currentDocValue)
              // If control value matches the selected object's display value, it's valid
              if (selectedDisplayValue === value) {
                setValidationErrors((prev) => ({ ...prev, [e.field]: false }))
              } else {
                // Otherwise check if the input value is in the options
                setValidationErrors((prev) => ({ ...prev, [e.field]: inValidInput(e, opts, value) }))
              }
            } else if (typeof currentDocValue === 'string') {
              // For string selections (createIfNotExists), check if it matches
              if (currentDocValue === value) {
                setValidationErrors((prev) => ({ ...prev, [e.field]: false }))
              } else {
                // Otherwise check if the input value is in the options
                setValidationErrors((prev) => ({ ...prev, [e.field]: inValidInput(e, opts, value) }))
              }
            } else {
              // Fallback: check if input value is in options
              setValidationErrors((prev) => ({ ...prev, [e.field]: inValidInput(e, opts, value) }))
            }
          } else {
            // No valid selection, check if input value is in options
            setValidationErrors((prev) => ({ ...prev, [e.field]: inValidInput(e, opts, value) }))
          }
        } else {
          // No value or no options, clear validation error
          setValidationErrors((prev) => ({ ...prev, [e.field]: false }))
        }

        // Only auto-fill default value if user hasn't manually cleared/typed in this field
        const userHasCleared = userClearedFields.current.has(e.field)
        
        if (e.defaultValue && !userHasCleared) {
          let defaultValue = _isInterpolated(e.defaultValue)
            ? lodash.get({ memberData, userExt, user, program }, e.defaultValue.slice(1, -1))
            : e.defaultValue
          // Use defaultValueQueryKey if provided, otherwise use first displayField or displayKey
          const queryKey = e.defaultValueQueryKey || (Array.isArray(e.displayFields) ? e.displayFields[0] : (e.displayField || e.displayKey))
          defaultValue = opts.find((x: any) => getValue(queryKey, x, e) === defaultValue)
          defaultValue = defaultValue || opts[0]
          if (defaultValue && !docRef.current[e.field]) {
            const displayValue = displayFn(e, e['input-type'] === 'multicolumn-autocomplete')(defaultValue)
            onAutoCompleteSelect(e, defaultValue, displayValue)
            setControls((prev) => ({ ...prev, [e.field]: displayValue }))
            await refreshDependents(e)
          }
          setOptions((prev) => ({ ...prev, [e.field]: nullify() }))
        } else if (e.setFAD && !docRef.current[e.field] && !userHasCleared) {
          let defaultValue = opts[0]
          if (defaultValue) {
            const displayValue = displayFn(e, e['input-type'] === 'multicolumn-autocomplete')(defaultValue)
            onAutoCompleteSelect(e, defaultValue, displayValue)
            setControls((prev) => ({ ...prev, [e.field]: displayValue }))
            await refreshDependents(e)
          }
          setOptions((prev) => ({ ...prev, [e.field]: nullify() }))
        } else {
          // Only clear if there's no value AND no selection was made
          const hasSelection = docRef.current[e.field] && 
            (typeof docRef.current[e.field] === 'object' ? !lodash.isEmpty(docRef.current[e.field]) : !!docRef.current[e.field])
          
          if (!value && !hasSelection) {
            onAutoCompleteSelect(e, null, '')
            setControls((prev) => ({ ...prev, [e.field]: '' }))
          }
          // Don't update control value if a selection exists - keep the display value
          setOptions((prev) => ({ ...prev, [e.field]: nullify() }))
        }
      }, 500)
    }

    // Store handler for later use and trigger initial load if there's a value
    autocompleteRefs.current[e.field] = handleInputChange

    // If there's an initial value, trigger the handler
    if (initialValue) {
      handleInputChange(initialValue)
    }
  }

  const constructTemplatePayLoad = (template: any, activity: any, type?: string) => {
    for (let key in template) {
      if (template.hasOwnProperty(key)) {
        if (type === 'alternate' && lodash.get(activity, key)) {
          continue
        }
        let value = template[key]
        let isValueSet = false
        if (_isInterpolated(value)) {
          value = value.split("||")
          for (let v of value) {
            v = v.trim()
            v = lodash.get({ doc, memberData, userExt, user, program, memberId, record }, v.slice(1, -1))
            if (v) {
              value = v
              isValueSet = true
              break
            }
          }
        } else {
          isValueSet = true
        }
        if (!isValueSet) {
          value = undefined
        }
        lodash.set(activity, key, value)
      }
    }
    return activity
  }

  const prepareActivity = (data: any) => {
    const currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm:ss.SSS')
    const { template: templateData, alternateTemplate } = config;
    let temp: any = {}
    if (data.loyaltyID) {
      temp.loyaltyID = data.loyaltyID
    } else {
      temp.memberID = data.member
    }
    let activity: any = Object.assign({}, temp)
    activity.externalTxnId = config.extTxnPrefix + getUser('_id') + '-' + currentDate
    constructTemplatePayLoad(templateData, activity)
    if (alternateTemplate) {
      constructTemplatePayLoad(alternateTemplate, activity, 'alternate')
    }
    if (config.extCouponCodePrefix) {
      activity.couponCode =
        (_isInterpolated(config.extCouponCodePrefix) ?
          lodash.get({ doc, memberData, userExt, user, program, memberId, record }, config.extCouponCodePrefix.slice(1, -1)) : config.extCouponCodePrefix) +
          (config.couponCodePrefixOp || '') + activity.couponCode
    }
    if (activity.ext && activity.ext.comment === null) {
      delete activity.ext.comment
    }
    if (Object.keys(templateData).includes('ext.lob') && (!activity.ext || !activity.ext.lob)) {
      activity.ext = activity.ext || {}
      activity.ext.lob = 'Other'
    }
    let activityDateFormat = getActivityDateFormat()
    if (activity.ext && activity.ext.lockDate) {
      if (!moment.isMoment(activity.ext.lockDate)) {
        activity.ext.lockDate = moment(activity.ext.lockDate).startOf('day')
      }
      if (!isPstTimezone) {
        activity.ext.lockDate = moment(activity.ext.lockDate.format('YYYY-MM-DDTHH:mm:ss.SSS')).utc()
      } else {
        const endOfDayUTC = momenttz.utc(activity.ext.lockDate).endOf('day')
        const pacificTime = endOfDayUTC.tz('America/Los_Angeles', true)
        const adjustedPacificTime = pacificTime.add(-pacificTime.utcOffset(), 'minutes')
        activity.ext.lockDate = adjustedPacificTime.format('YYYY-MM-DDTHH:mm:ss.SSS')
      }
      if (activityDateFormat && activityDateFormat.type === 'local') {
        activity.ext.lockDate = moment(activity.ext.lockDate)
          .local()
          .format(activityDateFormat.format || 'YYYY-MM-DDTHH:mm:ss.SSS')
      }
    }
    if (!activity.date) {
      activity.date = moment(currentDate).format(activityDateFormat?.format || 'YYYY-MM-DDTHH:mm:ss.SSS')
    }
    if (config && config.checkValue) {
      return activity
    }
    activity.value = parseFloat(activity.value || 0)
    return activity
  }

  const _isInterpolated = (k: any) => {
    const s = typeof k === 'string' ? k : ''
    return s.startsWith('{') && s.endsWith('}')
  }

  const getQueryPaload = () => {
    if (!config.qpTemplate) {
      return ''
    }
    const qp = constructQuery({}, { query: config.qpTemplate })
    const queryEntries = Object.entries(qp)
    const queryPayload = queryEntries.map((e) => e.join('=')).join('&')
    return queryPayload
  }

  const constructQuery = (query: any, element: any, cxt?: any) => {
    // Use docRef.current to ensure we always have the latest doc state for query interpolation
    // Include currentFilter in context for query interpolation (e.g., {currentFilter.programIds})
    // CRITICAL: Always get the latest docRef.current value at query time (not at function call time)
    // This ensures that when dependent fields query, they use the most recent parent field values
    // For example, when 'item' field queries after 'property' is selected, it will have doc.property.ext.siteId
    // ALWAYS read docRef.current fresh - never cache it, always read it at the moment of interpolation
    // Always create/update context with the latest docRef.current
    // This is critical for dependent fields that need parent field values
    // CRITICAL: Always read docRef.current directly, never use a cached value
    const latestDoc = docRef.current
    if (!cxt) {
      cxt = { 
        doc: latestDoc,  // Always read fresh, don't cache
        memberData, 
        userExt, 
        user, 
        program: (program && Object.keys(program).length > 0) ? program : memberData.program,
        currentFilter: currentFilter,
        memberId: memberId,
        record: record
      }
    } else {
      // Update existing context with latest docRef.current - always read fresh
      cxt.doc = latestDoc
    }
    
    // Handle both element.query and direct query object
    let queryTemplate: any = {}
    if (element && element.query) {
      queryTemplate = element.query
    } else if (element && typeof element === 'object' && !Array.isArray(element) && !element.field && !element.model) {
      // If element itself looks like a query object (has query operators but no form field properties)
      queryTemplate = element
    } else if (element && element.query !== undefined) {
      queryTemplate = element.query || {}
    }
    
    // Handle ext.departments - check if it contains interpolated values like {"$in": "{user.departments}"}
    if (queryTemplate['ext.departments']) {
      const deptValue = queryTemplate['ext.departments']
      // Check if it's an object with $in that contains an interpolated string
      if (typeof deptValue === 'object' && deptValue.$in && typeof deptValue.$in === 'string' && _isInterpolated(deptValue.$in)) {
        // It's an interpolated value like {"$in": "{user.departments}"}
        // Let it be processed in the normal flow below - it will interpolate the $in value recursively
        // Don't delete it
      } else if (_isInterpolated(deptValue)) {
        // Direct interpolated value
        // It will be interpolated below, so don't delete it
      } else {
        // Legacy handling - only if not interpolated (direct value or already processed)
        const userDept = user?.departments
        const userExtDept = user?.ext?.departments
        if (userDept?.length || userExtDept?.length) {
          queryTemplate['ext.departments'] = { $in: userDept?.length ? userDept : userExtDept }
        } else {
          // Only delete if it's not an interpolated value that will be processed
          delete queryTemplate['ext.departments']
        }
      }
    }
    if (queryTemplate['divisions'] && !user.divisionCheckEnabled) {
      delete queryTemplate['divisions']
    }
    
    if (queryTemplate && Object.keys(queryTemplate).length > 0) {
      for (let key of Object.keys(queryTemplate)) {
        if (!queryTemplate.hasOwnProperty(key)) {
          continue
        }
        let value = queryTemplate[key]
        
        // Handle nested objects (like {"$in": "{userExt.siteAccess}"} or {"$gte": "{doc.date}"})
        if (value && typeof value === 'object' && !Array.isArray(value)) {
          // Check if this is a MongoDB operator object (like $in, $gte, $lte, etc.)
          const isMongoOperator = Object.keys(value).some(k => k.startsWith('$'))
          
          if (isMongoOperator) {
            // Process MongoDB operators - interpolate values within operators
            // CRITICAL: Always read docRef.current fresh for each interpolation
            const updatedCxt = { ...cxt, doc: docRef.current }
            const processedOperator: any = {}
            for (const opKey of Object.keys(value)) {
              const opValue = value[opKey]
              if (_isInterpolated(opValue)) {
                // Interpolate the operator value
                // CRITICAL: Read docRef.current fresh right before interpolation
                updatedCxt.doc = docRef.current
                const interpolationPath = opValue.slice(1, -1)
                const interpolatedValue = lodash.get(updatedCxt, interpolationPath)
                if (interpolatedValue !== undefined) {
                  processedOperator[opKey] = interpolatedValue
                } else {
                  // If interpolation fails, skip this operator key
                  continue
                }
              } else if (opValue && typeof opValue === 'object' && !Array.isArray(opValue)) {
                // Nested object in operator - recursively process
                // CRITICAL: Always read docRef.current fresh before recursive call
                updatedCxt.doc = docRef.current
                processedOperator[opKey] = constructQuery({}, { query: opValue }, updatedCxt)
              } else if (Array.isArray(opValue)) {
                // Array in operator - process each element
                // CRITICAL: Always read docRef.current fresh before processing array
                updatedCxt.doc = docRef.current
                processedOperator[opKey] = opValue.map((x: any) => {
                  if (_isInterpolated(x)) {
                    // CRITICAL: Read docRef.current fresh for each interpolation
                    updatedCxt.doc = docRef.current
                    const interpolationPath = x.slice(1, -1)
                    return lodash.get(updatedCxt, interpolationPath) ?? x
                  } else if (typeof x === 'object' && !Array.isArray(x)) {
                    // CRITICAL: Read docRef.current fresh before recursive call
                    updatedCxt.doc = docRef.current
                    return constructQuery({}, { query: x }, updatedCxt)
                  }
                  return x
                })
              } else {
                // Handle CURRENT_DATE string in operator values
                if (opValue === 'CURRENT_DATE') {
                  processedOperator[opKey] = new Date().toISOString()
                } else {
                  processedOperator[opKey] = opValue
                }
              }
            }
            // Only add operator if it has at least one valid key
            if (Object.keys(processedOperator).length > 0) {
              // For $in operators, skip if array is empty
              if (processedOperator.$in && Array.isArray(processedOperator.$in) && processedOperator.$in.length === 0) {
                continue
              }
              query[key] = processedOperator
            }
          } else {
            // Regular nested object - recursively process
            // CRITICAL: Always read docRef.current fresh before recursive call
            const updatedCxt = { ...cxt, doc: docRef.current }
            updatedCxt.doc = docRef.current  // Ensure it's absolutely fresh
            const nestedQuery = constructQuery({}, { query: value }, updatedCxt)
            // Only add if nested query has content
            if (Object.keys(nestedQuery).length > 0) {
              query[key] = nestedQuery
            }
          }
        } else if (Array.isArray(value)) {
          // Ensure nested queries in arrays use the latest docRef.current
          // CRITICAL: Always read docRef.current fresh before processing array
          const updatedCxt = { ...cxt, doc: docRef.current }
          query[key] = value.map((x: any) => {
            if (_isInterpolated(x)) {
              // CRITICAL: Read docRef.current fresh for each interpolation
              updatedCxt.doc = docRef.current
              const interpolationPath = x.slice(1, -1)
              return lodash.get(updatedCxt, interpolationPath) ?? x
            } else if (typeof x === 'object' && !Array.isArray(x)) {
              // CRITICAL: Read docRef.current fresh before recursive call
              updatedCxt.doc = docRef.current
              return constructQuery({}, { query: x }, updatedCxt)
            } else {
              return x
            }
          }).filter((x: any) => x !== undefined) // Remove undefined values
        } else {
          // Primitive value - check for interpolation
          if (_isInterpolated(value)) {
            // CRITICAL: Always read docRef.current fresh right before interpolation
            cxt.doc = docRef.current
            const interpolationPath = value.slice(1, -1)
            const interpolatedValue = lodash.get(cxt, interpolationPath)
            // Debug: Log interpolation for critical fields like ext.siteId
            if (key === 'ext.siteId' || interpolationPath.includes('property.ext.siteId')) {
              // console.log('[constructQuery] Interpolating', key, 'path:', interpolationPath, 'value:', interpolatedValue, 'doc.property:', cxt.doc?.property)
            }
            value = interpolatedValue
          }
          
          // Handle CURRENT_DATE string (can appear as direct value or after failed interpolation)
          if (value === 'CURRENT_DATE') {
            query[key] = new Date().toISOString()
            continue
          }
          
          // Include null values explicitly - they are valid query values (e.g., parVal: null for enums)
          if (value !== undefined) {
            // For $in operators, don't set empty arrays - skip the condition instead
            if (key === '$in' && (Array.isArray(value) && value.length === 0)) {
              // Skip this condition - don't add it to the query
              continue
            }
            query[key] = value
          } else if (value === null) {
            // Explicitly handle null values - they should be included in the query
            query[key] = null
          } else if (key === '$in') {
            // Skip empty $in arrays
            continue
          }
          // Note: If value is undefined and not null, the key won't be added to the query
          // This is intentional - undefined values mean the field shouldn't be in the query
        }
        
        // Clean up empty objects and arrays after processing
        if (query[key] !== null && lodash.isObject(query[key]) && !Array.isArray(query[key]) && lodash.isEmpty(query[key])) {
          delete query[key]
        }
        // Also remove empty arrays for $in operators
        if (Array.isArray(query[key]) && query[key].length === 0) {
          delete query[key]
        }
      }
    }
    return query
  }

  const _filter = async (value: string, element: any, opts?: any[]): Promise<any[]> => {
    value = value || ''
    let options: any = { limit: 0 }
    if (element.initLimit) {
      options.limit = element.initLimit
    }
    if (!value && !options.limit) {
      options.limit = 100   
    }
    const hasInitLimit = options.limit > 0
    const isUserTyping = value.length > 0
    if (!canEdit(element) && !hasInitLimit && !isUserTyping) {
      return []
    }
    if (element.queryOptions) {
      Object.assign(options, element.queryOptions)
    }
    if (opts) {
      const displayFields = element.displayFields || element.displayFields || element.displayKey
      let obj = opts.find((o: any) => getValue(displayFields, o, element) === value)
      if (obj) {
        return [obj]
      }
    }
    const filterValue = value.toLowerCase()
    // For queries, use the first displayField if array, or displayKey if string
    const queryKey = Array.isArray(element.displayFields) ? element.displayFields[0] : (element.displayField || element.displayKey)
    let filterQuery: any = {}
    
    // Build filter query based on model type and filterOnFields
    // Handle custom filterOnFields (for rewardpolicies, etc.) - always create $or if filterOnFields exists
    if (element.filterOnFields && element.filterOnFields.length) {
      filterQuery = filterQuery || {}
      filterQuery.$or = filterQuery.$or || []
      element.filterOnFields.forEach((field: string) => {
        filterQuery.$or.push({ [field]: { $regex: filterValue, $options: 'i' } })
      })
    } else if (value) {
      // Build filter query based on model type (only if no filterOnFields and value exists)
      if (element.model === 'locations') {
        filterQuery = {
          $or: [
            { name: { $regex: filterValue, $options: 'i' } },
            { desc: { $regex: filterValue, $options: 'i' } },
            { 'ext.txnCenterId': { $regex: filterValue, $options: 'i' } }
          ]
        }
      } else if (element.model === 'enums') {
        filterQuery = {
          [queryKey || 'label']: { $regex: filterValue, $options: 'i' }
        }
      } else if (element.model === 'segments') {
        filterQuery = {
          [queryKey || 'name']: { $regex: filterValue, $options: 'i' }
        }
      }
    }
    
    
    const baseQuery = constructQuery({}, element)
    const query = { ...baseQuery, ...filterQuery }
    // Build query only from what's specified in element.query (after interpolation)
    // filterResponseBasedOn is used to filter the response, not to add to the query
    const queryString = JSON.stringify(query)
    
    const params: any = {
      query: queryString
    }
    
   
    const { query: optionsQuery, ...restOptions } = options || {}
    if (optionsQuery) {
      // Exclude query property from options if present
    }
    Object.assign(params, restOptions)
    
    // CRITICAL: Ensure query is always set after merging options (defensive programming)
    params.query = queryString

    try {
      let r = await actionMap[element.model](params)
      if (element.filterHandler && typeof handlers[element.filterHandler] === 'function') {
        return handlers[element.filterHandler](r)
      }
      if (!element.filterResponseBasedOn || element.filterResponseBasedOn !== 'ext.siteId') {
        return r || []
      }
      return (r || []).filter((response: any) => {
        let trimData = (field: string) => {
          if (!field) {
            return []
          }
          return field.split(',').map((v: string) => v.trim())
        }
        let getNegativeSiteIds = (data: string[]) => {
          return data.filter((v: string) => v.startsWith('-')).map((v: string) => v.substring(1))
        }
        let hasNegativeSiteIds = (data: string[]): boolean => {
          return !!data.find((d: string) => d.startsWith('-'))
        }
        let enumSiteIds = getValue(element.filterResponseBasedOn, response)
        let data = enumSiteIds && trimData(enumSiteIds)
        if (!data || !data.length) {
          return true
        }
        // Use docRef.current to get the latest property value (not stale state)
        let selectedSiteId = getValue(element.filterResponseBasedOn, docRef.current.property || doc.property)
        if (hasNegativeSiteIds(data)) {
          return !getNegativeSiteIds(data).includes(selectedSiteId)
        }
        return data.includes(selectedSiteId)
      })
    } catch (error) {
      // Error filtering options
      return []
    }
  }

  const onSubmit = async () => {
    setErrorMessage(null);
    if (config && config.submitHandler && handlers && handlers[config.submitHandler]) {
      const { template: templateData } = config
      let data = constructTemplatePayLoad(templateData, {})
      try {
        await handlers[config.submitHandler](data, getQueryPaload())
        successAlert(config.successMessage || 'Request Processed Successfully')
        closeSidenav()
      } catch (error: any) {
        setWarningMessage(false)
        setErrorMessage(error.errorMessage || config.errorMessage || 'Unable to process the request')
      } finally {
        return
      }
    }
    if (config && config.activityoverride) {
      let formDate = new Date(doc.date)
      let timeZone = 'UTC'
      if (config.activityoverride.pickTzFrom && doc) {
        timeZone = lodash.get(doc, config.activityoverride.pickTzFrom)
      }
      let startDate: any = moment(formDate).startOf('day')
      let startOffset = getTimeZoneOffset(timeZone, startDate.toDate())
      startDate = startDate.add(startOffset, 'minutes').format('YYYY-MM-DDTHH:mm:ss.SSS') + 'Z'
      let endDate: any = moment(formDate).endOf('day')
      let endOffset = getTimeZoneOffset(timeZone, endDate.toDate())
      endDate = endDate.add(endOffset, 'minutes').format('YYYY-MM-DDTHH:mm:ss.SSS') + 'Z'
      let locationName = doc && doc.location && doc.location.name
      let formValue = doc && doc.value
      let activity = {
        query: JSON.stringify({
          'ext.checkNbr': doc && doc.checkNbr,
          srcChannelID: locationName,
          date: {
            $gte: startDate,
            $lte: endDate
          },
          status: 'Processed'
        }),
        sort: JSON.stringify({ date: -1 }),
        select: 'loyaltyID'
      }

      if (config && config.largeValueCheck && formValue >= config.largeValueCheck.maxValues.all) {
        setDialogConfig({
          header: config.largeValueCheck.header,
          data: config.largeValueCheck.largeAdjustmentMessage.replace('%d', formValue),
          viewType: config.largeValueCheck.viewType,
          enableBtn: true,
          config: config.largeValueCheck,
          class: 'cnfrm-area'
        })
        setDialogConfirmParam(activity)
        setDialogConfirmAction(async () => {
          await confirmPostActivity(activity)
        })
        setDialogOpen(true)
        return
      } else {
        return await confirmPostActivity(activity)
      }
    }

    if (config && config.largeValueCheck) {
      let formValue = doc.value
      let purseName = doc && doc.purse && doc.purse.name
      let maxValues = config.largeValueCheck.maxValues

      if (purseName in maxValues) {
        if (formValue >= maxValues[purseName]) {
          setDialogConfig({
            header: config.largeValueCheck.header,
            data: config.largeValueCheck.largeAdjustmentMessage
              .replace('%purseName', purseName)
              .replace('%formValue', formValue),
            viewType: config.largeValueCheck.viewType,
            enableBtn: true,
            config: config.largeValueCheck,
            class: 'cnfrm-area'
          })
          setDialogConfirmAction(() => postActivity)
          setDialogOpen(true)
          return
        } else {
          return postActivity()
        }
      }
    }
    return postActivity()
  }

  const confirmPostActivity = async (activity: any) => {
    try {
      const activityHistories = await getMemberHistory(activity)
      if (!activityHistories || activityHistories.length === 0) {
        return postActivity()
      }
      setDialogConfig({
        header: config && config.activityoverride && config.activityoverride.header,
        data:
          config &&
          config.activityoverride &&
          config.activityoverride.alertmessage.replace('%s', activityHistories[0].loyaltyID),
        viewType: config && config.activityoverride && config.activityoverride.viewType,
        enableBtn: true,
        config: config[config.childConfig],
        class: 'cnfrm-area'
      })
      setDialogConfirmAction(() => postActivity)
      setDialogOpen(true)
    } catch (error) {
      // Error confirming post activity
      return postActivity()
    }
  }

  const transform = (value: any, type: string) => {
    switch (type) {
      case 'number':
        return Number(value)
      case 'date':
        return new Date(value)
      default:
        return value
    }
  }

  const validateFormElement = async (e: any) => {
    const { validations = [], requiredOptions = [] } = e || {}
    let isValid = true
    if (!validations || !validations.length) {
      return isValid
    }
    for (let validation of validations) {
      switch (validation.category) {
        case 'DISABLE_IF_NO_INPUT': {
          const status = await checkValidation(validation, { doc: docRef.current, memberData, userExt, user, program })
          if (!status) {
            // Disable field logic would go here
            const ix = requiredFields.indexOf(e.field)
            if (ix !== -1) {
              setRequiredFields((prev) => prev.filter((_, idx) => idx !== ix))
            }
            return status
          } else {
            if (!requiredFields.includes(e.field)) {
              setRequiredFields((prev) => [...prev, e.field])
            }
          }
          break
        }
        case 'REQUIRED_ON_CONDITION': {
          if (requiredOptions && requiredOptions.length) {
            // Use docRef.current to get latest values (doc state may be stale in async flows)
            const latestDoc = docRef.current
            for (let i in e.dependsOn) {
              const dependentValue = latestDoc[e.dependsOn[i]]
              let valueToCheck = dependentValue
              // For object values (dropdown selections), extract display value using the dependent element's config
              if (typeof dependentValue === 'object' && dependentValue !== null) {
                const depElement = formConfig.find((x: any) => x.field === e.dependsOn[i])
                const displayKey = depElement?.displayFields || depElement?.displayKey || depElement?.queryKey
                if (displayKey) {
                  valueToCheck = getValue(displayKey, dependentValue, depElement)
                }
              }
              if (requiredOptions[i].length && (requiredOptions[i].includes(dependentValue) || requiredOptions[i].includes(valueToCheck))) {
                if (!requiredFields.includes(e.field)) {
                  setRequiredFields((prev) => [...prev, e.field])
                }
              } else {
                const ix = requiredFields.indexOf(e.field)
                if (ix !== -1) {
                  setRequiredFields((prev) => prev.filter((_, idx) => idx !== ix))
                }
              }
            }
          }
        }
      }
    }
    return isValid
  }

  const checkValidation = async (validation: any, activity: any) => {
    const { model, key, category, query: queryTemplate, queryOptions, label, requiredOn } = validation
    const value = lodash.get(activity, key)
    if (model) {
      let query = constructQuery({}, { query: queryTemplate || {} }, activity)
      let params = {
        query: JSON.stringify(query),
        ...constructQuery({}, { query: queryOptions || {} })
      }
      let data: any[] = []
      let isEmptyQuery = true
      if (!lodash.isEmpty(query)) {
        isEmptyQuery = false
        data = await actionMap[model](params)
      }
      switch (category) {
        case 'SHOULD_EXIST': {
          if (!data.length) {
            errorAlert(`Invalid value for ${label}`)
            return false
          }
          break
        }
        case 'ALLOW_EMPTY_IF_NO_INPUT': {
          if (data.length !== 0 && !value) {
            errorAlert(`Please use correct value for ${label}`)
            return false
          }
          break
        }
        case 'DISABLE_IF_NO_INPUT': {
          if (!data || data.length === 0 || Object.keys(data).length === 0 || isEmptyQuery) {
            return false
          }
          break
        }
      }
    } else {
      if (!value) {
        errorAlert(`No value for ${label}`)
        return false
      }
      if (requiredOn && !requiredOn.includes(value)) {
        return false
      }
    }
    return true
  }

  const validateActivity = async (activity: any): Promise<boolean> => {
    const { validations = [] } = config
    let isValid = true
    if (!validations || !validations.length) {
      return isValid
    }
    for (let validation of validations) {
      const status = await checkValidation(validation, activity)
      if (!status) {
        return status
      }
    }
    return isValid
  }

  const isRequired = (element: any) => {
    try {
      return eval(element.required) || requiredFields.includes(element.field)
    } catch {
      return element.required || requiredFields.includes(element.field)
    }
  }

  const replaceExpression = (expression: string, obj: any) => {
    const regex = /{{\s*([\w.]+)\s*}}/g

    return expression.replace(regex, (match, keyPath) => {
      const objNameMatch = keyPath.match(/^(\w+)\./)
      const objName = objNameMatch ? objNameMatch[1] : ''

      if (objName && keyPath.startsWith(objName + '.')) {
        keyPath = keyPath.slice(objName.length + 1)
      }

      const keys = keyPath.split('.')
      let value = obj

      for (let key of keys) {
        if (value && value[key] !== undefined) {
          value = value[key]
        } else {
          return ''
        }
      }

      return value
    })
  }

  const isInvalidActivity = () => {
    for (let element of formConfig) {
      let value = doc[element.field]
      if (isRequired(element)) {
        if (typeof value === 'object') {
          if (element.type === 'datetime' || element.type === 'date') {
            if (!value) {
              return true
            }
          } else if (lodash.isEmpty(value)) {
            return true
          }
        } else if (!value) {
          if (element.type === 'number') {
            if (value !== 0) {
              return true
            }
          } else {
            return true
          }
        }
      }
      if (element.hasOwnProperty('min') && element.min > doc[element.field]) {
        return true
      }
      let minDateValue = element.minDateValue ? element.minDateValue : new Date()

      if (element.type === 'date' && ((element.minDateValue && new Date(doc[element.field]).getTime() < new Date(element.minDateValue).getTime()) ||
        (element.maxDateValue && new Date(doc[element.field]).getTime() > new Date(element.maxDateValue).getTime()))) {
        return true
      }

      if (element.type === 'datetime' && ((element.maxDate && new Date(doc[element.field]).getTime() > new Date().getTime()) ||
        (element.minDate && new Date(doc[element.field]).getTime() < new Date(minDateValue).getTime()))) {
        return true
      }
      if (element.type === 'number' && element.disallowNegative && doc[element.field] < 0) {
        return true
      }
    }
    return false
  }

  const getValue = (path: string | string[], data: any, cfg?: any) => {
    if (typeof data === 'string' && !path) {
      return data
    }
    let keys: string[] = []
    if (Array.isArray(path)) {
      keys = path
    } else {
      keys = [path]
    }
    let displayFormat = cfg && cfg.displayFormat
    let result = displayFormat || ''
    keys.forEach((k: string, i: number) => {
      let value = ''
      
      // Check if this is a tier-related field and translateTierNames is enabled
      if (k === 'level.name' && translateTierNames) {
        // Get the tier name first
        const tierName = k.split('.').reduce((o: any, i: string) => o ? o[i] : o, data) || ''
        
        // Try to get display name from enum mapping
        if (tierName) {
          const displayName = getTierDisplayName(tierName)
          value = displayName || tierName // Fallback to original tier name if no mapping found
        } else {
          value = tierName
        }
      } else {
        value = k?.split('.').reduce((o: any, i: string) => o ? o[i] : o, data) || ''
      }
      
      if (displayFormat) {
        result = result.replace(`$${i + 1}`, value)
      } else {
        result = result ? (value ? result + (cfg?.seperator || '') + value : result) : value
      }
    })
    return result || ''
  }

  const canEdit = (e: any) => {
    if (e && e.readOnly) {
      return false
    }
    if (e && e.dependsOn) {
      // Use docRef.current to get the latest doc state for dependency checks
      for (let key of e.dependsOn) {
        let value = lodash.get(docRef.current, key)
        if (value instanceof Date) {
          continue
        } else if (!value || (typeof value === 'object' && lodash.isEmpty(value))) {
          return false
        }
      }
    }
    if (e && e.readOnly) {
      return false
    }
    return true
  }

  const changeHandler = (element: any, newValue?: string) => {
    setDoc((prev: any) => {
      let updatedDoc = { ...prev }

      // Handle number type conversion
      if (element.type === 'number') {
        const valueToConvert = newValue !== undefined ? newValue : prev[element.field]
        if (valueToConvert) {
          updatedDoc[element.field] = Number(valueToConvert)
        }
      }

      // Call onChange handler if it exists
      if (element.onChange && typeof handlers[element.onChange] === 'function') {
        const handlerResult = handlers[element.onChange](element, updatedDoc)
        // Merge handler result but preserve the field we're updating
        updatedDoc = { ...updatedDoc, ...handlerResult }
        // Ensure our field value is preserved
        if (newValue !== undefined) {
          updatedDoc[element.field] = element.type === 'number' ? Number(newValue) : newValue
        } else if (prev[element.field] !== undefined) {
          updatedDoc[element.field] = element.type === 'number' ? Number(prev[element.field]) : prev[element.field]
        }
      }

      return updatedDoc
    })
  }

  const onChangeDropdown = async (element: any, value: any) => {
    if (value !== undefined) {
      // Find the full option object from the display value
      const displayFields = element.displayFields || element.displayFields || element.displayKey
      const selectedOption = options[element.field]?.find((opt: any) =>
        getValue(displayFields, opt, element) === value
      )
      if (selectedOption !== undefined) {
        // Update value first
        setDoc((prev: any) => {
          const updatedDoc = { ...prev, [element.field]: selectedOption }
          docRef.current = updatedDoc
          return updatedDoc
        })
        // Wait for state update, then call changeHandler (matches Angular behavior)
        await new Promise(resolve => setTimeout(resolve, 0))
        changeHandler(element)
      }
    }
    await refreshDependents(element)
  }

  const postActivity = async () => {
    let program: any, index: number
    setErrorMessage(null)
    try {
      let progFrom = config.pickProgFrom
      let member: any
      if (!progFrom) {
        member = memberId
      } else {
        program = lodash.get({ doc, memberData, userExt, user, program }, progFrom)
        index = currentFilter.programIds.indexOf(program)
        if (currentFilter.memberIds[index].length > 1 &&
          currentFilter.memberIds[index].includes(memberId)) {
          member = JSON.parse(JSON.stringify(memberId))
        } else {
          member = currentFilter.memberIds[index][0]
        }
      }
      let loyaltyInfo: any = await fetchLoyaltyInfoAsync(member)
      let loyaltyID = loyaltyInfo?.loyaltyID || loyaltyInfo?.altID
      const payload = prepareActivity({ loyaltyID, member })
      const isValid = await validateActivity(payload)
      if (!isValid) {
        return
      }
      let activity = await memberActivity(payload, getQueryPaload())
      let isSuccess = activity && activity.data && activity.data.status === 'Processed'
      if (config && config.mandatoryAction) {
        let hasMandatoryAction = activity && activity.log && activity.log.find((log: any) => {
          return log.action.indexOf(config.mandatoryAction) > -1
        })
        if (!hasMandatoryAction) {
          throw new Error('Mandatory action not found')
        }
      }
      if (isSuccess) {
        let notesField = config.notesField
        if (notesField && doc[notesField]) {
          let noteParams = {
            note: doc[notesField],
            memberId: member
          }
          try {
            await addNote(noteParams)
          } catch (err) {
            // Ignore note errors
          }
        }
      }
      let refresh = config.closeHandler
      // Also check for closeSideNavWith and map to appropriate handler
      if (!refresh && config.closeSideNavWith) {
        // Map closeSideNavWith values to handler names
        const handlerMap: Record<string, string> = {
          'Activity': 'populateHistory',
          'Coupon': 'populateCoupons',
          'Purse': 'populatePurses'
        }
        refresh = handlerMap[config.closeSideNavWith]
      }
      if (refresh) {
        setTimeout(() => {
          if (handlers.hasOwnProperty(refresh)) {
            // For populateHistory, ensure it refreshes with current date range
            if (refresh === 'populateHistory') {
              handlers[refresh](true, null, false) // fetch=true, dateFilter=null, needSetActiveFilter=false
            } else {
              handlers[refresh]()
            }
          }
        }, 2000)
      }
      let message = 'Activity Processed Successfully'
      if (config.successMessage) {
        message = replaceExpression(config.successMessage, payload)
      }
      successAlert(message)
      closeSidenav()
    } catch (error: any) {
      setWarningMessage(false)
      setErrorMessage(error.errorMessage || config.errorMessage || 'Unable to process Activity')
    }
  }

  const handleDialogClose = () => {
    setDialogOpen(false)
    setDialogConfig(null)
    setDialogConfirmAction(null)
    setDialogConfirmParam(null)
  }

  const handleDialogConfirm = async () => {
    if (dialogConfirmAction) {
      await dialogConfirmAction()
      handleDialogClose()
    }
  }

  const renderField = (element: any) => {
    // Use docRef.current as primary — it's updated synchronously in all onChange/select handlers.
    // Fall back to doc for fields that only update via setDoc functional updaters.
    // Use ?? (not ||) so falsy values like 0 and "" are preserved.
    const fieldValue = docRef.current[element.field] ?? doc[element.field]
    const controlValue = controls[element.field] || ''
    const isRequiredField = isRequired(element)
    let isDisabled = !canEdit(element) || evalExp(element.disableBasedOn || 'false')

    // Disable dependent autocomplete/multicolumn-autocomplete fields if they have no options
    if (!isDisabled && ['autocomplete', 'multicolumn-autocomplete'].includes(element['input-type'])) {
      const isDependent = element.dependsOn && element.dependsOn.length > 0
      const hasNoOptions = !options[element.field] || options[element.field].length === 0
      if (isDependent && hasNoOptions) {
        isDisabled = true
      }
    }

    if (element.hide) {
      return null
    }

    const fieldId = `field-${element.field}`

    switch (element['input-type']) {
      case 'dropdown':
        return (
          <Select
            key={element.field}
            id={`${element.field}-select`}
            label={`${getLabel(element.label)}${isRequiredField ? '*' : ''}`}
            value={fieldValue ? getValue(element.displayFields || element.displayKey, fieldValue, element) : ''}
            onChange={(value) => onChangeDropdown(element, value)}
            options={options[element.field]?.map((option: any) => {
              const displayValue = getValue(element.displayFields || element.displayKey, option, element)
              return {
                value: displayValue,
                label: displayValue
              }
            }) || []}
            disabled={isDisabled}
            className="mt-2 mb-1"
          />
        )

      case 'autocomplete':
        return (
          <Box key={element.field}>
            <Autocomplete
              freeSolo={element.createIfNotExists}
              options={options[element.field] || []}
              value={fieldValue || null}
              inputValue={controlValue}
              isOptionEqualToValue={(option: any, value: any) => {
                // Compare options to match selected value correctly
                if (!option || !value) return option === value
                if (typeof option === 'string' && typeof value === 'string') {
                  return option === value
                }
                // Compare by _id if available (most reliable)
                if (option._id && value._id) {
                  return option._id === value._id
                }
                // Compare by display value as fallback
                const optionDisplay = getValue(element.displayFields || element.displayKey, option, element)
                const valueDisplay = getValue(element.displayFields || element.displayKey, value, element)
                return optionDisplay === valueDisplay && optionDisplay !== ''
              }}
              onOpen={async () => {
                // Load options when autocomplete is opened if not already loaded
                if (!options[element.field] || options[element.field].length === 0) {
                  const initialOptions = await _filter('', element);
                  setOptions((prev) => ({
                    ...prev,
                    [element.field]: initialOptions || []
                  }));
                }
              }}
              onInputChange={(event, newInputValue, reason) => {
                // When reason is 'reset' or 'selectOption', it means a value was selected from the dropdown
                // 'selectOption' fires when user clicks/selects an option
                // 'reset' fires when the input is reset (e.g., after selection)
                // This can fire BEFORE or AFTER onChange, so we need to handle both cases
                if (reason === 'reset' || reason === 'selectOption') {
                  // For 'selectOption', newInputValue is the display value from getOptionLabel
                  // We need to find the actual option object from the options array
                  let selectedOption: any = null
                  if (reason === 'selectOption' && newInputValue) {
                    // Find the option that matches this display value
                    const currentOptions = options[element.field] || []
                    selectedOption = currentOptions.find((opt: any) => {
                      const optDisplay = getValue(element.displayFields || element.displayKey, opt, element)
                      return optDisplay === newInputValue
                    })
                    
                    // If we found the option, set it immediately so Autocomplete can display it
                    if (selectedOption) {
                      // Mark that selectOption handled this selection
                      selectOptionHandled.current[element.field] = true
                      // Store in ref for onChange to use
                      latestSelectedValue.current[element.field] = selectedOption
                      
                      // CRITICAL: Ensure the option is in the options array BEFORE setting the value
                      // Use functional update to ensure it happens synchronously
                      setOptions((prev) => {
                        const prevOptions = prev[element.field] || []
                        const exists = prevOptions.some((opt: any) => {
                          if (selectedOption._id && opt._id) {
                            return selectedOption._id === opt._id
                          }
                          const selectedDisplay = getValue(element.displayFields || element.displayKey, selectedOption, element)
                          const optDisplay = getValue(element.displayFields || element.displayKey, opt, element)
                          return selectedDisplay === optDisplay && selectedDisplay !== ''
                        })
                        if (!exists) {
                          return { ...prev, [element.field]: [...prevOptions, selectedOption] }
                        }
                        return prev
                      })
                      
                      // Update doc immediately so value prop is set
                      // Update docRef first for immediate access
                      const updatedDoc = { ...doc, [element.field]: selectedOption }
                      docRef.current = updatedDoc
                      setDoc(updatedDoc)
                    }
                  } else {
                    // For 'reset', get the selected value from ref (set in onChange) or from current doc
                    selectedOption = latestSelectedValue.current[element.field] || doc[element.field] || docRef.current[element.field]
                  }
                  
                  let displayValue = newInputValue
                  
                  // If newInputValue is empty or we have a selected value, calculate display value
                  if (!newInputValue && selectedOption !== undefined && selectedOption !== null) {
                    if (typeof selectedOption === 'string') {
                      displayValue = selectedOption
                    } else if (selectedOption) {
                      displayValue = getValue(element.displayFields || element.displayKey, selectedOption, element) || ''
                    }
                  } else if (newInputValue) {
                    // newInputValue is provided, use it (it's from getOptionLabel)
                    displayValue = newInputValue
                  }
                  
                  // Only update if we have a valid display value
                  if (displayValue) {
                    setControls((prev) => {
                      // Only update if different to avoid unnecessary re-renders
                      if (prev[element.field] !== displayValue) {
                        return { ...prev, [element.field]: displayValue }
                      }
                      return prev
                    })
                  }
                  
                  // Clear the ref if it exists (but keep it for onChange if reason is 'selectOption')
                  if (reason === 'reset' && latestSelectedValue.current[element.field] !== undefined) {
                    delete latestSelectedValue.current[element.field]
                  }
                  return
                }
                // For other reasons (input, clear), update normally
                onInputChange(element)
                if (autocompleteRefs.current[element.field]) {
                  autocompleteRefs.current[element.field](newInputValue)
                }
              }}
              onChange={(event, newValue) => {
                // If selectOption already handled this, we still need to update doc and call handlers
                // but we can skip setting control value since it's already set
                const wasHandledBySelectOption = selectOptionHandled.current[element.field]
                if (wasHandledBySelectOption) {
                  // Clear the flag
                  delete selectOptionHandled.current[element.field]
                }
                
                // Store the selected value in ref IMMEDIATELY (before any async operations)
                // This ensures onInputChange can access it even if it fires before state updates
                latestSelectedValue.current[element.field] = newValue
                
                // Calculate display value immediately for inputValue update
                let displayValue = ''
                if (newValue) {
                  if (typeof newValue === 'string') {
                    displayValue = newValue
                  } else {
                    displayValue = getValue(element.displayFields || element.displayKey, newValue, element) || ''
                  }
                }
                
                // CRITICAL: Ensure the selected option is in the options array BEFORE setting the value
                // Autocomplete needs the option to exist in the array to display it
                if (newValue) {
                  setOptions((prev) => {
                    const currentOptions = prev[element.field] || []
                    // Check if the option already exists
                    const exists = currentOptions.some((opt: any) => {
                      if (typeof newValue === 'string' && typeof opt === 'string') {
                        return opt === newValue
                      }
                      if (newValue._id && opt._id) {
                        return newValue._id === opt._id
                      }
                      const newValueDisplay = getValue(element.displayFields || element.displayKey, newValue, element)
                      const optDisplay = getValue(element.displayFields || element.displayKey, opt, element)
                      return newValueDisplay === optDisplay && newValueDisplay !== ''
                    })
                    
                    if (!exists) {
                      // Add the selected option to the array immediately
                      return { ...prev, [element.field]: [...currentOptions, newValue] }
                    }
                    return prev
                  })
                }
                
                // Clear any pending debounce timer first
                if (debounceTimers.current[element.field]) {
                  clearTimeout(debounceTimers.current[element.field])
                  delete debounceTimers.current[element.field]
                }
                
                // Update doc and docRef immediately (synchronously)
                const updatedDoc = { ...doc, [element.field]: newValue }
                docRef.current = updatedDoc
                setDoc(updatedDoc)

                // Update inputValue IMMEDIATELY and FORCE update (use functional update to ensure it happens)
                // But only if selectOption didn't already handle it
                if (!wasHandledBySelectOption) {
                  setControls((prev) => {
                    // Force update even if value seems the same (in case of object reference issues)
                    return { ...prev, [element.field]: displayValue }
                  })
                }
                
                // Call onAutoCompleteSelect which will also set the control value (as backup)
                onAutoCompleteSelect(element, newValue, displayValue)
              }}
              onClose={() => onAutoCompleteClose(element)}
              onBlur={() => clearInput(element)}
              getOptionLabel={(option: any) => {
                if (typeof option === 'string') return option
                return getValue(element.displayFields || element.displayKey, option, element) || ''
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={`${getLabel(element.label)}${isRequiredField ? '*' : ''}`}
                  onClick={(e) => selectAll(e as any, element)}
                  InputProps={{
                    ...params.InputProps,
                    readOnly: isDisabled
                  }}
                />
              )}
              disabled={isDisabled}
            />
            {validationErrors[element.field] && (
              <Box sx={{ color: 'grey', fontSize: '0.875rem', mt: 0.5 }}>
                <Typography variant="body-small">{element.invalidErrorMessage || 'Invalid input'}</Typography>
              </Box>
            )}
          </Box>
        )

      case 'multicolumn-autocomplete':
        return (
          <Box key={element.field} sx={{ position: 'relative' }}>
            <Autocomplete
              freeSolo={element.createIfNotExists}
              options={options[element.field] || []}
              value={fieldValue || null}
              inputValue={controlValue}
              onInputChange={(event, newInputValue, reason) => {
                // When reason is 'reset', it means a value was selected from the dropdown
                // MUI Autocomplete automatically sets newInputValue to the display value from getOptionLabel
                // So we can use newInputValue directly - it's already the correct display value
                if (reason === 'reset' || reason === 'selectOption') {
                  // A selection was made - newInputValue is already the display value from getOptionLabel
                  // Just update the control value with it
                  setControls((prev) => ({ ...prev, [element.field]: newInputValue }))
                  // Clear the ref if it exists
                  if (latestSelectedValue.current[element.field] !== undefined) {
                    delete latestSelectedValue.current[element.field]
                  }
                  return
                }
                // For other reasons (input, clear), update normally
                onInputChange(element)
                if (autocompleteRefs.current[element.field]) {
                  autocompleteRefs.current[element.field](newInputValue)
                }
              }}
              onChange={(event, newValue) => {
                // Store the selected value in ref immediately for use in onInputChange
                latestSelectedValue.current[element.field] = newValue
                
                // Calculate display value immediately for inputValue update
                let displayValue = ''
                if (newValue) {
                  if (typeof newValue === 'string') {
                    displayValue = newValue
                  } else {
                    displayValue = displayFn(element, true)(newValue) || ''
                  }
                }
                // Clear any pending debounce timer first
                if (debounceTimers.current[element.field]) {
                  clearTimeout(debounceTimers.current[element.field])
                  delete debounceTimers.current[element.field]
                }
                // CRITICAL: Use docRef.current (not doc) to ensure we have the latest values
                // This prevents stale closure issues where doc might be outdated
                const updatedDoc = { ...docRef.current, [element.field]: newValue }
                docRef.current = updatedDoc
                setDoc(updatedDoc)

                // Update inputValue immediately to ensure it displays
                setControls((prev) => ({ ...prev, [element.field]: displayValue }))
                // Call onAutoCompleteSelect which will also set the control value
                onAutoCompleteSelect(element, newValue, displayValue)
              }}
              onClose={() => onAutoCompleteClose(element)}
              getOptionLabel={(option: any) => {
                if (typeof option === 'string') return option
                return displayFn(element, true)(option) || ''
              }}
              renderOption={(props, option: any) => (
                <li {...props} style={{ display: 'flex', gap: '5px', flexDirection: 'row', justifyContent: 'space-between' }}>
                  {element.optionTableColumns?.map((column: string, colIdx: number) => (
                    <Box key={colIdx} style={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={getValue(column, option)}>
                      {getValue(column, option) || '-'}
                    </Box>
                  ))}
                </li>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={`${getLabel(element.label)}${isRequiredField ? '*' : ''}`}
                  onClick={(e) => selectAll(e as any, element)}
                  InputProps={{
                    ...params.InputProps,
                    readOnly: isDisabled
                  }}
                />
              )}
              disabled={isDisabled}
              ListboxComponent={Paper}
              PaperComponent={({ children, ...other }) => (
                <Paper {...other}>
                  {element.optionTableColumnHeaders && (
                    <Box className="sticky-header" sx={{ position: 'sticky', top: 0, backgroundColor: 'white', zIndex: 99, padding: '0 16px !important', display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
                      {element.optionTableColumnHeaders.map((header: string, idx: number) => (
                        <Box key={idx} sx={{ flex: '50%', textAlign: 'left', paddingTop: '20px', fontWeight: 'bold' }}>
                          {header}
                        </Box>
                      ))}
                    </Box>
                  )}
                  {children}
                </Paper>
              )}
            />
            {validationErrors[element.field] && (
              <Box sx={{ color: 'grey', fontSize: '0.875rem', mt: 0.5 }}>
                <Typography variant="body-small">{element.invalidErrorMessage || 'Invalid input'}</Typography>
              </Box>
            )}
          </Box>
        )

      case 'textarea':
        return (
          <TextField
            id={`${element.field}-textarea`}
            key={element.field}
            fullWidth
            label={`${getLabel(element.label)}${isRequiredField ? '*' : ''}`}
            value={fieldValue || ''}
            onChange={(e) => {
              const newValue = e.target.value
              docRef.current = { ...docRef.current, [element.field]: newValue }
              setDoc((prev: any) => ({ ...prev, [element.field]: newValue }))
            }}
            required={isRequiredField}
            multiline
            rows={4}
            inputProps={{ maxLength: element.maxlength }}
            className="custom-textarea"
            disabled={isDisabled}
          />
        )

      case 'date':
        return (
          <DatePicker
            key={element.field}
            label={`${getLabel(element.label)}${isRequiredField ? '*' : ''}`}
            value={fieldValue ? (fieldValue instanceof Date ? fieldValue : (typeof fieldValue === 'string' ? new Date(fieldValue) : fieldValue)) : null}
            onChange={async (newValue) => {
              await onDateChange(newValue, element)
              // Wait for state to update before refreshing dependents
              await new Promise(resolve => setTimeout(resolve, 0))
              await refreshDependents(element)
            }}
            disabled={isDisabled}
            className="datepicker"
          />
        )

      case 'datetime':
        return (
          <DateTimePicker
            key={element.field}
            label={`${getLabel(element.label)}${isRequiredField ? '*' : ''}`}
            value={fieldValue ? (fieldValue instanceof Date ? fieldValue : new Date(fieldValue)) : null}
            onChange={(newValue) => {
              const updatedDoc = { ...doc, [element.field]: newValue }
              docRef.current = updatedDoc
              setDoc(updatedDoc)
              refreshDependents(element)
            }}
            disabled={isDisabled}
            className="datetimepicker"
          />
        )

      case 'file':
        return (
          <Box key={element.field} sx={{ width: '100%' }}>
            <Button variant="outlined" component="label" disabled={isDisabled}>
              {getLabel(element.label)}{isRequiredField ? '*' : ''}
              <input
                type="file"
                hidden
                accept={element.accept}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    setDoc((prev: any) => ({ ...prev, [element.field]: file }))
                    setControls((prev) => ({ ...prev, [element.field]: file.name }))
                  }
                }}
              />
            </Button>
            {controls[element.field] && (
              <Box sx={{ mt: 1 }}>
                <Typography variant="body-large" className="host-text-font-medium">
                  {typeof controls[element.field] === 'string' ? controls[element.field] : (controls[element.field] as any)?.name || controls[element.field]}
                </Typography>
              </Box>
            )}
          </Box>
        )

      default:
        // Initialize ref for this field if it doesn't exist
        if (!inputRefs.current[element.field]) {
          inputRefs.current[element.field] = React.createRef<HTMLInputElement>()
        }

        return (
          <TextField
            key={element.field}
            id={`${element.field}-textfield`}
            inputRef={inputRefs.current[element.field]}
            fullWidth
            type={element['input-type'] || 'text'}
            label={getLabel(element.label)}
            value={fieldValue || ''}
            onChange={(e) => {
              const newValue = e.target.value
              const fieldVal = element.type === 'number' && newValue ? Number(newValue) : newValue
              // Sync docRef immediately so fieldValue reads are always fresh
              docRef.current = { ...docRef.current, [element.field]: fieldVal }
              setDoc((prev: any) => {
                let updatedDoc = { ...prev, [element.field]: fieldVal }

                // Call onChange handler if it exists
                if (element.onChange && typeof handlers[element.onChange] === 'function') {
                  const handlerResult = handlers[element.onChange](element, updatedDoc)
                  updatedDoc = { ...updatedDoc, ...handlerResult, [element.field]: fieldVal }
                }

                return updatedDoc
              })
            }}
            required={isRequiredField}
            InputProps={{
              readOnly: isDisabled
            }}
            disabled={isDisabled}
          />
        )
    }
  }

  // if (!config || !formConfig.length) {
  //   return (
  //     <Box sx={{ p: 3 }}>
  //       <Typography variant="body-medium">Loading form...</Typography>
  //     </Box>
  //   )
  // }

  return (
    <Box>
      {/* Header */}
      {/* {!titleOfDrawer && <>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            p: '15px',
            backgroundColor: 'primary.main',
            color: 'white'
          }}
        >
          <Box sx={{ m: 0, fontWeight: 500 }}>
            <Typography variant="headline-medium" className = "host-text-font-semibold" as="h2">
              {title}
            </Typography>
          </Box>
          {!ignoreClose && (
            <Button onClick={closeSidenav} variant="text" sx={{ color: 'white', minWidth: 'auto', padding: '8px' }} tabIndex={-1}>
              <CloseIcon />
            </Button>
          )}
        </Box>

        <Divider />
      </>
      } */}

      {/* Alert for adjust receipt */}
      {adjustReceiptAlertText && (
        <Alert variant="filled" className="alert alert-warning" sx={{ m: '5px', p: '5px', backgroundColor: 'warning.main', color: 'warning.contrastText' }}>
          {adjustReceiptAlertText}
        </Alert>
      )}

      {/* Form Content */}
      <Box sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        maxHeight: 'calc(100vh - 120px)',
        overflow: 'hidden'
      }}>
        <Box sx={{
          p: '15px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          overflowY: 'auto',
          flex: 1
        }}>
          {formConfig.map((element: any) => (
            <Box
              key={element.field}
              sx={{
                pointerEvents: !canEdit(element) || evalExp(element.disableBasedOn || 'false') ? 'none' : 'auto'
              }}
            >
              {renderField(element)}
            </Box>
          ))}

          {/* Error Message */}
          {errorMessage && (
            <div className={warningMessage ? 'alert alert-warning' : 'alert alert-error'}>
              <i className="mdi mdi-information-outline"></i>
              <span dangerouslySetInnerHTML={{ __html: errorMessage }} />
            </div>
          )}
        </Box>

        {/* Submit Buttons - Fixed at bottom */}
        <Box sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          p: '20px',
          gap: 2,
          borderTop: '1px solid',
          borderColor: 'divider',
          flexShrink: 0
        }}>
          {!ignoreClose && (
            <Button onClick={() => {
              if (onClose) {
                onClose();
              } else {
                closeSidenav();
              }
            }} variant="text" tabIndex={-1} className='text-black'>
              Cancel
            </Button>
          )}
          <Button
            onClick={onSubmit}
            disabled={isInvalidActivity()}
            variant="filled"
            color="primary"
            type="submit"
            tabIndex={-1}
          >
            Submit
          </Button>
        </Box>
      </Box>

      {/* Dialog Box */}
      {dialogOpen && dialogConfig && (
        <DialogBox
          open={dialogOpen}
          onClose={() => handleDialogClose()}
          viewType={dialogConfig.viewType || 'alert'}
          header={dialogConfig.header}
          data={{
            data: dialogConfig.data,
            enableBtn: dialogConfig.enableBtn,
            confirmParam: dialogConfirmParam
          }}
          handlers={{
            confirmAction: async (param?: any) => {
              if (dialogConfirmAction) {
                if (dialogConfirmParam) {
                  // If there's a confirm param, we'll handle it in confirmPostActivity
                  await dialogConfirmAction()
                } else {
                  await dialogConfirmAction()
                }
              }
              handleDialogClose()
            }
          }}
          config={dialogConfig.config}
          class={dialogConfig.class}
          okBtn={dialogConfig.enableBtn ? 'Ok' : undefined}
          closeBtn="Close"
        />
      )}
    </Box>
  )
}

export default DynamicForm