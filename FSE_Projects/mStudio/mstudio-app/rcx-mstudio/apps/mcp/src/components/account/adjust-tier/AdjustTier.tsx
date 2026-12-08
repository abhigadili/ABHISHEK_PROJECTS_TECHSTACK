import React, { useState, useEffect, useRef } from 'react';
import { 
  Box,
  Typography,
  Button,
  TextField,
  Divider,
  Select,
  DatePicker
} from '@lm-org/rds';
import { Close as CloseIcon } from '@mui/icons-material';
import _ from 'lodash';
import { useSidenav } from '../../../contexts/SidenavContext';
import { useAuth, useAlert, useMember, useMemberAccount,  useUiConfig, useAutoFocus } from '@/hooks';

interface AdjustTierProps {
  currentFilter?: any;
  memberId?: string;
}

const DefaultInputField: React.FC<{
  field: string;
  fieldValue: any;
  element: any;
  onValueChange: (value: string) => void;
}> = ({ field, fieldValue, element, onValueChange }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  useAutoFocus(inputRef as React.RefObject<HTMLElement>, element.autofocus || false);
  
  return (
    <TextField
      id={field+'-textfield'}
      inputRef={inputRef as React.RefObject<HTMLInputElement>}
      fullWidth
      type={element['input-type'] || 'text'}
      label={element.label}
      value={fieldValue || ''}
      onChange={(e) => onValueChange(e.target.value)}
      name={field}
    />
  );
};

