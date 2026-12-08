import React, { useState, useEffect, useRef } from 'react';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import DynamicForm from '@/components/common/DynamicForm/DynamicForm';
import { sharedConstants } from '@/constants';
import UpdatedDynamicForm from '@/components/common/DynamicForm/UpdatedDynamicForm';
import { PatchDynamicData } from '@/models/dynamic-form-fields';

interface ResponseHeaderPropertiesProps {
  properties?: any;
  activeFieldDetails?: any;
  isAddingNew?: boolean;
  isDeletingRec?: boolean;
  isCopyRec?: boolean;
  isDragRec?: boolean;
  data?: any;
  enumData?: any;
  handlers?: any;
  valueFields?: any;
  onFormStatusChange?: (formGroup: any) => void;
}

const ResponseHeaderProperties: React.FC<ResponseHeaderPropertiesProps> = ({
  properties,
  activeFieldDetails,
  data,
  enumData,
  handlers,
  isAddingNew,
  isDeletingRec,
  isCopyRec,
  isDragRec,
  valueFields,
  onFormStatusChange,
}) => {
  const [config, setConfig] = useState<any>(null);
  const [valueOptions, setValueOptions] = useState<string[]>([]);
  const options = ['String', 'Number'];
  const uiConfigService = useUiConfig();
  const formRef = useRef<any>(null);
  const [patchDataOnChange, setPatchDataOnChange] = useState<PatchDynamicData[] | undefined>(undefined);

  useEffect(() => {
    const loadConfig = async () => {
      const configData = await uiConfigService.getFormViewConfig('templates');
      setConfig(configData || {});
    };

    loadConfig();
    addHandler();
  }, [uiConfigService]);

  useEffect(() => {
    // Initialize data and enumData if they're not provided
    if (!data) {
      data = {};
    }

    if (!enumData) {
      enumData = {};
    }

    if (!enumData.MathFuncs) {
      enumData.MathFuncs = [];
    }

    if (!enumData.DataType) {
      enumData.DataType = [];
    }

    getValues();

    // Reset form state when adding new items
    if (isAddingNew || isCopyRec) {
      // If new item is being added, ensure form is reset with new data
      if (formRef.current) {
        formRef.current.reset(data);
      }
    }
  }, [data, enumData, properties, isAddingNew, isCopyRec]);

  const getValues = () => {
    const values = [
      'Error Code',
      'Error Message',
      'HTTP Status',
      'Constant',
      'Row Number',
    ];

    if (properties?.rcxProcess === 'Activity') {
      values.push('ActivityId');
    }

    setValueOptions(values);
    if (enumData) {
      enumData.valueOptions = values;
    }
  };

  const handleFormStatusChange = (formGroup: any) => {
    if (onFormStatusChange) {
      onFormStatusChange(formGroup);
    }

    // Subscribe to form changes to notify parent of modifications
    if (formGroup.valueChanges) {
      formGroup.valueChanges.subscribe(() => {
        if (handlers?.handleIsModifiedChange) {
          handlers.handleIsModifiedChange(true);
        }
      });
    }
  };

  const addHandler = () => {
    if (handlers) {
      handlers.handleFieldNameUpdate = handleFieldNameUpdate;
    }
  };

  const handleFieldNameUpdate = (formGroup: any) => {
    if (
      formGroup &&
      formGroup.value &&
      (!formGroup?.value?.['fieldName'] ||
        formGroup.value?.['fieldName'] === sharedConstants.defaultFieldName ||
        valueOptions.includes(data.fieldName)) &&
      data.value
    ) {
      formGroup.value['fieldName'] = data.value;
      setPatchDataOnChange([{ keyName: 'fieldName', updateValue: data.value }]);
    }
  };

  return (
    <div className="form">
      {config && (
        <UpdatedDynamicForm
          ref={formRef}
          data={data}
          handlers={handlers}
          properties={properties}
          activeFieldDetails={activeFieldDetails}
          requiredData={enumData}
          config={config}
          title="responseHeaderProperties"
          isAddingNew={isAddingNew}
          isDeleteRec={isDeletingRec}
          isCopyRec={isCopyRec}
          isDragRec={isDragRec}
          patchData={patchDataOnChange}
          propertyKeyName='responseFileLayout.headerFieldDefs'
          onFormStatusChange={handleFormStatusChange}
        />
      )}
    </div>
  );
};

export default ResponseHeaderProperties;
