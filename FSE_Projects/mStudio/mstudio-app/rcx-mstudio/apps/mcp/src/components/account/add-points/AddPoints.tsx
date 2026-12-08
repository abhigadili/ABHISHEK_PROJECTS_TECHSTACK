import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Divider,
  Alert,
  Select,
  DateTimePicker,
  Toast
} from '@lm-org/rds';
import { Autocomplete } from '@mui/material';
import { Close as CloseIcon, AddCircle as AddCircleIcon } from '@mui/icons-material';
import moment from 'moment';
import _ from 'lodash';
import DialogBox from '../../../shared/layout/dialog-box/DialogBox';
import { useAuth, useAlert, useMember, useUiConfig } from '@/hooks';

interface AddPointsProps {
  data?: any[];
  currentFilter?: any;
  memberId?: any;
  onClose?: () => void;
}

const AddPoints: React.FC<AddPointsProps> = ({ data: propData, currentFilter: propCurrentFilter, memberId: propMemberId, onClose }) => {
  const [uicfg, setUicfg] = useState<any>(null);
  const [formConfig, setFormConfig] = useState<any[]>([]);
  const [doc, setDoc] = useState<any>({});
  const [template, setTemplate] = useState<any>(null);
  const [controls, setControls] = useState<Record<string, string>>({});
  const [options, setOptions] = useState<Record<string, any[]>>({});
  const [title, setTitle] = useState<string>('');
  const [validationErrors, setValidationErrors] = useState<Record<string, boolean>>({});
  const [formInvalidMessage, setFormInvalidMessage] = useState<string>('');
  const [disableSavingNote, setDisableSavingNote] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState<boolean>(false);
  const [confirmDialogConfig, setConfirmDialogConfig] = useState<any>(null);
  const [data, setData] = useState<any[]>(propData || []);
  const [currentFilter, setCurrentFilter] = useState<any>(propCurrentFilter || null);
  const [memberId, setMemberId] = useState<any>(propMemberId);

  const debounceTimers = useRef<Record<string, NodeJS.Timeout>>({});
  const autocompleteRefs = useRef<Record<string, any>>({});

  const { memberActivity, addNote, getEnums, getLocations } = useMember();
  const { getAddPointsConfig, getActivityTemplate } = useUiConfig();
  const { getUser, fetchUserIfNeeded } = useAuth();
  const { successAlert, errorAlert } = useAlert();

  useEffect(() => {
    const init = async () => {
      const addPointsConfig = getAddPointsConfig('point-summary');
      const activityTemplate = getActivityTemplate('point-summary', 'add-points');

        setUicfg(addPointsConfig);
        setTitle(addPointsConfig?.label || 'Add Points');
        setDisableSavingNote(addPointsConfig?.disableSavingNote || false);
        setTemplate(activityTemplate);
        setFormConfig(addPointsConfig?.form || []);

      const initialDoc: any = {};
      const initialControls: Record<string, string> = {};
      const initialOptions: Record<string, any[]> = {};

      for (const e of addPointsConfig?.form || []) {
        initialDoc[e.field] = '';

        if (['autocomplete', 'multicolumn-autocomplete'].includes(e['input-type'])) {
          initialControls[e.field] = '';
          addSubscribers(e);
        } else if (e['input-type'] === 'dropdown') {
          if (e.model === 'purses') {
            const purseOptions = data.filter((policy: any) => !policy.ext || !policy.ext.disableAdjs);
            initialOptions[e.field] = purseOptions;

            if (e && e.defaultFirstOption && e.defaultFirstOption.field && e.defaultFirstOption.value) {
              const field = e.defaultFirstOption.field;
              const value = e.defaultFirstOption.value;
              initialOptions[e.field] = moveDefaultFirstOptionToFront([...purseOptions], field, value);
            }
          } else if (e.model === 'enums') {
            const query = { ...(e.queryOptions || {}), query: JSON.stringify(e.query) };
            await getEnumsFunc(e, query);
          }

          if (e.defaultValue) {
            const foundOption = initialOptions[e.field]?.find((o: any) =>
              getValue(e.displayFields || e.displayKey, o) === e.defaultValue
            );
            if (foundOption) {
              initialDoc[e.field] = foundOption;
            }
          } else if (e.defaultToFirstVal) {
            initialDoc[e.field] = initialOptions[e.field]?.[0];
          }
        } else {
          if (e.defaultValue !== undefined) {
            if (e.type === 'datetime' && e.defaultValue === 'current-date') {
              initialDoc[e.field] = new Date();
            } else {
              initialDoc[e.field] = e.defaultValue;
            }
          }
        }
      }

      setDoc(initialDoc);
      setControls(initialControls);
      setOptions(initialOptions);
    };

    if (data && data.length) {
      init();
    }
  }, [data]);

  const moveDefaultFirstOptionToFront = (arr: any[], field: string, value: any) => {
    const index = arr.findIndex(obj => obj[field] === value);
    if (index > -1) {
      const [removed] = arr.splice(index, 1);
      arr.unshift(removed);
    }
    return arr;
  };

  const onAutoCompleteSelect = (element: any, selectedData: any, control?: any) => {
    setDoc((prev: any) => ({
      ...prev,
      [element.field]: selectedData
    }));
    setValidationErrors((prev: any) => ({
      ...prev,
      [element.field]: false
    }));

    if (control !== undefined && selectedData) {
      const value = displayFn(element, element['input-type'] === 'multicolumn-autocomplete')(selectedData);
      setControls((prev: any) => ({
        ...prev,
        [element.field]: value
      }));
    }
  };

  const inValidInput = (element: any, options: any[], value: any) => {
    return !options.find((opt: any) => getValue(element.displayFields || element.displayKey, opt) === value);
  };

  const displayFn = (element: any, isMultiColAutoComplete: boolean) => {
    if (isMultiColAutoComplete) {
      return (location: any) => {
        let value = (element.optionTableColumns || []).map((key: string) => _.get(location, key)).join('-');
        return value;
      };
    }
    return (obj: any) => {
      if (obj) {
        return getValue(element.displayFields || element.displayKey, obj);
      }
      return '';
    };
  };

  const getEnumsFunc = async (element: any, query: any) => {
    try {
      const enumOptions = await getEnums(query);
      setOptions((prev: any) => ({
        ...prev,
        [element.field]: enumOptions
      }));

      if (element.defaultValue !== undefined && element['input-type'] === 'dropdown') {
        const defaultValue = enumOptions.find((x: any) => getValue(element.displayFields || element.displayKey, x) === element.defaultValue);
        if (defaultValue) {
          setDoc((prev: any) => ({
            ...prev,
            [element.field]: defaultValue
          }));
        }
      }
    } catch (error) {
      console.error('Error fetching enums:', error);
    }
  };

  const addSubscribers = (e: any) => {
    const initialValue = controls[e.field] || '';
    setOptions((prev: any) => ({ ...prev, [e.field]: [] }));

    const handleInputChange = (value: string) => {
      if (debounceTimers.current[e.field]) {
        clearTimeout(debounceTimers.current[e.field]);
      }

      setControls((prev: any) => ({ ...prev, [e.field]: value }));

      debounceTimers.current[e.field] = setTimeout(async () => {
        const filtered = await _filter(value, e);
        let opts = filtered || [];

        const displayKey = Array.isArray(e.displayFields) ? e.displayFields[0] : (e.displayFields || e.displayKey);
        if (e.createIfNotExists && !opts.find((o: any) => getValue(e.displayFields || e.displayKey, o) === value) && value) {
          opts.unshift({
            [displayKey]: value
          });
        }

        if (value && opts && inValidInput(e, opts, value)) {
          setValidationErrors((prev: any) => ({ ...prev, [e.field]: true }));
        } else {
          setValidationErrors((prev: any) => ({ ...prev, [e.field]: false }));
        }

        if (e.defaultValue) {
          let defaultValue = opts.find((x: any) => getValue(e.displayFields || e.displayKey, x) === e.defaultValue);
          if (defaultValue) {
            const displayValue = displayFn(e, e['input-type'] === 'multicolumn-autocomplete')(defaultValue);
            onAutoCompleteSelect(e, defaultValue, displayValue);
          }
        }

        setOptions((prev: any) => ({ ...prev, [e.field]: opts }));
      }, 500);
    };

    autocompleteRefs.current[e.field] = handleInputChange;
  };

  const _filter = async (value: string, element: any): Promise<any[]> => {
    value = value || '';
    let options: any = { limit: 0 };

    if (element.initLimit) {
      options.limit = element.initLimit;
    }

    if (!value && !options.limit) {
      return [];
    }

    if (element.queryOptions) {
      Object.assign(options, element.queryOptions);
    }

    const filterValue = value.toLowerCase();
    let queries: any = {
      locations: {
        $or: [
          {
            name: {
              $regex: filterValue,
              $options: 'i'
            }
          },
          {
            desc: {
              $regex: filterValue,
              $options: 'i'
            }
          },
          {
            'ext.txnCenterId': {
              $regex: filterValue,
              $options: 'i'
            }
          }
        ]
      },
      enums: {
        ...Object.assign((element.query || {}), {
          [element.queryField || 'value']: {
            $regex: filterValue,
            $options: 'i'
          }
        })
      }
    };

    const query = queries[element.model];

    if (element.queryKeys) {
      let keys = element.queryKeys;
      for (let i in keys) {
        Object.assign(query, {
          [keys[i]]: getValue(element.queryValues[i], doc)
        });
      }
    }

    try {
      if (element.model === 'locations') {
        const response = await getLocations(Object.assign({ query: JSON.stringify(query) }, options));
        return response || [];
      } else if (element.model === 'enums') {
        const response = await getEnums(Object.assign({ query: JSON.stringify(query) }, options));
        return response || [];
      }
    } catch (error) {
      console.error('Error filtering options:', error);
      return [];
    }

    return [];
  };

  const getValue = (path: string | string[], data: any) => {
    if (!path || !data) {
      return '';
    }

    // Handle array of paths (displayFields)
    if (Array.isArray(path)) {
      if (path.length === 1) {
        const value = path[0].split('.').reduce((o: any, i: string) => o ? o[i] : o, data);
        return value !== undefined ? value : '';
      } else if (path.length > 1) {
        // Handle multiple display fields - concatenate with separator
        return path.map(p => {
          const value = p.split('.').reduce((o: any, i: string) => o ? o[i] : o, data);
          return value !== undefined ? value : '';
        }).filter(v => v).join(' - '); // Join with ' - ' separator
      }
      return '';
    }

    // Handle string path (backward compatibility)
    if (typeof path === 'string') {
      const value = path.split('.').reduce((o: any, i: string) => o ? o[i] : o, data);
      return value !== undefined ? value : '';
    }

    return '';
  };

  const capitalize = (str: string): string => {
    str = str.toLowerCase();
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const invalidForm = (): boolean => {
    let invalid = false;
    Object.keys(validationErrors).forEach(element => {
      if (validationErrors[element]) {
        setFormInvalidMessage(`Please enter valid ${capitalize(element)}`);
        invalid = true;
        return;
      }
    });
    return invalid;
  };

  const evalExp = (exp: string) => {
    if (!exp) return false;
    try {
      const context = { doc, memberData: {}, userExt: {}, user: {}, program: {} };
      return new Function('return ' + exp.replace(/\b(doc|memberData|userExt|user|program)\b/g, 'context.$1')).call(context);
    } catch {
      return false;
    }
  };

  const prepareActivity = async (member: string) => {
    const currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm:ss.SSS');
    // Ensure user is loaded before getting _id
    await fetchUserIfNeeded();
    const userId = getUser('_id');
    const activity = Object.assign({}, template, {
      memberID: member,
      externalTxnId: 'mcpPointAdj-' + userId + '-' + currentDate,
    });

    let fieldsToAppend = uicfg?.['append-to-activity'];
    if (fieldsToAppend) {
      for (let element of fieldsToAppend) {
        let value = getValue(element.fetchKey, doc);
        if (value) {
          if (element.field === 'date') {
            value = moment(value).format('YYYY-MM-DDTHH:mm:ss.SSS');
          }
          _.set(activity, element.field, value);
        }
      }
    }

    if (!Object.keys(doc).includes('date')) {
      activity.date = activity.date || currentDate;
    }
    activity.value = parseFloat(activity.value || 0);
    return activity;
  };

  const confirmAddPoints = async () => {
    let selectedPurseId = doc['purse']?._id;
    let purse = data.find((x: any) => x._id === selectedPurseId);

    if (!purse) {
      errorAlert('Please select a valid purse');
      return;
    }

    let addOrAdjust = uicfg?.label && uicfg.label.includes('Adjust') ? 'Adjust' : 'Add';

    try {
      let params: any;
      let memberIdToUse: string;
      let index = currentFilter?.programIds?.indexOf(purse.program);

      if (index !== undefined && index !== -1) {
        if ((currentFilter?.memberIds?.[index]?.length || 0) > 1 &&
          currentFilter?.memberIds?.[index]?.includes(memberId)) {
          memberIdToUse = JSON.parse(JSON.stringify(memberId));
        } else {
          memberIdToUse = currentFilter?.memberIds?.[index]?.[0] || memberId;
        }
      } else {
        memberIdToUse = memberId;
      }

      params = await prepareActivity(memberIdToUse);
      let activity = await memberActivity(params);

      let hasAddPointsAction = activity && activity.log && activity.log.find((log: any) => {
        return (log.action === 'addPoints' || (uicfg?.allowNegativePoints && log.action === 'redeemPoints'));
      });

      if (activity && activity.data.status === "Processed" && hasAddPointsAction) {
        if (doc['pointsServiceNote'] && !disableSavingNote) {
          let noteParams = {
            note: doc['pointsServiceNote'],
            memberId: memberIdToUse
          };
          try {
            await addNote(noteParams);
          } catch (err) {
            // Ignore note errors
          }
        }
        successAlert(`${params.value} Points ${addOrAdjust}ed Successfully`);
        if (onClose) {
          onClose();
        }
      } else {
        // More detailed error message
        const errorDetails = !activity 
          ? 'No response from server' 
          : !activity.data 
            ? 'Invalid response structure' 
            : activity.data.status !== "Processed"
              ? `Activity status: ${activity.data.status}`
              : !hasAddPointsAction
                ? 'Add points action not found in response'
                : 'Unknown error';
        console.error('Add points failed:', errorDetails, activity);
        errorAlert(`Unable to ${addOrAdjust} points: ${errorDetails}. Please try again.`);
      }
    } catch (error: any) {
      const errorMsg = error.errorMessage || `Unable to ${addOrAdjust} Points`;
      setErrorMessage(errorMsg);
      errorAlert(errorMsg);
    }
  };

  const addPoints = () => {
    if (invalidForm()) {
      errorAlert(formInvalidMessage);
      return;
    }

    if (doc['value'] === '0' || doc['value'] === 0) {
      errorAlert('Adjustment points cannot be 0');
      return;
    }

    const confirmDialogOptions = uicfg && uicfg['confirm-dialog'];
    if (confirmDialogOptions && !confirmDialogOptions.hide) {
      let message: any = confirmDialogOptions.message;
      if (confirmDialogOptions.replaceMessage && typeof confirmDialogOptions.replaceMessage === 'object' && !(confirmDialogOptions.replaceMessage instanceof Array)) {
        for (let [key, value] of Object.entries(confirmDialogOptions.replaceMessage)) {
          let splitValues = (value + '').split('.');
          let v = doc;
          for (let i of splitValues) {
            v = v[i];
          }
          message = message.replace(key, v);
        }
      }

      setConfirmDialogConfig({
        header: confirmDialogOptions.header,
        data: message,
        viewType: confirmDialogOptions.viewType,
        enableBtn: true,
        config: confirmDialogOptions,
        class: 'cnfrm-area'
      });
      setConfirmDialogOpen(true);
    } else {
      confirmAddPoints();
    }
  };

  const isInvalidActivity = (): boolean => {
    let invalid = true;
    for (let element of formConfig) {
      if (element.required && !doc[element.field]) {
        return true;
      } else {
        invalid = false;
      }
      if (element.min && element.min > doc[element.field]) {
        return true;
      } else {
        invalid = false;
      }
    }
    return invalid;
  };

  const onInputChange = (event: React.ChangeEvent<HTMLInputElement>, element: any) => {
    if (element.maxDecDigits) {
      const reg = /^-?\d*(\.\d{0,2})?$/;
      let value = event.target.value;
      let newValue = value.slice(0, value.indexOf('.') === -1 ? value.length : value.indexOf('.') + (element.maxDecDigits + 1));
      if (!reg.test(value)) {
        setDoc((prev: any) => ({
          ...prev,
          [element.field]: newValue
        }));
        event.target.value = newValue;
      }
    }
  };

  const closeSideNav = () => {
    if (onClose) {
      onClose();
    }
  };

  const renderField = (element: any) => {
    const fieldValue = doc[element.field];
    const controlValue = controls[element.field] || '';
    const isRequired = element.required;

    switch (element['input-type']) {
      case 'dropdown':
        return (
          <Select
            key={element.field}
            id={`${element.field}-select`}
            label={`${element.label}${isRequired ? '*' : ''}`}
            value={fieldValue ? getValue(element.displayFields || element.displayKey, fieldValue) : ''}
            onChange={(value) => {
              const selectedOption = options[element.field]?.find((opt: any) =>
                getValue(element.displayFields || element.displayKey, opt) === value
              );
              setDoc((prev: any) => ({ ...prev, [element.field]: selectedOption || '' }));
            }}
            options={options[element.field]?.map((option: any) => ({
              value: getValue(element.displayFields || element.displayKey, option),
              label: getValue(element.displayFields || element.displayKey, option)
            })) || []}
            className="mt-2 mb-1"
          />
        );

      case 'autocomplete':
        return (
          <Box key={element.field}>
            <Autocomplete
              freeSolo={element.createIfNotExists}
              options={options[element.field] || []}
              value={fieldValue || null}
              inputValue={controlValue}
              onInputChange={(event, newInputValue) => {
                if (autocompleteRefs.current[element.field]) {
                  autocompleteRefs.current[element.field](newInputValue);
                }
              }}
              onChange={(event, newValue) => {
                onAutoCompleteSelect(element, newValue);
              }}
              getOptionLabel={(option: any) => {
                if (typeof option === 'string') return option;
                return getValue(element.displayFields || element.displayKey, option) || '';
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={`${element.label}${isRequired ? '*' : ''}`}
                  error={validationErrors[element.field]}
                  helperText={validationErrors[element.field] ? element.invalidErrorMessage || 'Invalid input' : ''}
                />
              )}
            />
          </Box>
        );

      case 'multicolumn-autocomplete':
        return (
          <Box key={element.field}>
            <Autocomplete
              freeSolo={element.createIfNotExists}
              options={options[element.field] || []}
              value={fieldValue || null}
              inputValue={controlValue}
              onInputChange={(event, newInputValue) => {
                if (autocompleteRefs.current[element.field]) {
                  autocompleteRefs.current[element.field](newInputValue);
                }
              }}
              onChange={(event, newValue) => {
                onAutoCompleteSelect(element, newValue);
              }}
              getOptionLabel={(option: any) => {
                if (typeof option === 'string') return option;
                return displayFn(element, true)(option) || '';
              }}
              renderOption={(props, option: any) => (
                <Box component="li" {...(props as any)} sx={{ display: 'flex', gap: '5px', flexDirection: 'row', justifyContent: 'space-between' }}>
                  {element.optionTableColumns?.map((column: string, colIdx: number) => (
                    <Box key={colIdx} sx={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={getValue(column, option)}>
                      {getValue(column, option) || '-'}
                    </Box>
                  ))}
                </Box>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={`${element.label}${isRequired ? '*' : ''}`}
                  InputProps={{
                    ...params.InputProps,
                    readOnly: evalExp(element.disableBasedOn)
                  }}
                  error={validationErrors[element.field]}
                  helperText={validationErrors[element.field] ? element.invalidErrorMessage || 'Invalid input' : ''}
                />
              )}
              ListboxComponent={Box}
              PaperComponent={({ children, ...other }) => (
                <Box {...other} component={Box}>
                  {element.optionTableColumnHeaders && (
                    <Box sx={{ position: 'sticky', top: 0, backgroundColor: 'white', zIndex: 99, padding: '10px 15px', display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
                      {element.optionTableColumnHeaders.map((header: string, idx: number) => (
                        <Box key={idx} sx={{ flex: '50%', textAlign: 'left', paddingTop: '20px', fontWeight: 'bold' }}>
                          {header}
                        </Box>
                      ))}
                    </Box>
                  )}
                  {children}
                </Box>
              )}
            />
          </Box>
        );

      case 'textarea':
        return (
          <TextField
            id={`${element.field}-textarea`}
            key={element.field}
            fullWidth
            margin="normal"
            label={`${element.label}${isRequired ? '*' : ''}`}
            value={fieldValue || ''}
            onChange={(e) => setDoc((prev: any) => ({ ...prev, [element.field]: e.target.value }))}
            multiline
            rows={4}
            inputProps={{ maxLength: element.maxlength }}
          />
        );

      case 'datetime':
        return (
          <DateTimePicker
            key={element.field}
            label={`${element.label}${isRequired ? '*' : ''}`}
            value={fieldValue ? (fieldValue instanceof Date ? fieldValue : new Date(fieldValue)) : null}
            onChange={(newValue) => {
              setDoc((prev: any) => ({ ...prev, [element.field]: newValue }));
            }}
          />
        );

      default:
        return (
          <TextField
            id={`${element.field}-textField`}
            key={element.field}
            fullWidth
            margin="normal"
            type={element['input-type'] || 'text'}
            label={`${element.label}${isRequired ? '*' : ''}`}
            value={fieldValue || ''}
            onChange={(e: any) => {
              setDoc((prev: any) => ({ ...prev, [element.field]: e.target.value }));
              onInputChange(e, element);
            }}
          />
        );
    }
  };

  if (!formConfig.length) {
    return null;
  }

  return (
    <Box>

      <Divider className="static" />

      <Box sx={{ p: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {formConfig.map((element: any) => renderField(element))}

        {errorMessage && (
          <Toast type="error" message={errorMessage}></Toast>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 2, mt: 2, mb: '17px' }}>
          <Button onClick={closeSideNav} variant="text">Cancel</Button>
          <Button
            onClick={addPoints}
            disabled={isInvalidActivity()}
            variant="filled"
            color="primary"
            type="submit"
          >
            Submit
          </Button>
        </Box>
      </Box>

      {confirmDialogOpen && confirmDialogConfig && (
        <DialogBox
          open={confirmDialogOpen}
          onClose={() => setConfirmDialogOpen(false)}
          viewType={confirmDialogConfig.viewType}
          header={confirmDialogConfig.header}
          data={{
            data: confirmDialogConfig.data,
            enableBtn: true
          }}
          config={confirmDialogConfig.config}
          class={confirmDialogConfig.class}
          handlers={{
            confirmAction: confirmAddPoints
          }}
          okBtn="Confirm"
          closeBtn="Cancel"
        />
      )}
    </Box>
  );
};

export default AddPoints;