const AdjustTier: React.FC<AdjustTierProps> = ({ currentFilter, memberId }) => {
  const [uicfg, setUicfg] = useState<any>(null);
  const [formConfig, setFormConfig] = useState<any[]>([]);
  const [doc, setDoc] = useState<any>({});
  const [memberData, setMemberData] = useState<any>(null);
  const [options, setOptions] = useState<Record<string, any[]>>({});
  const [formInvalidMessage, setFormInvalidMessage] = useState<any>(null);
  const [template, setTemplate] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [disableSavingNote, setDisableSavingNote] = useState<boolean>(false);
  
  const { errorAlert, successAlert } = useAlert();
  const { getTiers, getEnums, memberActivity, addNote } = useMember();
  const { getActiveMemberInfo, fetchLoyaltyInfo } = useMemberAccount();
  const { getActivityTemplate, getAdjustTierConfig } = useUiConfig();
  const { getUser } = useAuth();
  const { closeSidenav } = useSidenav();

  const closeSideNav = () => {
    closeSidenav();
  };

  const getValue = (path: string | string[], data: any) => {
    // Handle both single string and array of strings for displayFields support
    if (Array.isArray(path)) {
      // If path is an array, concatenate values from all paths
      return path.map((p: string) => {
        const value = p.split('.').reduce((o: any, i: string) => o ? o[i] : o, data);
        return value !== undefined ? value : '';
      }).filter((v: any) => v).join(' ');
    }
    // Original single path logic
    const value = path.split('.').reduce((o: any, i: string) => o ? o[i] : o, data);
    return value !== undefined ? value : (value || '');
  };

  const prepareActivity = (data: { loyaltyID?: string; member?: string }) => {
    const currentDate = new Date().toISOString().replace('Z', '');
    let temp: any = {};
    
    if (data.loyaltyID) {
      temp.loyaltyID = data.loyaltyID;
    } else {
      temp.memberID = data.member;
    }
    
    const activity = Object.assign({}, template, {
      ...temp,
      externalTxnId: 'mcpTierAdj-' + getUser('_id') + '-' + currentDate,
    });
    
    let fieldsToAppend = uicfg['append-to-activity'];
    for (let element of fieldsToAppend) {
      let value = getValue(element.fetchKey, doc);
      if (value) {
        if (element.field === 'lockDate') {
          value = value instanceof Date ? value.toISOString().replace('Z', '') : new Date(value).toISOString().replace('Z', '');
        }
        _.set(activity, element.field, value);
      }
    }
    activity.date = currentDate;
    return activity;
  };

  const getTiersFunc = async (element: any, query: any) => {
    try {
      const CurrentlevelName = memberData?.tiers?.[0]?.level?.name;
      const tierPolicies = await getTiers(query);
      const tierOptions: any[] = [];
      
      tierPolicies.forEach((tierPolicy: any) => {
        const program = tierPolicy.program;
        const filteredLevels = tierPolicy.levels.filter((level: any) => level.name !== CurrentlevelName);
        tierOptions.push(...filteredLevels.map((level: any) => ({ level, program })));
      });
      
      tierOptions.sort((a, b) => {
        return (a.level.name > b.level.name) ? 1 : ((b.level.name > a.level.name) ? -1 : 0);
      });
      
      setOptions(prev => ({
        ...prev,
        [element.field]: tierOptions
      }));
    } catch (error) {
      console.error('Error fetching tiers:', error);
      errorAlert('Failed to fetch tier options');
    }
  };

  const adjustTiers = async () => {
    if (!doc['level']) {
      errorAlert('Level cannot be Empty');
      return;
    }

    try {
      let index = currentFilter.programIds.indexOf(doc['level'].program);
      let member: string;
      if (currentFilter.memberIds[index].length > 1 && 
        currentFilter.memberIds[index].includes(memberId!)) {
        member = JSON.parse(JSON.stringify(memberId));
      } else {
        member = currentFilter.memberIds[index][0];
      }

      await fetchLoyaltyInfo(member);
      const memberInfo = getActiveMemberInfo();
      const loyaltyID = memberInfo && (memberInfo.loyaltyID || memberInfo.altID);
      const params = prepareActivity({ loyaltyID, member });
      
      const activity = await memberActivity(params);
      
      if (activity && activity.data?.status === "Processed") {
        if (doc['note'] && !disableSavingNote) {
          const noteParams = {
            note: doc['note'],
            memberId: member
          };
          
          try {
            await addNote(noteParams);
          } catch (err) {
            // Ignore note errors
          }
        }
        successAlert('Tier Adjusted Successfully');
      } else {
        errorAlert('Unable to Adjust Tier, please try again');
      }
    } catch (error: any) {
      const errorMsg = error.errorMessage || 'Unable to Adjust Tier';
      setErrorMessage(errorMsg);
      errorAlert(errorMsg);
    } finally {
      closeSidenav();
    }
  };

  const isInvalid = () => {
    let invalid = true;
    for (let element of formConfig) {
      if (element.required && !doc[element.field]) {
        return true;
      } else {
        invalid = false;
      }
    }
    return invalid;
  };

  useEffect(() => {
    const initialize = async () => {
      const activeMemberInfo = getActiveMemberInfo();
      setMemberData(activeMemberInfo);
      
      const activityTemplate = getActivityTemplate('tier-history', 'adjust-tier');
      const tierConfig = getAdjustTierConfig('tier-history');
      
      setTemplate(activityTemplate);
      setUicfg(tierConfig);
      const formConfigData = (tierConfig && tierConfig.form) || [];
      setFormConfig(formConfigData);
      setDisableSavingNote((tierConfig && tierConfig.disableSavingNote) || false);
      
      const initialDoc: any = {};
      const initialOptions: Record<string, any[]> = {};
      
      for (const element of formConfigData) {
        initialDoc[element.field] = '';
        
        if (element['input-type'] === 'dropdown') {
          if (element.model === 'tierpolicies') {
            element.query.program = { $in: currentFilter.programIds };
            const query = { ...(element.queryOptions || {}), query: JSON.stringify(element.query) };
            await getTiersFunc(element, query);
          }
          
          if (element.model === 'enums') {
            const query = { ...(element.queryOptions || {}), query: JSON.stringify(element.query) };
            const enumOptions = await getEnums(query);
            initialOptions[element.field] = enumOptions;
          }
          
          if (element.defaultValue) {
            const displayKey = element.displayFields || element.displayKey;
            const foundOption = initialOptions[element.field]?.find((o: any) => 
              getValue(displayKey, o) === element.defaultValue
            );
            if (foundOption) {
              initialDoc[element.field] = foundOption;
            }
          } else if (element.setFAD) {
            initialDoc[element.field] = initialOptions[element.field]?.[0];
          }
        }
      }
      
      setDoc(initialDoc);
      setOptions(initialOptions);
    };

    if (currentFilter && memberId) {
      initialize();
    }
  }, [currentFilter, memberId]);

  const renderField = (element: any) => {
    const fieldValue = doc[element.field];
    
    switch (element['input-type']) {
      case 'dropdown':
        const displayKey = element.displayKey || element.displayFields || element.displayField;
        return (
          <Select
            key={element.field}
            id={`${element.field}-select`}
            label={`${element.label}${element.required ? '*' : ''}`}
            value={fieldValue ? getValue(displayKey, fieldValue) : ''}
            onChange={(value) => {
              const selectedOption = options[element.field]?.find((opt: any) => 
                getValue(displayKey, opt) === value
              );
              if (selectedOption !== undefined) {
                setDoc((prev: any) => ({ ...prev, [element.field]: selectedOption }));
              }
            }}
            options={options[element.field]?.map((option: any) => ({
              value: getValue(displayKey, option),
              label: getValue(displayKey, option)
            })) || []}
            className="mt-2 mb-1"
          />
        );
      
      case 'textarea':
        return (
          <TextField
            id={element.field+'-textarea'}
            key={element.field}
            fullWidth
            label={element.label}
            value={fieldValue || ''}
            onChange={(e) => setDoc((prev: any) => ({ ...prev, [element.field]: e.target.value }))}
            multiline
            inputProps={{ maxLength: element.maxlength }}
            name={element.field}
          />
        );
      
      case 'date':
        return (
          <DatePicker
            key={element.field}
            label={element.label}
            value={fieldValue ? (fieldValue instanceof Date ? fieldValue : new Date(fieldValue)) : null}
            onChange={(newValue) => {
              setDoc((prev: any) => ({ ...prev, [element.field]: newValue }));
            }}
            className="datepicker"
          />
        );
      
      default:
        return (
          <DefaultInputField
            key={element.field}
            field={element.field}
            fieldValue={fieldValue}
            element={element}
            onValueChange={(value: string) => setDoc((prev: any) => ({ ...prev, [element.field]: value }))}
          />
        );
    }
  };

  return (
    <>
      {/* Header */}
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <span className="mdi mdi-swap-vertical-bold mdi-24px" style={{ marginRight: '5px' }}></span>
          <Typography variant="title-large" as="h6" className="m-0 host-large-title">
            Adjust Tier Level
          </Typography>
        </Box>
        <Button
          size="icon"
          iconVariant="filled"
          aria-label="Close"
          onClick={closeSideNav}
          sx={{ color: 'white' }}
          tabIndex={-1}
        >
          <CloseIcon className="w-5 h-5" />
        </Button>
      </Box>
      
      <Divider className="static" />
      
      {/* Form Content */}
      <Box sx={{ p: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {formConfig.map((element: any) => renderField(element))}
        
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 2 }}>
          <Button onClick={closeSideNav} variant="text" tabIndex={-1}>
            Cancel
          </Button>
          <Button
            onClick={adjustTiers}
            disabled={isInvalid()}
            type="submit"
            variant="filled"
            color="primary"
            tabIndex={-1}
          >
            Submit
          </Button>
        </Box>
      </Box>
    </>
  );
};

export default AdjustTier;
