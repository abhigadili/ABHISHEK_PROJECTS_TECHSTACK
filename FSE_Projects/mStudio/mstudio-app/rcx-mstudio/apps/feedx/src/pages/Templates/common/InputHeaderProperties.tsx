import React, { useState, useEffect, useRef } from 'react';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import DynamicForm from '@/components/common/DynamicForm/DynamicForm';
import UpdatedDynamicForm from '@/components/common/DynamicForm/UpdatedDynamicForm';

interface InputHeaderPropertiesProps {
  properties?: any;
  activeFieldDetails?: any;
  isAddingNew?: boolean;
  isDeletingRec?: boolean;
  isCopyRec?: boolean;
  isDragRec?: boolean;
  data?: any;
  enumData?: any;
  handlers?: any;
  onFormStatusChange?: (formGroup: any) => void;
}

const InputHeaderProperties: React.FC<InputHeaderPropertiesProps> = ({
  properties,
  activeFieldDetails,
  data,
  enumData,
  handlers,
  isAddingNew,
  isDeletingRec,
  isCopyRec,
  isDragRec,
  onFormStatusChange,
}) => {
  const [config, setConfig] = useState<any>(null);
  const uiConfigService = useUiConfig();
  const formRef = useRef<any>(null);

  useEffect(() => {
    const loadConfig = async () => {
      const configData = await uiConfigService.getFormViewConfig('templates');
      setConfig(configData || {});
    };

    loadConfig();
  }, [uiConfigService]);

  useEffect(() => {
    // Initialize data and enumData if they're not provided
    if (!data) {
      data = {};
    }

    if (!enumData) {
      enumData = {};
    }

    if (!enumData.DataType) {
      enumData.DataType = [];
    }

    // Reset form state when adding new items
    if (isAddingNew || isCopyRec) {
      // If new item is being added, ensure form is reset with new data
      if (formRef.current) {
        formRef.current.reset(data);
      }
    }
  }, [data, enumData, isAddingNew, isCopyRec]);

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
          title="inputHeaderProperties"
          isAddingNew={isAddingNew}
          isDeleteRec={isDeletingRec}
          isCopyRec={isCopyRec}
          isDragRec={isDragRec}
          propertyKeyName='inputFileLayout.headerFieldDefs'
          onFormStatusChange={handleFormStatusChange}
        />
      )}
    </div>
  );
};

export default InputHeaderProperties;
