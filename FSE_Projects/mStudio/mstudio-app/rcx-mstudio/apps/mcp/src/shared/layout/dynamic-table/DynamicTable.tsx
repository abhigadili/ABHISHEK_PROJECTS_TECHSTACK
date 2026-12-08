import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Tooltip,
  Button,
  Card,
  type GridColDef,
  NestedDataTable,
  Box,
  Typography,
  TextField,
  CardContent,
  Chip,
  Badge,
} from '@lm-org/rds';
import {
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow
} from '@mui/material';
import {
  Search,
  FilterAlt,
  Refresh,
  Download,
  Close,
  Height
} from '@mui/icons-material';
import { Check, X } from 'lucide-react';
import { useSidenav } from '../../../contexts/SidenavContext';
import { useLoaderContext } from '../../../components/Loader/LoaderContext';
import DialogBox from '../dialog-box/DialogBox';
import DownloadCsvDialog from '../download-csv-dialog/DownloadCsvDialog';
import moment from 'moment';
import _ from 'lodash';
import './DynamicTable.scss';
import { useAuth, useAlert, useMember, useUiConfig, useProgram, useDynamicPipe, useUtils } from '@/hooks';

interface DynamicTableProps {
  rows?: any[]
  config?: any
  handlers?: any
  options?: any
  permissions?: any
  parentConfig?: string
  toFetch?: boolean
  quickFilters?: any[]
  currentFilters?: any
  currentProgram?: any
  tableName?: string
  emptyMessage?: string
  hideFilter?: boolean
  hidePagination?: boolean
  recordConfig?: any
  quickPurseFilters?: any[]
  currentPurseFilter?: any
  quickTierFilters?: any[]
  memberFilters?: any[]
  currentMemberFilter?: any
  memberIsLinked?: boolean
  customCSVDownload?: any
  quickFolderFilters?: any[]
  currentFolderFilter?: any
  inpPtMulMap?: any
  footerConfig?: any
}

