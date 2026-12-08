import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Dialog,
  Button,
  Box,
  Paper,
  TextField,
  Select,
  Checkbox,
  DatePicker,
  Typography,
  DateTimePicker
} from '@lm-org/rds';
import {
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow
} from '@mui/material';
import lodash from 'lodash';
import { useUiConfig } from '../../../hooks/useUiConfig';
import { useAlert } from '../../../hooks/useAlert';
import { useMember } from '../../../hooks/useMember';
import DynamicTable from '../dynamic-table';
import { useProgram } from '@/hooks';

interface DialogBoxProps {
  open: boolean;
  onClose: (result?: any) => void;
  viewType?: 'listView' | 'recordDetails' | 'bulletView' | 'alert' | 'form';
  configName?: string;
  rows?: any;
  handlers?: any;
  data?: any;
  header?: string;
  class?: string;
  closeBtnLabel?: string;
  okBtnLabel?: string;
  closeBtn?: string;
  okBtn?: string;
  enableOkBtn?: boolean;
  viewActivityDetails?: boolean;
  config?: any;
  create?: boolean;
  parentConfig?: string;
  ptMultiplierMap?: any;
  footerConfig?: any;
}

const DialogBox: React.FC<DialogBoxProps> = ({
  open,
  onClose,
  viewType = 'alert',
  configName,
  rows,
  handlers,
  data,
  header,
  class: className,
  closeBtnLabel,
  okBtnLabel,
  closeBtn = 'Close',
  okBtn = 'Ok',
  enableOkBtn,
  viewActivityDetails,
  config,
  create = false,
  parentConfig,
  ptMultiplierMap,
  footerConfig
}) => {
  const [configState, setConfigState] = useState<any>(null);
  const [rowsState, setRowsState] = useState<any[]>(rows || []);
  const [viewTypeState, setViewTypeState] = useState<string>(viewType);
  const [handlersState, setHandlersState] = useState<any>(handlers);
  const [recordType, setRecordType] = useState<string>('');
  const [formConfig, setFormConfig] = useState<any[]>([]);
  const [enrollForm, setEnrollForm] = useState<any>({});
  const [options, setOptions] = useState<Record<string, any[]>>({});
  const [doc, setDoc] = useState<any>({});
  const [memberId, setMemberId] = useState<string>('');
  const [newConfig, setNewConfig] = useState<any>(config);
  // Add new state for form validation
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const { getListViewConfig, getRecordConfig, getEnrollForm, getChildConfig } = useUiConfig();
  const { errorAlert, successAlert } = useAlert();
  const { populatePrograms } = useProgram();
  const { enrollMember, updateCRMProfile, getEnums: getEnumsFromMember } = useMember();
  const [showDisclaimerDialog, setShowDisclaimerDialog] = useState(false);

  const getValue = (path: string | string[], obj: any): any => {
    // Handle both single string and array of strings for displayFields support
    if (Array.isArray(path)) {
      // If path is an array, concatenate values from all paths
      return path.map((p: string) => {
        const value = p.split('.').reduce((o: any, i: string) => o ? o[i] : o, obj);
        return value !== undefined ? value : '';
      }).filter((v: any) => v).join(' ');
    }
    // Handle dot notation for nested paths
    if (typeof path === 'string' && path.includes('.')) {
      return path.split('.').reduce((o: any, i: string) => o ? o[i] : o, obj);
    }
    // Direct property access for simple paths
    return obj?.[path];
  }

  useEffect(() => {
    const initializeDialog = async () => {
      if (viewType === 'listView' && configName) {
        let listConfig: any = null;
        if (parentConfig) {
          listConfig = getChildConfig(parentConfig, configName).listview || { data: [] };
        } else {
          listConfig = await getListViewConfig(configName);
        }
        setConfigState(listConfig);
        setRowsState(rows || []);
        setHandlersState(handlers);
        if (listConfig) {
          setViewTypeState('dialogTable');
        }
      } else if (viewType === 'recordDetails' && configName) {
        let recordConfig: any = null;
        if (parentConfig) {
          recordConfig = getChildConfig(parentConfig, configName)["record-details"] || { data: [] };
        } else {
          recordConfig = await getRecordConfig(configName);
        }
        setConfigState(recordConfig);
        setRecordType(recordConfig?.name || 'Activity details');
        setRowsState(rows || []);
        setViewTypeState(viewType);
      } else if (viewType === 'bulletView') {
        setRecordType(configName || '');
        setRowsState(rows || {});
        setViewTypeState(viewType);
      } else if (viewType === 'alert') {
        setNewConfig(config);
      } else if (viewType === 'form') {
        setViewTypeState(viewType);
        const mefConfig = await getEnrollForm();
        let fieldsToUse: any[] = [];

        if (header === 'Member Details Edit') {
          fieldsToUse = mefConfig?.form?.filter((field: any) => field.edit) || [];
        } else {
          fieldsToUse = mefConfig?.form || [];
        }

        setFormConfig(fieldsToUse);
        setHandlersState(handlers);
        setMemberId(data?._id || '');

        // Initialize form with default values using the fields we just set
        const form: any = {};
        fieldsToUse.forEach((field) => {
          let defaultValue = field.defaultValue;
          if (defaultValue === 'current-date') {
            defaultValue = new Date();
          }
          form[field.field] = defaultValue || '';
        });

        setEnrollForm(form);
        await initialDefaults(fieldsToUse);
      }
    }

    initializeDialog();
  }, [open, viewType, configName, rows, data])

  const initialDefaults = async (fieldsToUse?: any[]) => {
    // Use passed fields or current formConfig state
    const fields = fieldsToUse || formConfig;

    for (const e of fields) {
      if (e.model === 'programs') {
        // Handle programs population
        try {
          const programs: any = await populatePrograms();
          setOptions((prev) => ({ ...prev, [e.field]: programs }));

          if (programs.length === 1) {
            const defaultOpt = programs[0] || {};
            setDoc((prev: any) => ({ ...prev, [e.field]: defaultOpt }));
            setEnrollForm((prev: any) => ({ ...prev, [e.field]: defaultOpt }));
          }
        }
        catch {
          setOptions((prev) => ({ ...prev, [e.field]: [] }));
        }
      }

      if (e.model === 'enums') {
        const query = { ...(e.queryOptions || {}), query: JSON.stringify(e.query) };
        await getEnums(e, query);
      }

      if (e['input-type'] === 'checkbox') {
        setDoc((prev: any) => ({ ...prev, [e.field]: false }));
      }
    }

    if (!create) {
      setDataForEdit(fields);
    }
  }

  const getEnums = async (element: any, query: any) => {
    try {
      const enumOptions = await getEnumsFromMember(query);
      setOptions((prev: any) => ({
        ...prev,
        [element.field]: enumOptions
      }));

      if (element.defaultValue !== undefined && element['input-type'] === 'dropdown') {
        const defaultOpt = enumOptions.find((x: any) => getValue(element.displayFields || element.displayKey, x) === element.defaultValue) || {};
        setDoc((prev: any) => ({ ...prev, [element.field]: defaultOpt }));
        setEnrollForm((prev: any) => ({ ...prev, [element.field]: defaultOpt }));
      }
    } catch (error) {
      console.error('Error fetching enums:', error);
    }
  }

  const setDataForEdit = (fieldsToUse?: any[]) => {
    const fields = fieldsToUse || formConfig;

    for (const e of fields) {
      const val = lodash.get(data, e.originalField || e.field);
      if (e['input-type'] !== 'dropdown') {
        setEnrollForm((prev: any) => ({ ...prev, [e.field]: val }));
      } else {
        const defaultOpt = options[e.field]?.find((x: any) => getValue(e.displayFields || e.displayKey, x) === val);
        setEnrollForm((prev: any) => ({ ...prev, [e.field]: defaultOpt }));
      }
    }
  }

  const handleFormChange = (field: string, value: any) => {
    // Handle number input conversion
    const fieldConfig = formConfig.find((f: any) => f.field === field);
    if (fieldConfig && fieldConfig['input-type'] === 'number') {
      if (value !== null && value !== '') {
        const numValue = Number(value);
        if (!isNaN(numValue) && value !== numValue) {
          value = numValue;
        }
      }
    }

    setEnrollForm((prev: any) => ({ ...prev, [field]: value }));

    // Validate field in real-time if it's been touched
    if (touchedFields[field]) {
      validateField(field, value);
    }
  }

  const handleFieldBlur = (field: string, fieldConfig: any) => {
    // Mark field as touched
    setTouchedFields((prev) => ({ ...prev, [field]: true }));

    // Validate field on blur
    const value = enrollForm[field];
    validateField(field, value, fieldConfig);
  }

  const handleFieldFocus = (field: string) => {
    // Mark field as touched when user focuses on it
    if (!touchedFields[field]) {
      setTouchedFields((prev) => ({ ...prev, [field]: true }));
    }
  }

  const validateField = (fieldName: string, value: any, fieldConfig?: any) => {
    // Find field config if not provided
    const field = fieldConfig || formConfig.find((f: any) => f.field === fieldName);

    if (!field) return;

    // Clear existing error first
    setFieldErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[fieldName];
      return newErrors;
    });

    // Validate if field is required
    if (field.required) {
      const isEmpty = !value ||
        (typeof value === 'string' && value.trim() === '') ||
        (field['input-type'] === 'dropdown' && !value) ||
        (field['input-type'] === 'date' && !value);

      if (isEmpty) {
        const errorMsg = field.errorMessage || `${field.label || fieldName} is required`;
        setFieldErrors((prev) => ({ ...prev, [fieldName]: errorMsg }));
      }
    }
  }

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    let isValid = true;

    formConfig.forEach((field: any) => {
      if (field.required) {
        const value = enrollForm[field.field];
        const isEmpty = !value ||
          (typeof value === 'string' && value.trim() === '') ||
          (field['input-type'] === 'dropdown' && !value) ||
          (field['input-type'] === 'date' && !value);

        if (isEmpty) {
          errors[field.field] = field.errorMessage || `${field.label || field.field} is required`;
          isValid = false;
        }
      }
    });

    setFieldErrors(errors);

    // Mark all fields as touched to show errors
    if (!isValid) {
      const allTouched: Record<string, boolean> = {};
      formConfig.forEach((field: any) => {
        allTouched[field.field] = true;
      });
      setTouchedFields(allTouched);
    }

    return isValid;
  }

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    const mefConfig = config;
    if (create) {
      const docData = enrollForm;
      const { template, templateParams } = mefConfig;
      const docEnrollForm = {doc: enrollForm};
      let payload = constructTemplatePayload(JSON.parse(JSON.stringify(template)), {}, docEnrollForm);

      if (docData['loyaltyID'] && template.loyaltyIds && template.loyaltyIds.length) {
        payload.loyaltyIds[0].loyaltyId = docData['loyaltyID'];
      }

      try {
        const response = await enrollMember(payload, templateParams);
        let successMessage = mefConfig.createSuccessMessage || 'Request Processed Successfully';
        if (response && response.loyaltyIds && response.loyaltyIds[0] && response.loyaltyIds[0].loyaltyId) {
          successMessage = `Member enrolled succesfully with loyaltyId ${response.loyaltyIds[0].loyaltyId}`;
        }
        successAlert(successMessage || 'Request Processed Successfully');
        onClose();
      } catch (err: any) {
        errorAlert(err.errorMessage || mefConfig.createErrorMessage || 'Unable to enroll member, please try again');
      }
    } else {
      const updatedObj: any = {};
      for (const e of formConfig) {
        if (enrollForm[e.field] !== data[e.field]) {
          const formControl = enrollForm[e.field];
          let fieldValue = e['input-type'] !== 'dropdown'
            ? formControl
            : getValue(e.displayFields || e.displayKey, formControl);
          fieldValue = Array.isArray(fieldValue) ? fieldValue[0] : fieldValue;
          let fieldName = e.originalField || e.field;
          lodash.set(updatedObj, fieldName, fieldValue);
          lodash.set(data, fieldName, fieldValue);
        }
      }

      try {
        await updateCRMProfile(updatedObj, memberId);
        successAlert(mefConfig.editSuccessMessage || 'Updated member details successfully');
        onClose();

        for (const e of formConfig) {
          if (handlersState && handlersState['getFieldValue']) {
            handlersState['getFieldValue'](data, e.field);
          }
        }
      } catch (err: any) {
        errorAlert(err.errorMessage || mefConfig.editErrorMessage || 'Unable to update member details, please try again');
      }
    }
  }

  const constructTemplatePayload = (template: any, obj: any, docEnrollForm: any) => {
    for (const key in template) {
      if (template.hasOwnProperty(key)) {
        if (lodash.get(obj, key)) {
          continue;
        }
        let value = template[key];
        if (isInterpolated(value)) {
          const fieldPath = value.slice(1, -1);

          // Only apply direct field check for doc.ext fields
          if (fieldPath.startsWith('doc.ext')) {
            const directField = fieldPath.replace(/^doc\./, '');
            if (docEnrollForm.doc && docEnrollForm.doc[directField]) {
              value = docEnrollForm.doc[directField];
            } else {
              value = lodash.get(docEnrollForm, value.slice(1, -1));
            }
          } else {
            // For other fields, use the original approach
            value = lodash.get(docEnrollForm, value.slice(1, -1));
          }
        }
        if (value != null && value !== '') {
          lodash.set(obj, key, value);
        }
      }
    }
    return obj;
  }

  const isInterpolated = (k: any) => {
    const s = typeof k === 'string' ? k : '';
    return s.startsWith('{') && s.endsWith('}');
  }

  const handleCancel = () => {
    onClose();
  }

  const handleOk = () => {
    if (handlers?.confirmAction) {
      handlers.confirmAction(data.confirmParam);
    }
  }

  const renderContent = () => {
    switch (viewTypeState) {
      case 'dialogTable':
        return (
          <>
            <div className="space-y-6">
              <DynamicTable
                rows={rows}
                handlers={handlers}
                config={configState}
                tableName={configState?.tableName}
                parentConfig={parentConfig}
                inpPtMulMap={ptMultiplierMap}
                footerConfig={footerConfig || configState?.['footer-config']}
              />

              <div className="flex justify-end gap-4">
                <Button variant="filled" onClick={() => handleCancel()}>
                  Close
                </Button>
              </div>
            </div>
          </>

        )

      case 'recordDetails':
        return (
          <div>
            <DialogContent>
              <TableContainer component={Paper}>
                <Table>
                  <TableBody>
                    {rowsState?.map((row: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>{row.name}</TableCell>
                        <TableCell
                          sx={{
                            color: row.hasNegativeCheck && (row.originalValue < 0 || row.value < 0)
                              ? 'red'
                              : 'inherit'
                          }}
                        >
                          {row.value}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </DialogContent>
            <DialogActions>
              {viewActivityDetails && (
                <Button variant="filled" color="primary">
                  View Granular Earn
                </Button>
              )}
              {enableOkBtn && (
                <Button onClick={handleOk} variant="filled" color="primary">
                  {okBtnLabel}
                </Button>
              )}
              <Button onClick={handleCancel} variant="filled" color={enableOkBtn ? 'secondary' : 'primary'}>
                {closeBtn}
              </Button>
            </DialogActions>
          </div>
        )

      case 'form':
        return (
          <Box>
            {/* <DialogTitle sx={{ backgroundColor: 'primary.main', color: 'white', fontWeight: 'bold' }}>
              {header}
            </DialogTitle> */}
            <DialogContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                {formConfig.map((field, index) => {
                  const isTextarea = field['input-type'] === 'textarea';
                  const fieldWidth = '31%';
                  const isTouched = touchedFields[field.field];
                  const currentValue = enrollForm[field.field];

                  // Check if field has error
                  const hasError = isTouched && fieldErrors[field.field];
                  const errorMessage = fieldErrors[field.field] || '';

                  return (
                    <Box key={index} sx={{ width: fieldWidth, mb: 1 }}>
                      {field['input-type'] !== 'checkbox' ? (
                        isTextarea ? (
                          <TextField
                            id={field.field}
                            label={field.label}
                            value={currentValue || ''}
                            onChange={(e) => {
                              handleFormChange(field.field, e.target.value);
                              // Validate on change if touched
                              if (isTouched) {
                                validateField(field.field, e.target.value, field);
                              }
                            }}
                            onBlur={() => handleFieldBlur(field.field, field)}
                            onFocus={() => handleFieldFocus(field.field)}
                            required={field.required}
                            error={(field.required && hasError)}
                            errorMessage={(field.required && hasError) ? errorMessage : ''}
                            multiline
                            rows={1}
                            fullWidth
                          />
                        ) : field['input-type'] === 'dropdown' ? (
                          <Select
                            id={field.field}
                            label={field.label}
                            value={getValue(field.displayFields || field.displayKey, currentValue) || ''}
                            onChange={(value) => {
                              const selected = options[field.field]?.find(
                                (opt: any) => getValue(field.displayFields || field.displayKey, opt) === value
                              );
                              handleFormChange(field.field, selected);
                              // Validate on change if touched
                              if (isTouched) {
                                validateField(field.field, selected, field);
                              }
                            }}
                            onBlur={() => handleFieldBlur(field.field, field)}
                            options={options[field.field]?.map((option: any) => ({
                              value: getValue(field.displayFields || field.displayKey, option),
                              label: getValue(field.displayFields || field.displayKey, option)
                            })) || []}
                            required={field.required}
                            error={(field.required && hasError) ? errorMessage : ''}
                            className='min-h-[35px]'
                          />
                        ) : field['input-type'] === 'date' ? (
                          <DatePicker
                            label={field.label}
                            value={currentValue ?
                              (currentValue instanceof Date ?
                                currentValue :
                                new Date(currentValue)
                              ) : null}
                            onChange={(newValue) => {
                              handleFormChange(field.field, newValue);
                              // Validate on change if touched
                              if (isTouched) {
                                validateField(field.field, newValue, field);
                              }
                            }}
                            required={field.required}
                            error={(field.required && hasError)}
                            errorMessage={hasError ? errorMessage : ''}
                            className="datepicker-input"
                          />
                        ) : field['input-type'] === 'datetime' ? (
                          <DateTimePicker
                            label={field.label}
                            value={currentValue ?
                              (currentValue instanceof Date ?
                                currentValue :
                                new Date(currentValue)
                              ) : null}
                            onChange={(newValue) => {
                              handleFormChange(field.field, newValue);
                              // Validate on change if touched
                              if (isTouched) {
                                validateField(field.field, newValue, field);
                              }
                            }}
                            required={field.required}
                            error={(field.required && hasError)}
                            errorMessage={hasError ? errorMessage : ''}
                            // showTime={true}
                            className="datetimepicker"
                          />
                        ) : (
                          <TextField
                            id={field.field}
                            label={field.label}
                            type={field['input-type']}
                            value={currentValue || ''}
                            onChange={(e) => {
                              handleFormChange(field.field, e.target.value);
                              // Validate on change if touched
                              if (isTouched) {
                                validateField(field.field, e.target.value, field);
                              }
                            }}
                            onBlur={() => handleFieldBlur(field.field, field)}
                            onFocus={() => handleFieldFocus(field.field)}
                            required={field.required}
                            error={(field.required && hasError)}
                            errorMessage={(field.required && hasError) ? errorMessage : ''}
                            fullWidth
                          />
                        )
                      ) : (
                        <Box sx={{ mt: '15px', display: 'flex', alignItems: 'center' }}>
                          <Checkbox
                            id={field.field}
                            label={field.label}
                            checked={currentValue || false}
                            onChange={(checked) => {
                              handleFormChange(field.field, checked);
                              // Validate on change if touched
                              if (isTouched) {
                                validateField(field.field, checked, field);
                              }
                            }}
                          />
                        </Box>
                      )}
                    </Box>
                  );
                })}
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCancel}>Cancel</Button>
              <Button onClick={handleSubmit} variant="filled" color="primary" type="submit">
                Submit
              </Button>
            </DialogActions>
          </Box>
        )

      case 'bulletView':
        return (
          <div>
            <div>
              {rows?.bullets && (
                <div className="mt-2 pl-3">
                  {rows.bullets.map((item: string, index: number) => (
                    <li key={index} style={{ marginBottom: '5px', listStyleType: 'disc' }}>
                      {item}
                    </li>
                  ))}
                </div>
              )}
              {rows?.footer && (
                <div className='mt-2'>
                  <Typography variant="body-large" className="host-text-font-medium">{rows.footer}</Typography>
                </div>
              )}
            </div>
            <div className="flex justify-between gap-4 mt-6">
              <Button variant="filled" onClick={() => setShowDisclaimerDialog(true)}>
                Disclaimer
              </Button>
              <Button variant="filled" onClick={() => handleCancel()}>
                Close
              </Button>
            </div>
          </div>
        )

      default:
        return (
          <Box>
            <div className="space-y-6">
              <div className={`flex flex-col gap-8 md:flex-row p-6 justify-center items-center`}>
                <textarea
                  id="textarea-input"
                  value={data?.data || ''}
                  readOnly
                  className={`${className || 'modal-textarea'} border-none hover:border-none focus:border-none active:border-none outline-none hover:outline-none focus:outline-none active:outline-none text-black resize-y min-h-[100px] max-h-[50vh] overflow-y-auto resize-none`}
                  style={{
                    height: 'auto',
                    minHeight: '50px',
                    maxHeight: '70vh',
                    width: '100%'
                  }}
                />
              </div>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                {data?.enableBtn && (
                  <Button variant="filled" onClick={() => handleOk()}>
                    {okBtn}
                  </Button>)}
                <Button variant="filled" onClick={() => handleCancel()}>
                  {closeBtn}
                </Button>
             </Box>
            </div>

          </Box>
        )
    }
  }

  const dialogContent = (
    <>
      <Dialog
        open={open} onClose={handleCancel}
        title={header || configState?.header}
        maxWidth="lg"
        className="mcp-max-width-dialog bg-white"
      >
        {renderContent()}
      </Dialog>

      {/* Disclaimer Dialog - Separate dialog component */}
      <Dialog
        open={showDisclaimerDialog}
        onClose={() => setShowDisclaimerDialog(false)}
        title="Disclaimer"
        maxWidth="md"
        className="mcp-max-width-dialog bg-white disclaimer-dialog"
      >
        <textarea
          value={rows?.disclaimer || 'No disclaimer available'}
          readOnly
          className="lg-text-area border-none hover:border-none focus:border-none active:border-none outline-none hover:outline-none focus:outline-none active:outline-none text-black resize-y w-full"
          style={{
            height: 'auto',
            minHeight: '200px',
            maxHeight: '60vh',
            width: '100%',
            overflowY: 'auto'
          }}
        />
        <div className="flex justify-end gap-4">
          <Button variant="filled" onClick={() => setShowDisclaimerDialog(false)}>
            Close
          </Button>
        </div>
      </Dialog>
    </>
  )

  // Render dialog in a portal to body to ensure it's above everything
  return typeof document !== 'undefined'
    ? createPortal(dialogContent, document.body)
    : dialogContent
}

export default DialogBox