const DynamicTable: React.FC<DynamicTableProps> = ({
  rows = [],
  config = {},
  handlers = {},
  options = {},
  permissions = {},
  parentConfig,
  toFetch = true,
  quickFilters = [],
  currentFilters = null,
  currentProgram,
  tableName = 'Quick Info:',
  emptyMessage = 'No results',
  hideFilter = false,
  hidePagination = false,
  recordConfig: propRecordConfig = null,
  quickPurseFilters = [],
  currentPurseFilter,
  quickTierFilters = [],
  memberFilters = [],
  currentMemberFilter,
  memberIsLinked = false,
  customCSVDownload = null,
  quickFolderFilters = [],
  currentFolderFilter,
  inpPtMulMap = {},
  footerConfig
}) => {
  const [primaryData, setPrimaryData] = useState<any[]>([])
  const [secondaryData, setSecondaryData] = useState<any[]>([])
  const [uicfg, setUicfg] = useState<any[]>([])
  const [primaryColumns, setPrimaryColumns] = useState<string[]>([])
  const [expandedElement, setExpandedElement] = useState<any>(null)
  const [expandColumn, setExpandColumn] = useState<any>({})
  const [pageSizeOptions] = useState<number[]>([10, 25, 50, 100])
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [searchFilter, setSearchFilter] = useState('')
  const [enableColumnFilters, setEnableColumnFilters] = useState(false)
  const [showColumnFilters, setShowColumnFilters] = useState(false)
  const [fq, setFq] = useState<Record<string, any>>({})
  const [sortConfig, setSortConfig] = useState<any>({})
  const [orderBy, setOrderBy] = useState<string>('')
  const [order, setOrder] = useState<'asc' | 'desc'>('asc')
  const [showRecordDetails, setShowRecordDetails] = useState(false)
  const [recordData, setRecordData] = useState<any[]>([])
  const [hiddenRecordData, setHiddenRecordData] = useState<any[]>([])
  const [cachedButtonRows, setCachedButtonRows] = useState<any[]>([])
  const [footerData, setFooterData] = useState<Record<string, any>>({})
  const [activityId, setActivityId] = useState<any>(null)
  const [viewActivityDetails, setViewActivityDetails] = useState(false)
  const [columnDataMap, setColumnDataMap] = useState<Record<string, any>>({})
  const [ptMultiplierMap, setPtMultiplierMap] = useState<Record<string, number>>({})
  const [isExpandable, setIsExpandable] = useState(false)
  const [subTableConfig, setSubTableConfig] = useState<any>(null)
  const [recordConfig, setRecordConfig] = useState<any>(null)
  const [recordType, setRecordType] = useState<string>('Record')
  const [columnMapState, setColumnMapState] = useState<string>('NONE')
  const [arrowBtnType, setArrowBtnType] = useState<string>('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogData, setDialogData] = useState<any>(null)
  const [csvDialogOpen, setCsvDialogOpen] = useState(false)
  const [lastSort, setLastSort] = useState<any>({ active: '', direction: '' })
  const [nestedDataCache, setNestedDataCache] = useState<Record<string, any[]>>({})
  const [displayTableName, setDisplayTableName] = useState<string>('Quick Info')
  const configProcessedRef = useRef<string>('')

  // Stable empty array reference for nestedColumns to prevent hook order issues
  const emptyNestedColumnsRef = useRef<GridColDef[]>([])

  const { isLoading } = useLoaderContext()
  const {
    getListViewConfig,
    getConfig,
    getRecordConfig,
    getChildConfig,
    getCurrDecConf,
    getDecConf,
    getZeroDecConf
  } = useUiConfig()
  const pipeService = useDynamicPipe();
  const { getEnums, getLocations } = useMember()
  const { fetchUserByIds } = useAuth()
  const { populateProgramPurses } = useProgram()
  const { errorAlert } = useAlert()
  const { openSidenav, closeSidenav, setSidenavContent, setTitleOfDrawer } = useSidenav();
  const { compareTwoObjects, canShowDependentData: canShowDependentDataUtil, getDependentData: getDependentDataUtil } = useUtils();

  const tableOptions = useMemo(() => options || { rowFilters: [] }, [options])
  const tableStyle = useMemo(() => config.tableStyle || '', [config])
  const columnFilter = useMemo(() => config.columnFilter || false, [config])
  const refresh = useMemo(() => config.refresh || '', [config])
  const disableGlobalFilter = useMemo(() => config.disableGlobalFilter || false, [config])
  const disableRowClick = useMemo(() => config.disableRowClick || false, [config])
  const enableCsvExport = useMemo(() => config.enableCsvExport || false, [config])
  const exportFileName = useMemo(() => config.exportFileName || '', [config])
  const showProgDesc = useMemo(() => config.showProgDesc || false, [config])
  const rowActions = useMemo(() => config.actions || [], [config])
  const secondaryHideFilter = useMemo(() => expandColumn.hideFilter || false, [expandColumn])
  const secondaryHidePagination = useMemo(
    () => expandColumn.hidePagination || false,
    [expandColumn]
  )

  // Icon mapping function to convert string identifiers to lucide icon components
  const getActionIcon = useCallback((iconString: string | undefined): React.ReactElement | null => {
    if (!iconString) return null

    const iconMap: Record<string, React.ComponentType<any>> = {
      'close': X,
    }

    const IconComponent = iconMap[iconString.toLowerCase()]
    if (IconComponent) {
      return <IconComponent className="w-5 h-5" />
    }

    return null
  }, [])


  /**
   * Sanitizes field names to be compatible with Angular Material Table matColumnDef
   * Converts dot notation and special characters to camelCase identifiers
   */
  const sanitizeFieldName = useCallback((fieldName: string): string => {
    if (!fieldName || typeof fieldName !== 'string') {
      return 'unknown';
    }
    
    return fieldName
      .replace(/\./g, '_')           // Replace dots with underscores
      .replace(/\[|\]/g, '_')       // Replace brackets with underscores
      .replace(/[^a-zA-Z0-9_]/g, '_') // Replace other special chars with underscores
      .replace(/_{2,}/g, '_')       // Replace multiple underscores with single
      .replace(/^_+|_+$/g, '')      // Remove leading/trailing underscores
      .split('_')                   // Split by underscores
      .map((word, index) => {       // Convert to camelCase
        if (index === 0) {
          return word.toLowerCase(); // First word lowercase
        }
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      })
      .join('');                    // Join without separators
  }, []);

  const getColumn = useCallback((property: any) => {
    if (!property || !property.field) {
      console.warn('Invalid column property:', property);
      return null;
    }
    
    // If uniqueField is explicitly provided, use it for backward compatibility
    if (property.uniqueField) {
      return property.uniqueField;
    }
    
    // Auto-generate safe column identifier from field name
    return sanitizeFieldName(property.field);
  }, [sanitizeFieldName]);
  const populatePtMultiplier = useCallback(
    async (programIds: any[] = []): Promise<void> => {
      if ((!programIds || !programIds.length) && currentFilters && currentFilters.programIds) {
        programIds = currentFilters.programIds
      }
      if (programIds.length) {
        let purseParams = {
          query: JSON.stringify({
            program: {
              $in: programIds
            }
          }),
          select: 'name,ptMultiplier'
        }
        let policies = await populateProgramPurses(purseParams)
        const newMap: Record<string, number> = {}
        policies.forEach((policy: any) => {
          newMap[policy.name] = policy.ptMultiplier || 1
        })
        setPtMultiplierMap(newMap)
      }
    },
    [currentFilters, populateProgramPurses]
  );

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      const uicfgData: any[] = [];
      const columns: string[] = [];
      const configKey = JSON.stringify({
        dataLength: config?.data?.length,
        isExpandable: !!config?.isExpandable,
        rowsData: rows
      });

      // if (configProcessedRef.current === configKey) {
      //   return
      // }

      if (compareTwoObjects(configProcessedRef.current, configKey)) {
        return;
      }

      setPrimaryData(rows || []);

      // Find expand column from config without relying on state
      let newExpandColumn: any = null
      if (config?.data) {
        for (const cfg of config.data) {
          if (!cfg.isExpandField && !cfg.hidden) {
            const column = getColumn(cfg)
            if (!column) continue
      
            const handler = cfg.showColumnHandler
      
            if (handler && handlers[handler] && typeof handlers[handler] === 'function') {
              if (handlers[handler](cfg.field)) {
                columns.push(column)
                uicfgData.push(cfg)
              }
            } else {
              columns.push(column)
              uicfgData.push(cfg)
            }
          } else if (cfg.isExpandField && !newExpandColumn) {
            newExpandColumn = cfg
          }
          if (!config.isExpandable && cfg.hasExpansion && !newExpandColumn) {
            newExpandColumn = cfg
          }
        }
      }

      // Set expandColumn only if we found a new one and current is empty
      if (newExpandColumn && _.isEmpty(expandColumn)) {
        setExpandColumn(newExpandColumn)
      }

      setUicfg(uicfgData)
      setPrimaryColumns(columns)
      setIsExpandable(config.isExpandable || false);
      setShowRecordDetails(config.showRecordDetails || false)
      setEnableColumnFilters(config.enableColumnFilters || false)

      let finalRecordConfig = propRecordConfig;
      if (config.getRecordCfg) {
        if (parentConfig) {
          finalRecordConfig = getChildConfig(parentConfig, config.getRecordCfg)["record-details"] || { data: [], name: '' }
        } else {
          finalRecordConfig = await getRecordConfig(config.getRecordCfg) || { data: [], name: '' }
        }
      }
      setRecordConfig(finalRecordConfig);

      if (finalRecordConfig) {
        setRecordType(finalRecordConfig.name || 'Record Details');
        setTitleOfDrawer(finalRecordConfig.name || 'Record Details');

      }
      const tableNameValue = tableName || config.tableName || 'Quick Info'
      setDisplayTableName(tableNameValue)

      // Check expandColumn only if it exists and hasn't been processed
      const currentExpandColumn = expandColumn;
      if (currentExpandColumn && currentExpandColumn.type === 'table') {
        const subTableRef = currentExpandColumn ? currentExpandColumn.ref : ''
        if (parentConfig) {
          const subConfig = getChildConfig(parentConfig, subTableRef).listview || { data: [] }
          setSubTableConfig(subConfig)
        } else {
          const subConfig = await getListViewConfig(subTableRef)
          setSubTableConfig(subConfig)
        }
      }

      if (
        config.populateMultiplier &&
        currentFilters &&
        !_.isEqual({}, currentFilters)
      ) {
        await populatePtMultiplier()
      }

      let pointsConfigData = config.data?.find((c: any) => c.field === 'result.data.points')
      if (pointsConfigData && currentPurseFilter && currentPurseFilter.name) {
        pointsConfigData.label = '+/- ' + currentPurseFilter.name
      }

      let tempListConfig = [
        ...(config.data || []),
        ...((finalRecordConfig && finalRecordConfig.data) || [])
      ]
      let listConfig: any[] = []
      let fieldFetchMap: Record<string, string[]> = {} // Track which fields need to be fetched for API calls

      tempListConfig.forEach((l: any) => {
        if (!l.doNotFetch) {
          const existing = listConfig.find((x: any) => x.field === l.field)
          if (!existing) {
            listConfig.push(l)
            // Track fields to fetch for this field
            if (l.displayFields || l.selectFields) {
              fieldFetchMap[l.field] = [...(l.displayFields || l.selectFields)]
            }
          } else {
            // Merge displayFields from both configs ONLY for fetching, not for display
            if ((l.displayFields || l.selectFields) && (existing.displayFields || existing.selectFields)) {
              const existingFields = existing.displayFields || existing.selectFields || []
              const newFields = l.displayFields || l.selectFields || []
              // Store merged fields for fetching
              fieldFetchMap[l.field] = [...new Set([...(fieldFetchMap[l.field] || existingFields), ...newFields])]
            }
          }
        }
      })

      // Update listConfig with merged fetch fields
      listConfig.forEach((cfg: any) => {
        if (fieldFetchMap[cfg.field]) {
          cfg._fetchFields = fieldFetchMap[cfg.field]
        }
      })

      configProcessedRef.current = configKey;

      if (toFetch === false) {  // if (columnMapState !== 'NONE' || toFetch === false) {
        initializeTableDataAndSort({ rows: rows || [] });
        return;
      }

      setColumnMapState('FETCHING');
      let cdmActions: Promise<void>[] = []
      const newColumnDataMap: Record<string, any> = {}
      const currentPrimaryData = rows || []

      for (let column of listConfig) {
        if (column.fetchFromMap) {
          newColumnDataMap[column.field] = {}
          let values: string[] = []
          for (let data of currentPrimaryData) {
            let value = _.get(data, column.field)
            if (column.expectFrom) {
              let expectValue = _.get(data, column.expectFrom)
              if (expectValue) {
                if (_.isObject(expectValue)) {
                  value = _.get(expectValue, column.queryKey)
                  if (column.displayKey) {
                    newColumnDataMap[column.field][value] = _.get(expectValue, column.displayKey)
                  } else if (column.selectFields) {
                    newColumnDataMap[column.field][value] = Object.assign(
                      newColumnDataMap[column.field][value] || {},
                      _.pick(expectValue, column.selectFields)
                    )
                  }
                } else {
                  newColumnDataMap[column.field][expectValue] = expectValue
                }
                continue
              }
            }
            // Collect value for map lookup - handle both truthy and falsy values (except null/undefined)
            // For locationId, we need to collect it even if it's an empty string (though that's unlikely)
            if (value !== null && value !== undefined && value !== '') {
              if (column.doNotFetch) {
                newColumnDataMap[column.field][value] = value
                continue
              } else {
                values.push(value.toString())
              }
            } else if (!value && column.alternateField) {
              value = _.get(data, column.alternateField)
              if (value !== null && value !== undefined && value !== '') {
                values.push(value.toString())
              }
            }
          }
          let query = column.query || {}
          if (values.length) {
            query[column.queryKey] = {
              $in: [...new Set(values)]
            }
            cdmActions.push(populateDataMap(query, column))
          }
        }
      }

      if (cdmActions.length) {
        await Promise.all(cdmActions)
          .then(() => {
            setColumnMapState('FETCHED')
          })
          .catch(() => {
            setColumnMapState('NONE')
          })
      } else {
        setColumnMapState('NONE')
      }
      initializeTableDataAndSort(null)
      applyFilter(searchFilter);
      calculateFooterData();
    }
    initializeData()
  }, [
    rows,
    config,
    propRecordConfig,
    currentFilters,
    currentPurseFilter,
    // toFetch,
    columnMapState,
    handlers,
    getColumn,
    getListViewConfig,
    getRecordConfig,
    populatePtMultiplier,
    tableName
  ]);

  const getValue = useCallback((path: string, data: any, preset: string = ''): any => {
    const value = path.split('.').reduce((o: any, i: string) => (o ? o[i] : o), data)
    // Explicitly check for 0 and false first (they are valid values)
    if (value === 0 || value === false) {
      return value
    }
    // Return value if it's not undefined, null, or empty string
    if (value !== undefined && value !== null && value !== '') {
      return value
    }
    return preset || ''
  }, [])

  const evaluateExpression = useCallback((path: string, row: any, preset: string = ''): any => {
    let value
    try {
      value = eval(replaceExpression(path, row))
    } catch (err) {
      value = preset
    }
    return value
  }, [])

  const replaceExpression = useCallback((expression: string, row: any): string => {
    if (!expression.includes('{{') || !expression.includes('}}')) {
      return expression
    }
    let replaceString = expression.substring(
      expression.indexOf('{{') + 2,
      expression.indexOf('}}')
    )
    const replaceValue = _.get(row, replaceString.trim()) || ''
    return replaceExpression(
      expression.split(`{{${replaceString}}}`).join(String(replaceValue)),
      row
    )
  }, [])

  const getExtraFieldValues = useCallback(
    (extraFieldValues: string[], data: any, separator?: string): string => {
      let extraValues = extraFieldValues.map((value) => getValue(value, data))
      const value = extraValues.reduce((acc, nextValue) => {
        if (!nextValue) { // skip concatinating value if it is null or undefined
          return acc;
        }
        return acc + (separator || ' ') + nextValue
      }, '')
      return ![undefined, null].includes(value) ? value : ''
    },
    [getValue]
  )

  const getMonthName = useCallback((month: string, data: any): string | undefined => {
    if (data && data[month] >= 0) {
      return moment().month(data[month]).format('MMMM')
    }
    return undefined
  }, [])

  const callHandler = useCallback(
    (cfg: any, data: any, purseFilter: any = {}, arrowBtnTypeParam?: string) => {
      if (arrowBtnTypeParam) {
        setArrowBtnType(arrowBtnTypeParam)
      }
      let handler = typeof cfg === 'object' ? cfg.handler : cfg
      if (handler && handlers && typeof handlers[handler] === 'function') {
        return handlers[handler](data, cfg, purseFilter)
      }
      return null
    },
    [handlers]
  )

  const getFieldValue = useCallback(
    (data: any, property: any): any => {
      if (property.handler) {
        return callHandler(property, data)
      }
      let value
      // Store the original field value before any processing for fetchFromMap lookups
      let originalFieldValue: any = null
      if (property && property.expression) {
        value = evaluateExpression(property.expression, data, property.default)
      } else if (property && property.convertToMonthName) {
        value = getMonthName(property.field, data)
      } else {
        value = getValue(property.field, data, property.default)
        // Store original value for fetchFromMap lookups
        if (property.fetchFromMap) {
          originalFieldValue = _.get(data, property.field)
        }
      }
      let conditions = property && property['conditions']
      if (conditions && conditions.length) {
        for (let condition of conditions) {
          let res = getValue(condition['field'], data, property.default)
          if (
            ![undefined, null, ''].includes(res) &&
            ![undefined, null, ''].includes(condition['value']) &&
            condition['operator'] &&
            !eval(res.toString() + condition['operator'] + condition['value'].toString())
          ) {
            return property.default || ''
          }
        }
      }
      if (property.expectFrom && property.fetchFromMap) {
        let expectValue = getValue(property.expectFrom, data)
        let lookupKey = null
        
        if (expectValue && _.isObject(expectValue)) {
          // Extract ID from object (e.g., location._id)
          lookupKey = _.get(expectValue, property.queryKey || '_id')
        } else if (expectValue && expectValue !== property.default && expectValue !== '') {
          lookupKey = expectValue
        }
        
        // If no lookup key from expectValue, try original field value
        if (!lookupKey && originalFieldValue !== null && originalFieldValue !== undefined && originalFieldValue !== '' && originalFieldValue !== property.default) {
          lookupKey = originalFieldValue
        }
        
        if (lookupKey && columnDataMap[property.field]) {
          // Try exact match first
          let lookupValue = columnDataMap[property.field][lookupKey]
          // Try type coercion if exact match fails
          if (lookupValue === undefined) {
            const keyStr = String(lookupKey)
            const keyNum = typeof lookupKey === 'string' && !isNaN(Number(lookupKey)) ? Number(lookupKey) : null
            lookupValue = columnDataMap[property.field][keyStr] || (keyNum !== null ? columnDataMap[property.field][keyNum] : undefined)
          }
          
          if (lookupValue !== undefined && lookupValue !== null) {
            value = lookupValue
            if (!property.selectFields && !property.displayFields) {
              return value
            }
            return getExtraFieldValues(property.displayFields, value, property.separator)
          }
        }
        
        // If not found in map but expectValue is an object, try to use display field directly
        if (expectValue && _.isObject(expectValue) && property.displayKey && _.get(expectValue, property.displayKey)) {
          value = _.get(expectValue, property.displayKey)
          if (!property.selectFields && !property.displayFields) {
            return value
          }
          return getExtraFieldValues(property.displayFields, expectValue, property.separator)
        }
      }

      if (property.operation) {
        value = property.operation.fields.reduce((acc: number, curr: string) => {
          return acc + (Number(getValue(curr, data, '0')) || 0)
        }, 0)
      }

      if (property.alternateField && (value === property.default || value === '')) {
        if (Array.isArray(property.alternateField)) {
          value = getExtraFieldValues(property.alternateField, data, property.separator)
        } else {
          value = getValue(property.alternateField, data, property.default)
        }
      }
      let extraValues = property.append
      if (extraValues && value !== property.default) {
        value =
          value +
          (property.separator || ' ') +
          getExtraFieldValues(extraValues, data, property.separator)
      }
      if (property.pipe && property.pipe === 'currency' && value !== property.default) {
        if (property.hasMultiplier) {
          if (
            data.currencyCode &&
            data.currencyCode.length === 3 &&
            data.currencyCode.toUpperCase() === data.currencyCode
          ) {
            value = pipeService.currency(
              value,
              property,
              data,
              getCurrDecConf(),
              getZeroDecConf()
            )
          } else if (Object.keys(ptMultiplierMap).includes(data.currencyCode)) {
            value = pipeService.number(
              value / ptMultiplierMap[data.currencyCode],
              'en-US',
              getCurrDecConf(),
              getZeroDecConf()
            )
          } else if (
            inpPtMulMap &&
            Object.keys(inpPtMulMap).includes(data.PurseName)
          ) {
            value = pipeService.number(
              value / inpPtMulMap[data.PurseName],
              'en-US',
              getCurrDecConf(),
              getZeroDecConf()
            )
          } else {
            value = pipeService.number(value, 'en-US', getDecConf(), getZeroDecConf())
          }
        } else {
          if (
            (data.currencyCode &&
              data.currencyCode.length === 3 &&
              data.currencyCode.toUpperCase() === data.currencyCode) ||
            property.disableCurrencyCheck
          ) {
            let currencyConfig = getCurrDecConf()
            if (property.decConfig === 'zero') {
              currencyConfig = getZeroDecConf()
            }
            value = pipeService.currency(value, property, data, currencyConfig, getZeroDecConf())
          } else {
            if (property.defaultCurrency && !data.currencyCode) {
              if (property.ignoreCodeOnPoints && data.type === 'Adjustment') {
                value = pipeService.number(value, 'en-US', getDecConf(), getZeroDecConf())
              } else {
                value = pipeService.currency(value, {locale: 'en-US'}, {}, getCurrDecConf(), getZeroDecConf())
              }
            } else {
              let currencyConfig = getDecConf()
              if (data.currencyCode === 'Tier Credits' || data.currencyCode === 'Rewards Points' || data.currencyCode === 'RR Points') {
                if (property.decConfig === 'zero')
                  currencyConfig = getZeroDecConf()
              }
              value = pipeService.number(value, 'en-US', currencyConfig, getZeroDecConf())
            }
          }
        }
      } else if (property.pipe && property.pipe === 'number' && value !== property.default) {
        let dataConf = getDecConf()
        if (property.decConfig === 'zero') {
          dataConf = getZeroDecConf()
        }
        if (property.hasMultiplier) {
          value = pipeService.number(
            value / inpPtMulMap[data[property.ptMulField]],
            'en-US',
            dataConf,
            getZeroDecConf()
          )
        } else {
          value = pipeService.number(value, 'en-US', dataConf, getZeroDecConf())
        }
      } else if (property.pipe && value !== property.default) {
        const isDatePipe = value && property.pipe.toUpperCase().includes('DATE');
        value = ((isDatePipe && isNaN(Date.parse(value))) ? value : pipeService[property.pipe as keyof typeof pipeService]?.(value, property, data)) || value;
      }
      if (property.fetchFromMap && !property.expectFrom) {
        // Only handle fetchFromMap without expectFrom here (expectFrom is handled above)
        // Use the original field value if current value is default
        let key = value
        if ((value === property.default || value === '') && originalFieldValue !== null && originalFieldValue !== undefined && originalFieldValue !== '' && originalFieldValue !== property.default) {
          key = originalFieldValue
        }
        // Perform lookup if we have a valid key
        // Try both string and number versions of the key to handle type mismatches
        let lookupValue = null
        // Only try lookup if we have a valid key (not null, undefined, empty string, or default)
        // and the columnDataMap exists for this field
        if (key !== null && key !== undefined && key !== '' && key !== property.default) {
          if (columnDataMap[property.field]) {
            // Try exact match first
            if (columnDataMap[property.field][key] !== undefined) {
              lookupValue = columnDataMap[property.field][key]
            } else {
              // Try string version
              const keyStr = String(key)
              if (columnDataMap[property.field][keyStr] !== undefined) {
                lookupValue = columnDataMap[property.field][keyStr]
              } else {
                // Try number version if key is a string that looks like a number
                if (typeof key === 'string' && !isNaN(Number(key)) && key.trim() !== '') {
                  const keyNum = Number(key)
                  if (columnDataMap[property.field][keyNum] !== undefined) {
                    lookupValue = columnDataMap[property.field][keyNum]
                  }
                } else if (typeof key === 'number') {
                  // Try string version if key is a number
                  const keyStrFromNum = String(key)
                  if (columnDataMap[property.field][keyStrFromNum] !== undefined) {
                    lookupValue = columnDataMap[property.field][keyStrFromNum]
                  }
                }
              }
            }
          }
        }
        if (lookupValue !== null) {
          value = lookupValue
          if (_.isObject(value) && !Array.isArray(value) && property.selectFields && property.displayFields) {
            value = getExtraFieldValues(property.displayFields, value, property.separator)
          } else if (_.isObject(value) && !Array.isArray(value)) {
            // If value is an object but displayFields aren't configured, convert to string
            // Try to extract meaningful values or stringify
            const objValue = value as any;
            if (objValue.name && objValue.currencyCode) {
              value = `${objValue.name} (${objValue.currencyCode})`
            } else if (objValue.name) {
              value = String(objValue.name)
            } else if (objValue?.login) {
              // Handle login field which is used by user objects
              value = String(objValue.login)
            } else if (objValue.desc) {
              // Handle desc field which is used by some location configs
              value = String(objValue.desc)
            } else {
              value = JSON.stringify(value)
            }
          } else if (Array.isArray(value)) {
            // Handle arrays
            value = value.join(', ')
          }
        } else if (key !== null && key !== undefined && key !== '' && key !== property.default) {
          // Key exists but not found in map
          // If expectFrom is set and we have the location object, try to use its display field directly
          if (property.expectFrom && property.displayKey) {
            const expectValue = getValue(property.expectFrom, data)
            if (expectValue && _.isObject(expectValue)) {
              const displayValue = _.get(expectValue, property.displayKey)
              if (displayValue) {
                value = displayValue
              } else {
                value = property.default
              }
            } else {
              value = property.default
            }
          } else {
            value = property.default
          }
        }
      }
      if (property.strAppend) {
        let fieldValue = getExtraFieldValues(property.strAppend.value, data)
        if (property.strAppend.name === 'link debit' && fieldValue) {
          fieldValue = String(Number(fieldValue) * -1)
        }
        value = fieldValue ? value + ' [' + property.strAppend.name + ' ' + fieldValue + ']' : value
      }
      if (property.type === 'array') {
        value = Array.isArray(value) ? value.join(', ') : value
      }
      return value
    },
    [
      evaluateExpression,
      getValue,
      getMonthName,
      getExtraFieldValues,
      columnDataMap,
      pipeService,
      ptMultiplierMap,
      inpPtMulMap,
      getCurrDecConf,
      getDecConf,
      getZeroDecConf,
      callHandler
    ]
  )

  const nestedFilterCheck = useCallback(
    (search: string, data: any): string => {
      for (let cfg of uicfg) {
        const value = getFieldValue(data, cfg)
        if (typeof value !== 'object') {
          search += value + '#'
        }
      }
      return search
    },
    [uicfg, getFieldValue]
  )

  const getSortField = useCallback((property: any, idx: number): string => {
    return 'p' + idx + '-' + (property.sortBy || property.field)
  }, [])

  const callClickHandler = useCallback(
    (cfg: any, data: any, event: React.MouseEvent) => {
      if (!cfg.redirectTo) {
        event.preventDefault()
        let value = data
        if (!cfg.sendData) {
          value = getFieldValue(data, cfg)
        }
        if (cfg && cfg.clickHandler && typeof handlers[cfg.clickHandler] === 'function') {
          return handlers[cfg.clickHandler](value)
        }
      }
    },
    [handlers, getFieldValue]
  )

  const generateUrl = useCallback((cfg: any, data: any): string | undefined => {
    let handler = cfg && cfg.urlHandler
    if (handler && handlers[handler] && typeof handlers[handler] === 'function') {
      return handlers[handler](data)
    }
    return undefined
  }, [handlers])

  const populateDataMap = useCallback(
    async (query: any, config: any): Promise<void> => {
      let records: any[] = []
      let { queryKey, field, displayKey, displayFields, selectFields, _fetchFields } = config
      // Use _fetchFields if available (merged fields), otherwise fall back to displayFields/selectFields
      const fieldsToFetch = _fetchFields || displayFields || selectFields
      switch (config.model) {
        case 'enums':
          records = await getEnums({ query: JSON.stringify(query) })
          break
        case 'users':
          records = await fetchUserByIds({ query: JSON.stringify(query) })
          break
        case 'locations':
          records = await getLocations({ query: JSON.stringify(query) })
          break
        case 'products':
          // Note: getProducts method needs to be added to useMember hook if not already present
          // For now, leaving empty to avoid breaking
          records = []
          break
        default:
          records = []
          break
      }
      setColumnDataMap((prev) => {
        const newMap = { ...prev }
        for (let record of records) {
          let value = record[queryKey]
          if (fieldsToFetch) {
            if (!newMap[field]) newMap[field] = {}
            newMap[field][value] = Object.assign(newMap[field][value] || {}, _.pick(record, fieldsToFetch))
          } else if (displayKey) {
            if (!newMap[field]) newMap[field] = {}
            newMap[field][value] = _.get(record, displayKey) || (config.default || '')
          }
        }
        return newMap
      })
    },
    [getEnums, fetchUserByIds, getLocations]
  );

  const getFooterValue = useCallback((property: any): string => {
    if (!footerConfig || !footerConfig.columns) {
      return '';
    }

    const footerCol = footerConfig.columns.find((col: any) => col.field === property.field);
    if (!footerCol) {
      return '';
    }

    // If only label is specified (no aggregation), just return the label
    if (footerCol.label && !footerCol.aggregation) {
      return footerCol.label;
    }

    const value = footerData[property.field];
    if (value === undefined || value === null) {
      return '';
    }

    // Apply pipe formatting if specified
    if (property.pipe && property.pipe === 'currency') {
      const sampleRow = primaryData[0] || {};
      return pipeService.currency(value, property, sampleRow, getCurrDecConf(), getZeroDecConf());
    } else if (property.pipe && property.pipe === 'number') {
      return pipeService.number(value, 'en-US', getDecConf(), getZeroDecConf());
    }

    return value.toString();
  }, [footerConfig, footerData, primaryData, pipeService, getCurrDecConf, getDecConf, getZeroDecConf]);

  const initializeTableDataAndSort = useCallback(
    (changes?: any) => {
      setPrimaryData((prevData) => {
        let filteredData = [...prevData]
        if (changes && changes.rows) {
          Object.keys(fq).forEach((key) => {
            const filterConfig = fq[key]
            if (filterConfig && filterConfig.filter) {
              // Reapply filters if rows changed
            }
          })
        }
        return filteredData
      })
    },
    [fq]
  )

  const applyFilter = useCallback(
    (filterValue: string, config?: any) => {
      setSearchFilter(filterValue)
      if (config) {
        const DEFAULT_QUERY: any = { filter: '' }
        setFq((prevFq) => {
          const newFq = { ...prevFq }
          if (filterValue) {
            newFq[config.field] = {
              filter: filterValue,
              config
            }
          } else {
            delete newFq[config.field]
            if (Object.keys(newFq).length === 0) {
              filterValue = DEFAULT_QUERY.filter
            } else {
              const firstFilter = Object.values(newFq)[0] as any
              filterValue = firstFilter?.filter || DEFAULT_QUERY.filter
            }
          }
          return newFq
        })
      }
    },
    []
  )

  const toggleFilter = useCallback(() => {
    setShowColumnFilters((prev) => {
      if (prev) {
        setFq({})
        initializeTableDataAndSort(null)
        if (!_.isEmpty(sortConfig)) {
          sortData(lastSort);
        }
      }
      return !prev
    })
  }, [initializeTableDataAndSort, sortConfig, lastSort])

  const handleColumnFilterChange = useCallback(
    (field: string, value: string, config: any) => {
      setFq((prev) => {
        if (!value || value.trim() === '') {
          const newFq = { ...prev }
          delete newFq[field]
          return newFq
        }
        return {
          ...prev,
          [field]: {
            filter: value,
            config: config
          }
        }
      })
    },
    []
  );

  const filteredDataMemo = useMemo(() => {
    let data = [...primaryData];
    if (data.length > 1 && new Set(data.map(e => e._id || '')).size !== data.length) {
      data = data.map((e, idx) => ({ ...e, _id: `generated-table-row-${idx}-${new Date().getTime()}` }));
    }

    // Apply global filter
    if (searchFilter && !disableGlobalFilter) {
      const filterLower = searchFilter.trim().toLowerCase()
      data = data.filter((row) => {
        const dataStr = nestedFilterCheck('', row).toLowerCase()
        return dataStr.indexOf(filterLower) !== -1
      })
    }

    // Apply column filters
    Object.keys(fq).forEach((key) => {
      const filterObj = fq[key]
      if (filterObj && filterObj.filter) {
        const search = filterObj.filter.trim().toLowerCase()
        const cfg = filterObj.config
        data = data.filter((row) => {
          let value: any = ''
          if (cfg.fetchFromMap || cfg.filterByDisplayValue) {
            value = getFieldValue(row, cfg)
          } else {
            value = _.get(row, cfg.field)
          }
          return (value || value === 0) && String(value).toLowerCase().includes(search)
        })
      }
    })

    // Check if any column filters are active
    const hasColumnFilters = Object.keys(fq).length > 0 && 
      Object.values(fq).some((filterObj: any) => filterObj && filterObj.filter && filterObj.filter.trim() !== '')

    // Apply sorting - skip if column filters are active
    if (orderBy && sortConfig && !hasColumnFilters) {
      data = [...data].sort((a, b) => {
        const cfg = sortConfig
        let valueA = ''
        let valueB = ''

        if (cfg.fetchFromMap || cfg.alternateField) {
          if (cfg.type === 'date') {
            valueA = _.get(a, cfg.field) || _.get(a, cfg.alternateField)
            valueB = _.get(b, cfg.field) || _.get(b, cfg.alternateField)
          } else {
            valueA = getFieldValue(a, cfg)
            valueB = getFieldValue(b, cfg)
          }
        } else if (cfg.sortBy) {
          if (cfg.field === 'date' && cfg.sortBy === 'createdAt') {
            valueA = _.get(a, cfg.field) + '-' + (a.createdAt ? a.createdAt.toString() : '')
            valueB = _.get(b, cfg.field) + '-' + (b.createdAt ? b.createdAt.toString() : '')
          } else {
            valueA = _.get(a, cfg.sortBy)
            valueB = _.get(b, cfg.sortBy)
          }
        } else {
          valueA = _.get(a, cfg.field)
          valueB = _.get(b, cfg.field)
        }

        if (valueA < valueB) return order === 'asc' ? -1 : 1
        if (valueA > valueB) return order === 'asc' ? 1 : -1
        return 0
      })
    }

    return data
  }, [primaryData, searchFilter, disableGlobalFilter, fq, orderBy, order, sortConfig, nestedFilterCheck, getFieldValue]);

  const calculateFooterData = useCallback(() => {
    if (!footerConfig || !footerConfig.columns) {
      setFooterData({});
      return;
    }

    const newFooterData: Record<string, any> = {};
    const dataToCalculate = filteredDataMemo.length > 0 ? filteredDataMemo : primaryData;

    for (const footerCol of footerConfig.columns) {
      const field = footerCol.field;
      const aggregation = footerCol.aggregation || 'sum';

      if (aggregation === 'sum') {
        let total = 0;
        for (const row of dataToCalculate) {
          const value = _.get(row, field);
          if (typeof value === 'number') {
            total += value;
          } else if (typeof value === 'string' && !isNaN(parseFloat(value))){
            total += parseFloat(value);
          }
        }
        newFooterData[field] = total;
      }
    }
    setFooterData(newFooterData);
  }, [footerConfig, filteredDataMemo, primaryData]);

  const paginatedData = useMemo(() => {
    // const startIndex = page * rowsPerPage
    // return filteredData.slice(startIndex, startIndex + rowsPerPage);
    let data = [...filteredDataMemo];
    return data;
  }, [filteredDataMemo, page, rowsPerPage])

  // Transform data to ensure each row has an 'id' property for SimpleDataTable
  const transformedPaginatedData = useMemo(() => {
    return paginatedData.map((row: any, index: number) => ({
      ...row,
      id: row._id || row.id || `row-${index}-${page}`
    }))
  }, [paginatedData, page])

  const handleSort = useCallback((event: any) => {
    setLastSort(event)
    const parts = event.target?.getAttribute('data-sort-field')?.split('-') ||
      (typeof event === 'string' ? event.split('-') : [])
    if (parts.length === 0) return

    const ix = parts.shift()?.replace('p', '')
    const field = parts.join('-')
    let newSortConfig = uicfg[Number(ix)]

    if (newSortConfig && newSortConfig.field !== field) {
      newSortConfig = uicfg.find((c) => getSortField(c, Number(ix)) === event.target?.getAttribute('data-sort-field') || event) || {}
    }

    setSortConfig(newSortConfig)
    if (orderBy === (event.target?.getAttribute('data-sort-field') || event)) {
      setOrder(order === 'asc' ? 'desc' : 'asc')
    } else {
      setOrderBy(event.target?.getAttribute('data-sort-field') || event)
      setOrder('asc')
    }
  }, [uicfg, orderBy, order, getSortField])

  const sortData = useCallback((field: string) => {
    const parts = field.split('-')
    const ix = parts.shift()?.replace('p', '')
    const fieldName = parts.join('-')
    let newSortConfig = uicfg[Number(ix)]
    if (newSortConfig && newSortConfig.field !== fieldName) {
      newSortConfig = uicfg.find((c) => getSortField(c, Number(ix)) === field) || {}
    }
    setSortConfig(newSortConfig)
    setLastSort({ active: field, direction: order })
  }, [uicfg, order, getSortField])

  const isNegativeValue = useCallback((value: any): boolean => {
    // Check if it's a number and negative
    if (value !== undefined && value !== null && value !== '' && typeof value === 'number' && value < 0) {
      return true;
    }
    // Check if it's a string that starts with '-' (like "-$1" or "-1")
    if (typeof value === 'string' && value.startsWith('-') && value.length > 1) {
      return true;
    }
    return false;
  }, []);

  const processRecordDetails = useCallback(
    async (data: any, config?: any): Promise<any> => {
      if (typeof data !== 'object') {
        return
      }
      setRecordData([])
      setHiddenRecordData([])
      setViewActivityDetails(false)
      setActivityId(data._id)
      if (data.result && data.result.data && data.result.data.hasBonus) {
        setViewActivityDetails(true)
      }
      if (data.record) {
        setRecordData(data.record);
        return data.record;
      } else {
        const newRecordData: any[] = []
        const newHiddenRecordData: any[] = []
        recordConfig &&
          recordConfig.data.forEach((cfg: any) => {
            let obj = {
              name: cfg.label,
              value: getFieldValue(data, cfg),
              originalValue: cfg.hasNegativeCheck
                ? getValue(cfg.field, data, cfg.default)
                : undefined,
              hasNegativeCheck: cfg.hasNegativeCheck || false
            };
            if (!cfg.hidden) {
              newRecordData.push(obj);
            } else {
              newHiddenRecordData.push(obj);
            }
          })
        setRecordData(newRecordData);
        setHiddenRecordData(newHiddenRecordData);
        const buttonRows = getButtonRows(recordConfig?.buttons || []);
        setCachedButtonRows(buttonRows);
        return newRecordData;
      }
    },
    [recordConfig, getFieldValue, getValue]
  )

  /**
   * Process buttons in config order, uses dispHandler to determine enabled/disabled state
   * If permissions are met button is not shown
   */
  const getButtonRows = useCallback((buttons: any[]): any[] => {
    if (!buttons?.length) return [];
    // Filter buttons based on permissions first
    return buttons
      .filter((button: any) => {
        if (button.permissions) {
          for (let perm of Object.keys(button.permissions || {})) {
            if (!permissions || !permissions[perm] || !button.permissions[perm].every((key: string) => permissions[perm][key])) {
              return false;
            }
          }
        }
        return true;
      })
      .map((button: any) => {
        // Check if button should be enabled based on dispHandler
        let hasData = true;
        if (button.dispHandler) {
          const allData = recordData.concat(hiddenRecordData);
          // First check if handler exists in dynamic-table's own scope
          if (typeof (handlers as any)[button.dispHandler] === 'function') {
            hasData = (handlers as any)[button.dispHandler](button, allData);
          } else if (handlers[button.dispHandler] && typeof handlers[button.dispHandler] === 'function') {
            hasData = handlers[button.dispHandler](button, allData);
          }
        }

        return {
          ...button,
          hasData
        };
      });
  }, [recordData, hiddenRecordData, permissions, handlers]);

  const viewAD = useCallback(
    async (data: any, config?: any) => {
      try {
        let handler = (config && typeof config.showPopup === 'string' && config.showPopup) || 'populateESLogs'
        let esData = await handlers[handler](data, config);
        let programIds: any[] = []
        if (config && config.pickProgram) {
          if (Array.isArray(esData)) {
            programIds = esData.map((x: any) => x.program)
          } else {
            programIds = [esData.program]
          }
        }
        if (config && config.viewType === 'recordDetails') {
          let recConfig
          if (parentConfig) {
            recConfig = getChildConfig(parentConfig, config.childConfig)["record-details"] || { data: [] }
          } else {
            recConfig = await getRecordConfig(config.childConfig)
          }
          await processRecordDetails(esData, recConfig)
          esData = recordData
        }
        else if (config && config.viewType === 'bulletView') {
          esData = esData
        }
        // Dynamic height and width based on record count and column count
        let dialogHeight = 'auto';
        let dialogClasses: string[] = [];
        let minWidth = '800px';

        if (esData) {
          const recordCount = Array.isArray(esData) ? esData.length : 0;
          const childConfigName = config && config.childConfig;
          let tableConfig: any = {};
          if (parentConfig && childConfigName) {
            tableConfig = getChildConfig(parentConfig, childConfigName).listview || { data: [] };
          }
          const columnCount = tableConfig && tableConfig.data ? tableConfig.data.length : 0;

          // Start with base class 
          dialogClasses.push('enhanced-dialog');

          // Add width class based on column count
          if (columnCount <= 2) {
            dialogClasses.push('width-narrow');
            minWidth = '700px';
          } else if (columnCount < 5) {
            dialogClasses.push('width-medium');
            minWidth = '900px';
          } else {
            dialogClasses.push('width-wide');
            minWidth = '1200px';
          }

          // Add height class based on record count
          if (recordCount <= 3) {
            dialogHeight = 'auto';
            dialogClasses.push('height-small');
          } else if (recordCount <= 5) {
            dialogHeight = '500px';
            dialogClasses.push('height-medium');
          } else {
            dialogHeight = '800px';
            dialogClasses.push('height-large');
          }
        }

        setDialogData({
          rows: esData,
          logs: viewAD,
          viewActivityDetails,
          actid: activityId,
          programIds,
          viewType: (config && config.viewType) || 'listView',
          handlers: {
            ...handlers,
            ...{ populatePtMultipler: populatePtMultiplier }
          },
          header: config && config.header,
          configName: (config && config.childConfig) || 'earn-data',
          ptMultiplierMap,
          parentConfig: parentConfig || ''
        })
        setDialogOpen(true);
      } catch (err: any) {
        console.error(err)
        errorAlert(err.errorMessage || 'Unable to retrieve the data')
      }
    },
    [
      handlers,
      getRecordConfig,
      getChildConfig,
      parentConfig,
      processRecordDetails,
      recordData,
      viewActivityDetails,
      activityId,
      populatePtMultiplier,
      ptMultiplierMap,
      errorAlert,
      getFieldValue
    ]
  )

  const openSideNavContent = useCallback(
    async (data: any, config?: any): Promise<void> => {
      const processedRecordData = await processRecordDetails(data, config)
      const RecordDetailsContent = () => (
        <Box sx={{ p: 2 }}>
          <TableContainer>
            <Table className="processed-record-table">
              <TableBody>
                {processedRecordData.map((element: any, index: number) => (
                  <TableRow key={index} sx={{ height: '24px' }}>
                    <TableCell sx={{ minWidth: '80px', py: 1, fontSize: '14px', fontWeight: 400 }}>{element.name}</TableCell>
                    <TableCell
                      sx={{
                        py: 1,
                        fontSize: '14px', 
                        fontWeight: 400,
                        minWidth: '10px',
                        maxWidth: '180px',
                        wordWrap: 'break-word',
                        whiteSpace: 'initial',
                        color:
                          element.hasNegativeCheck &&
                            isNegativeValue(element.originalValue || element.value)
                            ? 'red'
                            : 'inherit'
                      }}
                    >
                      {element.value}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          {cachedButtonRows.length > 0 && (
            <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', gap: 1, mt: 2 }}>
              {cachedButtonRows.map((button: any, index: number) => (
                <Button
                  key={index}
                  id={`btnRecordConfig_${button.title}`}
                  variant="filled"
                  color="primary"
                  disabled={!button.hasData}
                  onClick={() => viewAD(activityId, button)}
                >
                  {button.title}
                </Button>
              ))}
            </Box>
          )}
          {viewActivityDetails && (
            <Button
              id={`btnGranularEarn`}
              variant="filled"
              color="primary"
              onClick={() => viewAD(data)}
              sx={{ mt: 2 }}
            >
              View Granular Earn
            </Button>
          )}
          {/* </CardContent>
          </Card> */}
        </Box>
      )
      setSidenavContent(<RecordDetailsContent />);
      setTitleOfDrawer(recordType);
      openSidenav();
    },
    [recordData, recordType, viewActivityDetails, activityId, cachedButtonRows, processRecordDetails, setSidenavContent, openSidenav, closeSidenav, viewAD, isNegativeValue]
  )

  const onRowClick = useCallback(
    async (element: any, config?: any) => {
      let arrowClickBtnType = arrowBtnType
      setArrowBtnType('')
      if (element.isMasked) {
        return errorAlert('You do not have permission to view this member.')
      }
      if (!config && disableRowClick) {
        return
      }
      if (arrowClickBtnType === 'disableRowClickActionBtn') {
        return
      }
      let arrowCfg
      if (arrowClickBtnType === 'disableRowClick') {
        arrowCfg = uicfg.find((x) => x.field === 'clickArrow')
      }
      if (config && (config.isExpandField || config.hasExpansion) && arrowClickBtnType !== 'disableRowClick') {
        setSecondaryData([])
        setExpandedElement((prev: any) => (prev === element ? null : element))
        if (expandedElement === element) {
          return
        }
        if (!element) {
          return
        }
        if (config.handler) {
          const secData =
            handlers && handlers[config.handler]
              ? (await handlers[config.handler](element)) || []
              : primaryData
          setSecondaryData(secData)
        } else {
          const secData = config.key ? _.get(element, config.key, []) : primaryData
          setSecondaryData(secData)
        }
      } else if (config && config.showPopup) {
        viewAD(element, config)
      } else if (arrowCfg && arrowCfg.showPopup) {
        viewAD(element, arrowCfg)
      } else if (showRecordDetails || (config && config.showRecordDetails)) {
        openSideNavContent(element, config)
      } else {
        if (handlers && handlers.clickHandler) {
          handlers.clickHandler(element._id, element)
        }
      }
    },
    [
      arrowBtnType,
      disableRowClick,
      uicfg,
      expandedElement,
      handlers,
      primaryData,
      showRecordDetails,
      errorAlert,
      viewAD,
      openSideNavContent
    ]
  )

  const openDialog = useCallback((event: React.MouseEvent, property: any) => {
    let value = (event.target as HTMLElement).innerText.trim()
    if ((recordConfig && !_.isEmpty(recordConfig)) || property.disableOverflowStyle || value.length <= 28) {
      return
    }
    event.stopPropagation()
    setDialogData({
      header: property.label,
      data: value
    })
    setDialogOpen(true)
  }, [recordConfig])

  const getIconClass = useCallback((data: any, cfg: any): string => {
    if (cfg.iconField) {
      return data[cfg.iconField] || ''
    }
    return ''
  }, [])

  const getIconTooltip = useCallback((data: any, cfg: any): string => {
    if (cfg.iconTooltipField) {
      return data[cfg.iconTooltipField] || ''
    }
    return ''
  }, [])

  const checkPermissions = useCallback(
    (action: any, data: any): boolean => {
      let result = true
      if (!action.permissions && !action.dataCheck && !action.dispHandler) {
        return true
      }
      if (action.dispHandler) {
        // First check if handler exists in dynamic-table's own scope
        if (typeof (handlers as any)[action.dispHandler] === 'function') {
          result = (handlers as any)[action.dispHandler](action, data);
        } else if (handlers[action.dispHandler] && typeof handlers[action.dispHandler] === 'function') {
          result = handlers[action.dispHandler](action, data);
        }
      }
      if (!result) {
        return result
      }
      for (let perm of Object.keys(action.permissions || {})) {
        if (
          !permissions ||
          !permissions[perm] ||
          !action.permissions[perm].every((key: string) => permissions[perm][key])
        ) {
          return false
        }
      }
      for (let value of action.dataValues || []) {
        if (!_.get(data, value)) {
          return false
        }
      }
      // Simple dataQuery support (without sift library for now)
      if (action.dataQuery && typeof action.dataQuery === 'object') {
        // Basic implementation - check if data matches query structure
        for (const key in action.dataQuery) {
          const queryValue = action.dataQuery[key];
          const dataValue = _.get(data, key);
          if (queryValue !== undefined && dataValue !== queryValue) {
            return false;
          }
        }
      }
      return true
    },
    [handlers, permissions]
  )

  /**
   * Generic handler to check if dependent data should be shown
   * Can be called directly from button config without component wrapper
   */
  const canShowDependentData = useCallback((cfg: any, data: any): boolean => {
    const recordConfigData = recordConfig?.data || [];
    return canShowDependentDataUtil(cfg, data, recordConfigData);
  }, [recordConfig, canShowDependentDataUtil]);

  /**
   * Generic handler to get dependent data from source records
   * Can be called directly from button config without component wrapper
   */
  const getDependentData = useCallback(async (element: any, config?: any): Promise<any[]> => {
    return getDependentDataUtil(element, config, rows);
  }, [rows, getDependentDataUtil]);

  const isConditionValid = useCallback(
    (cfg: any, data: any): boolean => {
      if (!cfg.conditionalDisp) {
        return true
      }
      if (cfg.showBasedOnActivityExists && !data.activity) {
        return false
      }
      if (cfg.model === 'rewards') {
        if (['Cancelled', 'Expired', 'Voided'].includes(data.status)) {
          return false
        }
        if (data.status === 'Active') {
          return permissions && permissions.voidActive && permissions.voidActive.update
            ? true
            : false
        }
        if (data.status === 'Redeemed') {
          return permissions && permissions.voidRedeemed && permissions.voidRedeemed.update
            ? true
            : false
        }
      }
      if (cfg.model === 'offers') {
        if (['Redeemed', 'Cancelled', 'Expired'].includes(data.status)) {
          return false
        }
        if (config && config.redeemBenefit) {
          let effDate = data.effectiveDate.replace('Z', '')
          return permissions &&
            permissions.redeemBenefit &&
            permissions.redeemBenefit.update &&
            !moment().isBefore(moment(effDate))
            ? true
            : false
        }
        if (
          data.status === 'Cancelled' ||
          !data.policyId ||
          !data.policyId.isAppeasement ||
          !permissions ||
          !permissions.Activity ||
          !permissions.Activity.create ||
          data.showCancelBtn === false
        ) {
          return false
        }
      }
      if (cfg.model === 'streaks') {
        return permissions && permissions.cancelStreak && permissions.cancelStreak.create
          ? data.status === 'Active'
            ? true
            : false
          : false
      }
      if (cfg.model === 'pursepolicies') {
        if (data && data.showPeriodBtn) {
          return true
        }
        return false
      }
      return true
    },
    [config, permissions]
  )

  const showDetails = useCallback(
    (row: any, property: any): boolean => {
      let result
      if (!property.showBasedOn) {
        result = true
      } else {
        result = !!_.get(row, property.showBasedOn)
      }
      if (!result || !property.showBasedOnExpression || typeof property.showBasedOnExpression !== 'string') {
        return result
      }
      return eval(replaceExpression(property.showBasedOnExpression, row))
    },
    [replaceExpression]
  )

  // Extract stable config values to avoid infinite loops
  const grayOutRowConfig = useMemo(() => config?.grayOutRow || null, [config?.grayOutRow?.key, config?.grayOutRow?.value])

  const getRederCellGridCols = (propertyRef: any) => {
    const renderCellFunc = (params: any) => {
      const row = params.row
      const prop = propertyRef // Use stored reference

      // Handle button type
      if (prop.type === 'button') {
        if (!showDetails(row, prop)) {
          return null
        }
        if (prop.icon) {
          return (
            <div style={{ height: '100%', display: 'flex', alignItems:'center' }}>
              <Button size="icon" iconVariant="standard" iconShape="square"
                id={`btnRenderCell_1`}
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation()
                  onRowClick(row, prop)
                }}>
                <span className={prop.icon} />
              </Button>
            </div>
          )
        } else {
          return (
            <div style={{ alignItems: 'center' }}>
              <Button
                variant="filled"
                id={`btnGetRederCellGrid_${prop.buttonText}`}
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation()
                  onRowClick(row, prop)
                }}
              >
                {prop.buttonText}
              </Button>
            </div>
          )
        }
      }

      // Handle actions column
      if (prop.field === '__actions' && isConditionValid(prop, row)) {
        return (
          <div style={{ alignItems: 'center', gap: 8, height: '100%', display: 'flex' }}>
            {rowActions.map((action: any, actionIndex: number) => (
              <React.Fragment key={actionIndex}>
                {action.text && checkPermissions(action, row) && (
                  <Button
                    variant="filled"
                    color="primary"
                    id={`btnActions_${action.text}`}
                    onClick={(e: React.MouseEvent) => {
                      e.stopPropagation()
                      callHandler(action, row)
                    }}
                  >
                    {action.text}
                  </Button>
                )}
                {action.icon &&
                  !action.dontNotApplyClass &&
                  checkPermissions(action, row) && (
                    <Tooltip title={action.desc || ''}>
                      <Button className="mat-elevation-z4 action-btn" size="icon" aria-label={action.desc} 
                        iconVariant="standard" iconShape="square"
                        id={`btnActionsIconApplyClass`}
                        onClick={(e: React.MouseEvent) => {
                          e.stopPropagation()
                          callHandler(action, row)
                        }}>
                        <span className={`action-icon ${action.icon}`} title={action.desc}>
                          {action.icon}
                        </span>
                      </Button>
                    </Tooltip>
                  )}
                {action.icon &&
                  action.dontNotApplyClass &&
                  checkPermissions(action, row) && (
                    <Tooltip title={action.desc || ''}>
                      <Button
                        size="icon"
                        id={`btnActionsIconDoNotApplyClass`}
                        aria-label={action.desc}
                        iconVariant="standard"
                        iconShape="circle"
                        onClick={(e: React.MouseEvent) => {
                          e.stopPropagation()
                          callHandler(action, row)
                        }}
                      >
                        {getActionIcon(action.icon)}
                      </Button>
                    </Tooltip>
                  )}
              </React.Fragment>
            ))}
          </div>
        )
      }

      // Handle hyperlink type
      if (prop.type === 'hyperlink') {
        const hyperlinkValue = getFieldValue(row, prop)
        // Convert objects to strings to prevent React rendering errors
        let hyperlinkText: string = ''
        if (hyperlinkValue !== null && hyperlinkValue !== undefined) {
          if (typeof hyperlinkValue === 'object' && !Array.isArray(hyperlinkValue)) {
            if (hyperlinkValue.name && hyperlinkValue.currencyCode) {
              hyperlinkText = `${hyperlinkValue.name} (${hyperlinkValue.currencyCode})`
            } else if (hyperlinkValue.name) {
              hyperlinkText = String(hyperlinkValue.name)
            } else if (hyperlinkValue?.login) {
              hyperlinkText = String(hyperlinkValue.login)
            } else {
              hyperlinkText = JSON.stringify(hyperlinkValue)
            }
          } else if (Array.isArray(hyperlinkValue)) {
            hyperlinkText = hyperlinkValue.join(', ')
          } else {
            hyperlinkText = String(hyperlinkValue)
          }
        }
        return (
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Box onClick={(e: React.MouseEvent) => callClickHandler(prop, row, e)}>
              <a href="#" onClick={(e: React.MouseEvent) => e.preventDefault()}>
                {hyperlinkText}
              </a>
            </Box>
          </div>
        )
      }

      // Handle regular text/values
      const fieldValue = getFieldValue(row, prop)
      
      // Convert objects to strings to prevent React rendering errors
      let cellValue: string = ''
      // Check for null, undefined, but allow 0 and false to be displayed
      if (fieldValue !== null && fieldValue !== undefined) {
        if (typeof fieldValue === 'object' && !Array.isArray(fieldValue)) {
          // If it's an object (not an array), try to extract meaningful values or stringify it
          if (fieldValue.name && fieldValue.currencyCode) {
            cellValue = `${fieldValue.name} (${fieldValue.currencyCode})`
          } else if (fieldValue.name) {
            cellValue = String(fieldValue.name)
          } else if (fieldValue?.login) {
            cellValue = String(fieldValue.login)
          } else {
            cellValue = JSON.stringify(fieldValue)
          }
        } else if (Array.isArray(fieldValue)) {
          // Handle arrays
          cellValue = fieldValue.join(', ')
        } else {
          // Convert to string, including 0 and false
          cellValue = String(fieldValue)
        }
      } else if (fieldValue === 0 || fieldValue === false) {
        // Explicitly handle 0 and false values
        cellValue = String(fieldValue)
      } else {
        // If fieldValue is null/undefined and we have a default, use it
        // Otherwise, use empty string (which will display as blank)
        cellValue = prop.default || ''
      }
      // Check for gray out conditions: either the configured condition OR type === "Cancellation"
      const grayOutClass =
        (grayOutRowConfig && row[grayOutRowConfig.key] === grayOutRowConfig.value) ||
        row.type === 'Cancellation'
          ? 'text-gray'
          : ''
      const negativeClass =
        prop.hasNegativeCheck && isNegativeValue(getValue(prop.field, row)) ? 'text-red' : ''

      // When disableOverflowStyle is true and style is provided, apply style to outer container
      // to allow height constraints to work properly
      const shouldApplyStyleToContainer = prop.disableOverflowStyle && prop.style
      const containerStyle = shouldApplyStyleToContainer 
        ? {
            display: 'inline-flex',
            alignItems: 'center',
            cursor: disableRowClick ? 'default' : 'pointer',
            height: '12px',
            minHeight: '12px',
            width: 'fit-content',
          }
        : {
            display: 'flex',
            alignItems: 'center',
            height: '100%',
            cursor: disableRowClick ? 'default' : 'pointer',
            width: '100%'
          }
      const containerClassName = shouldApplyStyleToContainer ? prop.style || '' : ''

      return (
        <div
          style={containerStyle}
          className={containerClassName}
          onClick={(e: React.MouseEvent) => {
            if (!disableRowClick) {
              onRowClick(row, prop)
            }
            openDialog(e, prop)
          }}
        >

          <div title={cellValue} className={`${!shouldApplyStyleToContainer ? (prop.style || '') : ''} ${!prop.disableOverflowStyle ? 'over-flow-text' : ''
            } ${grayOutClass} ${negativeClass}`}>{cellValue}</div>

          {prop.showIcon && (
            <span
              className={getIconClass(row, prop)}
              title={getIconTooltip(row, prop)}
              style={{ paddingLeft: '10px' }}
            />
          )}
        </div>
      )
    }
    return renderCellFunc;
  }

  const gridColumns = useMemo((): GridColDef[] => {
    if (!uicfg || uicfg.length === 0) return [];

    return uicfg.map((property: any, cidx: number) => {
      const column = getColumn(property)
      const propertyRef = property // Store property reference
      const shouldColToBeCenter = property.field === '__actions' || propertyRef.type === 'button';
      const baseColumn: GridColDef = {
        field: column,
        headerName: propertyRef.label || '',
        headerAlign: propertyRef.headerAlign || (shouldColToBeCenter ? 'center' : 'left'),
        align: propertyRef.align || (shouldColToBeCenter ? 'center' : 'left'),
        type: propertyRef.type === 'number' ? 'number' : 'string',
        width: propertyRef.width || (property.field === 'email' ? 240 : 120),
        minWidth: propertyRef.minWidth || (property.field === 'email' ? 220 : 110),
        flex: propertyRef.flex || 1,
        sortable: !propertyRef.sortDisabled && (propertyRef.type !== 'button'),
      }

      // Custom renderCell for all column types
      baseColumn.renderCell = getRederCellGridCols(propertyRef);
      
      // Add filter input in header if column filters are enabled and column has hasFilter
      
        // Disable sorting on columns with filter inputs
        baseColumn.sortable = false;
        baseColumn.renderHeader = () => {
          const shouldRenderFilter = showColumnFilters && propertyRef.hasFilter && propertyRef.field !== '__actions' && propertyRef.type !== 'button';
        
          return (
            <>
              <Box className={shouldRenderFilter ? 'show-filter-header' : ''}
                sx={{
                  display: shouldRenderFilter ? 'flex' : 'flex', // Apply display: none conditionally
                  flexDirection: 'column',
                  width: '100%',
                  height: shouldRenderFilter ? '90px !important' :'fit-content !important',
                  padding: '8px 4px',
                  maxHeight: shouldRenderFilter ? '100px !important' :'fit-content !important',
                }}
                onClick={(e: React.MouseEvent) => e.stopPropagation()}
                onMouseDown={(e: React.MouseEvent) => e.stopPropagation()}
              >
                <Box sx={{
                  fontWeight: 600,
                  mb: 1,
                }}>
                  {propertyRef.label || ''}
                </Box>
                { shouldRenderFilter && <TextField
                  id={`filter-${column}`}
                  label=""
                  size="small"
                  placeholder="Filter"
                  value={shouldRenderFilter ? (fq[column]?.filter || '') : ''} // Reset value if hidden
                  onChange={(e) => handleColumnFilterChange(column, e.target.value, propertyRef)}
                  onClick={(e: React.MouseEvent) => e.stopPropagation()}
                  onMouseDown={(e: React.MouseEvent) => e.stopPropagation()}
                  onFocus={(e: React.FocusEvent) => e.stopPropagation()}
                  sx={{
                    backgroundColor: 'white',
                    '& .MuiOutlinedInput-root': {
                      height: '32px',
                      fontSize: '0.875rem',
                      backgroundColor: 'white',
                    },
                    '& .MuiInputBase-input': {
                      py: 0.5,
                    },
                    // Ensure inputs are also visually hidden if their parent uses display: none
                    '& input': { display: shouldRenderFilter ? 'block' : 'none' }
                  }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Search sx={{ fontSize: '18px', color: 'text.secondary' }} />
                      </InputAdornment>
                    ),
                  }}
                />
        }
              </Box>
            </>
          );
        };
      
      return baseColumn
    });
  }, [
    uicfg,
    getColumn,
    showDetails,
    onRowClick,
    isConditionValid,
    rowActions,
    checkPermissions,
    callHandler,
    callClickHandler,
    getFieldValue,
    getValue,
    getIconClass,
    getIconTooltip,
    openDialog,
    grayOutRowConfig,
    disableRowClick,
    primaryData,
    enableColumnFilters,
    showColumnFilters,
    fq,
    handleColumnFilterChange
  ])

  const getSecondaryColumnConfigs = useCallback(async () => {
    const expandFields = config?.data.filter((cfg: any) => cfg?.isExpandField && cfg?.ref) || []
    const configs = []
    for (const expandField of expandFields) {
      if (!expandField?.ref) continue
      const subConfig = await getConfig(expandField?.ref)
      configs.push({ expandField, subConfig })
    }
    return configs
  }, [config, getConfig])

  const getCsvData = useCallback(
    async (data: any[], headers: string[]) => {
      let finalHeaders = [...headers]
      const primaryDataLogic = (row: any) => {
        if (!row) return []
        return uicfg
          .filter((cfg) => cfg?.type !== 'button' && cfg?.type !== 'actions')
          .map((cfg) => {
            if (!cfg) return ''
            return cfg.applyPipeInCSV
              ? pipeService[cfg.applyPipeInCSV as keyof typeof pipeService]?.(getValue(cfg.field, row), cfg, row) || ''
              : cfg.ignoreFormattingInCSV
                ? getValue(cfg.field, row) || ''
                : getFieldValue(row, cfg) || ''
          })
      }

      if (!config?.exportDetailedCSV) {
        const csvData = data.map((row) => primaryDataLogic(row))
        return { csvData, finalHeaders }
      }

      const allSecondaryData = new Map()
      const secondaryMeta: any[] = []
      const secondaryColumnConfigs = (await getSecondaryColumnConfigs()) || []
      for (const { expandField, subConfig } of secondaryColumnConfigs) {
        if (!expandField || !expandField.ref) continue
        const subCols = subConfig?.listview?.data || []
        for (const row of data) {
          const rowKey = row._id
          if (!allSecondaryData.has(rowKey)) allSecondaryData.set(rowKey, new Map())
          const secData =
            expandField.handler && handlers?.[expandField.handler]
              ? await handlers[expandField.handler](row)
              : []
          allSecondaryData.get(rowKey)?.set(expandField?.ref, secData)
        }
        secondaryMeta.push({ expandField, subCols })
      }

      for (const { expandField, subCols } of secondaryMeta) {
        const maxItems = Math.max(
          ...data.map((row) => allSecondaryData.get(row._id)?.get(expandField?.ref)?.length || 0)
        )
        for (let i = 0; i < maxItems; i++) {
          subCols.forEach((col: any) => finalHeaders.push(col.label))
        }
      }

      const csvData = data.map((row) => {
        const rowKey = row._id
        const flatRow = primaryDataLogic(row)
        secondaryMeta.forEach(({ expandField, subCols }) => {
          const secItems = allSecondaryData.get(rowKey)?.get(expandField?.ref) || []
          const maxItems = Math.max(
            ...data.map((r) => allSecondaryData.get(r._id)?.get(expandField?.ref)?.length || 0)
          )
          for (let i = 0; i < maxItems; i++) {
            const item = secItems[i]
            subCols.forEach((col: any) => {
              flatRow.push(
                item ? getFieldValue(item, col) || col.default || '-' : col.default || '-'
              )
            })
          }
        })
        return flatRow
      })
      return { csvData, finalHeaders }
    },
    [uicfg, pipeService, getValue, getFieldValue, config, getSecondaryColumnConfigs, handlers]
  )

  const exportToCsv = useCallback(
    async (inputData: any = null, dateRange: any = null) => {
      inputData = inputData || filteredDataMemo || []
      const headers =
        uicfg
          .filter((cfg) => cfg?.type !== 'button' && cfg?.type !== 'actions')
          .map((cfg) => cfg?.label) || []

      const dateStr =
        dateRange?.fromDate && dateRange?.toDate
          ? `${dateRange.fromDate.toLocaleDateString()}_TO_${dateRange.toDate.toLocaleDateString()}`
          : new Date().toISOString().replace(/[:T]/g, '-').split('.')[0]

      const fileName = `${exportFileName}_${dateStr}`
      const { csvData = [], finalHeaders = [] } = (await getCsvData(inputData, headers)) || {}

      // Convert to CSV format
      const csvContent = [
        finalHeaders.join(','),
        ...csvData.map((row: any[]) =>
          row.map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
        )
      ].join('\n')

      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `${fileName}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    },
    [filteredDataMemo, uicfg, exportFileName, getCsvData]
  )

  const onClickDownload = useCallback(async () => {
    if (!customCSVDownload) {
      exportToCsv()
      return
    }
    setCsvDialogOpen(true)
  }, [customCSVDownload, exportToCsv])

  const handleCsvDialogClose = useCallback(
    async (result: any) => {
      setCsvDialogOpen(false)
      if (result) {
        const data = await handlers[customCSVDownload.fetchFrom](true, result)
        exportToCsv(data, result)
      }
    },
    [customCSVDownload, handlers, exportToCsv]
  )

  const onChipSelectionChange = useCallback((event: any) => {
    if (!event.selected) {
      event.source.select()
    }
  }, [])

  const nestedColumns = useMemo((): GridColDef[] => {
    // Early return with stable empty array reference
    if (!expandColumn || _.isEmpty(expandColumn)) {
      return emptyNestedColumnsRef.current;
    }

    // Add this check to prevent recursion when subTableConfig is null for table type
    if (expandColumn.type === 'table' && !subTableConfig) {
      return emptyNestedColumnsRef.current;
    }

    if (expandColumn.type === 'table' && subTableConfig) {
      const subUicfg = subTableConfig?.listview?.data || subTableConfig?.data || [];
      if (!subUicfg || subUicfg.length === 0) {
        return emptyNestedColumnsRef.current;
      }
      return subUicfg.map((property: any) => {
        const column = getColumn(property);
        const shouldColToBeCenter = property.field === '__actions' || property.type === 'button';
        const baseColumn: GridColDef = {
          field: column,
          headerName: property.label || '',
          headerAlign: property.headerAlign || (shouldColToBeCenter ? 'center' : 'left'),
          align: property.align || (shouldColToBeCenter ? 'center' : 'left'),
          type: property.type === 'number' ? 'number' : 'string',
          width: property.width || 140,
          minWidth: property.minWidth || 120,
          flex: property.flex || 1,
          sortable: !property.sortDisabled,
          // renderCell: (params: any) => {
          //   const row = params.row;
          //   return getFieldValue(row, property);
          // }
        };
        baseColumn.renderCell = getRederCellGridCols(property);
        return baseColumn;
      });
    }

    if (expandColumn.type !== 'table') {
      return [
        {
          field: 'value',
          headerName: expandColumn.label || 'Value',
          headerAlign: 'left',
          align: 'left',
          type: 'string',
          flex: 1,
          minWidth: 200,
          renderCell: (params: any) => {
            return params.row.value || '';
          }
        }
      ];
    }

    return emptyNestedColumnsRef.current;
  }, [expandColumn, subTableConfig, getColumn, getFieldValue]);

  const stableNestedColumns = useMemo(() => {
    if (nestedColumns.length === 0) {
      return emptyNestedColumnsRef.current;
    }
    return nestedColumns;
  }, [nestedColumns]);

  const isPromise = (value: any) =>
    value &&
    (typeof value === "object" || typeof value === "function") &&
    typeof value.then === "function";

  // Get nested rows for a parent row
  const getNestedRows = useCallback(
    (parentRow: any): any[] => {
      if (!expandColumn || _.isEmpty(expandColumn)) return [];

      const rowId = parentRow._id || parentRow.id;

      // Case 1: NOT A TABLE (simple expand)
      if (expandColumn.type !== "table") {
        const value = getFieldValue(parentRow, expandColumn);
        if (value) {
          return [{ value, id: `${rowId}-nested` }];
        }
        return [];
      }

      // Case 2: Cache hit → return immediately
      if (nestedDataCache[rowId]) {
        return nestedDataCache[rowId];
      }

      // Case 3: Handler exists and data not cached yet
      if (
        expandColumn.handler &&
        handlers &&
        handlers[expandColumn.handler] &&
        !nestedDataCache[rowId]
      ) {
        const handlerResult = handlers[expandColumn.handler](parentRow);

        // If handler returned a Promise
        if (isPromise(handlerResult)) {
          handlerResult.then((res: any[]) => {
            const processed = res.map((e: any, idx: number) => ({
              ...e,
              id: `rowId_${rowId}_${idx}`,
            }));

            // Save resolved data into cache → triggers re-render
            setNestedDataCache((prev) => ({ ...prev, [rowId]: processed }));
          });

          // IMPORTANT: Must return synchronously
          return [];
        }

        // If handler returned synchronous data
        const fetchedData = handlerResult.map((e: any, idx: number) => ({
          ...e,
          id: `rowId_${rowId}_${idx}`,
        }));

        setNestedDataCache((prev) => ({ ...prev, [rowId]: fetchedData }));
        return fetchedData;
      }

      // Case 4: Expand column has a key (sync nested data)
      if (expandColumn.key) {
        const nestedData = _.get(parentRow, expandColumn.key, []);

        if (nestedData && Array.isArray(nestedData)) {
          setNestedDataCache((prev) => ({ ...prev, [rowId]: nestedData }));
          return nestedData;
        }
      }

      // Case 5: Using secondaryData
      if (expandedElement === parentRow && secondaryData.length > 0) {
        setNestedDataCache((prev) => ({ ...prev, [rowId]: secondaryData }));
        return secondaryData;
      }

      // Default: no nested data
      return [];
    },
    [
      expandColumn,
      nestedDataCache,
      expandedElement,
      secondaryData,
      handlers,
      getFieldValue,
    ]
  );

  const showNestedTable = useMemo(() => {
    if (!isExpandable || !expandColumn || _.isEmpty(expandColumn)) {
      return false;
    }
    // Check if we have subTableConfig for table type, or if it's a non-table type
    if (expandColumn.type === 'table') {
      return !!(subTableConfig && (subTableConfig?.listview?.data?.length > 0 || subTableConfig?.data?.length > 0))
    }
    // For non-table types, we can show nested table if expandColumn exists
    return expandColumn.type !== undefined
  }, [isExpandable, expandColumn, subTableConfig])

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '30px' }} className="table-with-chips-and-badge">
     <Card
        variant="outlined"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          p: 0,
          mr: 1.25,
          overflowX: 'auto'
        }}
        className="w-full dynamic-table-card !border-gray-200"
      >
        {!hideFilter && (
          <>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                minHeight: '56px',
                px: 1.25,
                py: 1,
                m: 0
              }}
            >
              <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', ml: 1.25 }}>
                <Typography variant="body-medium" className="text-rds-primary host-text-font-medium display-table-name !text-[14px]">
                  {displayTableName}
                </Typography>
                {!config?.showMemberFilters &&
                  !config?.showQuickPurseFilters &&
                  !config?.showQuickTierFilters &&
                  quickFilters &&
                  quickFilters.length > 0 && (
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      {quickFilters.map((filter: any, index: number) => {
                        // Convert filter names to string if they're objects
                        const getStringValue = (value: any): string => {
                          if (!value) return '';
                          if (typeof value === 'object' && !Array.isArray(value)) {
                            if (value.name && value.currencyCode) {
                              return `${value.name} (${value.currencyCode})`;
                            } else if (value.name) {
                              return String(value.name);
                            } else {
                              return JSON.stringify(value);
                            }
                          } else if (Array.isArray(value)) {
                            return value.join(', ');
                          } else {
                            return String(value);
                          }
                        };
                        const programDesc = getStringValue(filter.programDesc);
                        const programName = getStringValue(filter.programName);
                        const filterLabel = showProgDesc ? (programDesc || programName) : programName;
                        return (
                          <Badge key={index} content={filter.badgeContent || 0} color="primary">
                            <Chip
                              className="chip1"
                              label={filterLabel}
                              onClick={() => callHandler({ handler: 'applyProgramFilter' }, filter)}
                              // color={currentProgram === filter.programName ? 'primary' : 'secondary'}
                              color='primary'
                              icon={(currentProgram === filter.programName || filter.active) ? <Check className="w-4 h-4" /> : undefined}
                            />
                          </Badge>
                        );
                      })}
                    </Box>
                  )}
                {config?.showQuickPurseFilters && quickPurseFilters && quickPurseFilters.length > 0 && (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {quickPurseFilters.map((filter: any, index: number) => {
                      // Convert filter.name to string if it's an object
                      let filterLabel: string = '';
                      if (filter.name) {
                        if (typeof filter.name === 'object' && !Array.isArray(filter.name)) {
                          if (filter.name.name && filter.name.currencyCode) {
                            filterLabel = `${filter.name.name} (${filter.name.currencyCode})`;
                          } else if (filter.name.name) {
                            filterLabel = String(filter.name.name);
                          } else {
                            filterLabel = JSON.stringify(filter.name);
                          }
                        } else if (Array.isArray(filter.name)) {
                          filterLabel = filter.name.join(', ');
                        } else {
                          filterLabel = String(filter.name);
                        }
                      }
                      return (
                        <Badge key={index} content={filter.badgeContent || 0} color="primary">
                          <Chip
                            className="chip2"
                            label={filterLabel}
                            onClick={() => callHandler({ handler: 'applyProgramFilter' }, currentFilters, filter)}
                            // color={filter.active ? 'primary' : 'secondary'}
                            color='primary'
                            icon={filter.active ? <Check className="w-4 h-4" /> : undefined}
                          />
                        </Badge>
                      );
                    })}
                  </Box>
                )}
                {config?.showMemberFilters && memberFilters && memberFilters.length > 0 && (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {memberFilters.map((filter: any, index: number) => {
                      // Convert filter.name to string if it's an object
                      let filterLabel: string = '';
                      if (filter.name) {
                        if (typeof filter.name === 'object' && !Array.isArray(filter.name)) {
                          if (filter.name.name && filter.name.currencyCode) {
                            filterLabel = `${filter.name.name} (${filter.name.currencyCode})`;
                          } else if (filter.name.name) {
                            filterLabel = String(filter.name.name);
                          } else {
                            filterLabel = JSON.stringify(filter.name);
                          }
                        } else if (Array.isArray(filter.name)) {
                          filterLabel = filter.name.join(', ');
                        } else {
                          filterLabel = String(filter.name);
                        }
                      }
                      return (
                        <Badge key={index} content={filter.badgeContent || 0} color="primary">
                          <Chip
                            className="chip3"
                            label={filterLabel}
                            onClick={() => callHandler({ handler: 'applyProgramFilter' }, currentFilters, filter)}
                            // color={filter.active ? 'primary' : 'secondary'}
                            color='primary'
                            icon={filter.active ? <Check className="w-4 h-4" /> : undefined}
                          />
                        </Badge>
                      );
                    })}
                  </Box>
                )}
                {config?.showFolderFilters && quickFolderFilters && quickFolderFilters.length > 0 && (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {quickFolderFilters.map((filter: any, index: number) => {
                      // Convert filter.name to string if it's an object
                      let filterLabel: string = '';
                      if (filter.name) {
                        if (typeof filter.name === 'object' && !Array.isArray(filter.name)) {
                          if (filter.name.name && filter.name.currencyCode) {
                            filterLabel = `${filter.name.name} (${filter.name.currencyCode})`;
                          } else if (filter.name.name) {
                            filterLabel = String(filter.name.name);
                          } else {
                            filterLabel = JSON.stringify(filter.name);
                          }
                        } else if (Array.isArray(filter.name)) {
                          filterLabel = filter.name.join(', ');
                        } else {
                          filterLabel = String(filter.name);
                        }
                      }
                      return (
                        <Badge key={index} content={filter.badgeContent || 0} color="primary">
                          <Chip
                            className="chip4"
                            label={filterLabel}
                            onClick={() => callHandler({ handler: 'applyProgramFilter' }, filter)}
                            // color={filter.active ? 'primary' : 'secondary'}
                            color='primary'
                            icon={filter.active ? <Check className="w-4 h-4" /> : undefined}
                          />
                        </Badge>
                      );
                    })}
                  </Box>
                )}
                {config?.showQuickTierFilters && quickTierFilters && quickTierFilters.length > 0 && (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {quickTierFilters.map((filter: any, index: number) => {
                      // Convert filter.name to string if it's an object
                      let filterLabel: string = '';
                      if (filter.name) {
                        if (typeof filter.name === 'object' && !Array.isArray(filter.name)) {
                          if (filter.name.name && filter.name.currencyCode) {
                            filterLabel = `${filter.name.name} (${filter.name.currencyCode})`;
                          } else if (filter.name.name) {
                            filterLabel = String(filter.name.name);
                          } else {
                            filterLabel = JSON.stringify(filter.name);
                          }
                        } else if (Array.isArray(filter.name)) {
                          filterLabel = filter.name.join(', ');
                        } else {
                          filterLabel = String(filter.name);
                        }
                      }
                      return (
                        <Badge key={index} content={filter.badgeContent || 0} color="primary">
                          <Chip
                            className="chip5"
                            label={filterLabel}
                            onClick={() => callHandler({ handler: 'applyProgramFilter' }, currentFilters, filter)}
                            // color={filter.active ? 'primary' : 'secondary'}
                            color='primary'
                            icon={filter.active ? <Check className="w-4 h-4" /> : undefined}
                          />
                        </Badge>
                      );
                    })}
                  </Box>
                )}
              </Box>
              <Box sx={{ flex: 1 }} className="spacer" />
              {refresh && (
                <div className="mr-2">
                  <Tooltip title="Refresh">
                    <Button size="icon" iconVariant="standard" aria-label="Refresh" iconShape="square" id="btnRefreshHandler"
                      onClick={() => callHandler({ handler: refresh }, null, null)}>
                      <Refresh className="w-7 h-7" />
                    </Button>
                  </Tooltip>
                </div>
              )}
              {enableCsvExport && (
                <div className="mr-2">
                  <Tooltip title="Download CSV Data">
                    {/* <IconButton onClick={onClickDownload} className="small-icon-btn refresh-btn" sx={{ mb: '-4px', mt: '15px' }}>
                    <Download />
                  </IconButton> */}
                    <Button size="icon" aria-label="Download" iconVariant="standard" iconShape="square" id="btnDownloadHandler"
                      onClick={onClickDownload}>
                      <Download className="w-5 h-5" />
                    </Button>
                  </Tooltip>
                </div>
              )}
              <Box sx={{ mr: 1.25, display: 'flex' }}>
                {!disableGlobalFilter && (
                  <TextField
                    id="table-filter"
                    className="table-filter min-w-[200px]"
                    label=""
                    placeholder="Filter"
                    value={searchFilter}
                    onChange={(e) => applyFilter(e.target.value)}
                    disabled={enableColumnFilters}
                    suffix={
                      <InputAdornment position="end">
                        <Search />
                      </InputAdornment>
                    }
                  />
                )}
                {enableColumnFilters && (
                  <Tooltip title="Column Filter">
                    <Button size="icon" iconVariant="standard" iconShape="square" id="btnToggleFilter"
                      onClick={toggleFilter}>
                      <FilterAlt className={showColumnFilters ? 'color-accent' : 'color-default'} />
                    </Button>
                  </Tooltip>
                )}
              </Box>
            </Box>
          </>
        )}
        {/* <Box className="table-container" sx={{ overflow: 'auto' }}> */}
        <NestedDataTable
          key={`table-${enableColumnFilters}`}
          title=""
          rows={transformedPaginatedData}
          columns={gridColumns}
          showColumnFilters={enableColumnFilters}
          showFilters={false}
          showNestedTable={showNestedTable}
          nestedColumns={stableNestedColumns}
          getNestedRows={getNestedRows}
          emptyRowsMessage={emptyMessage}
        />
        {/* </Box> */}
      </Card>
      <DialogBox
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        data={dialogData}
        rows={dialogData?.rows}
        header={dialogData?.header}
        viewType={dialogData?.viewType}
        configName={dialogData?.configName}
        handlers={dialogData?.handlers || handlers}
        class={dialogData?.class}
        config={dialogData?.config}
      />

      <DownloadCsvDialog
        open={csvDialogOpen}
        onClose={handleCsvDialogClose}
      />
    </Box>
  )
}

export default DynamicTable;