import React, { useState, useEffect } from 'react';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import DynamicForm from '@/components/common/DynamicForm/DynamicForm';
import UpdatedDynamicForm from '@/components/common/DynamicForm/UpdatedDynamicForm';

interface InputFilePropertiesProps {
  data?: any;
  isView?: boolean;
  activeFieldDetails?: any;
  handlers?: any;
  properties?: any;
  onFormStatusChange?: (formGroup: any) => void;
}

const InputFileProperties: React.FC<InputFilePropertiesProps> = ({
  data,
  isView = false,
  activeFieldDetails,
  handlers,
  properties,
  onFormStatusChange
}) => {
  const [config, setConfig] = useState<any>(null);
  const uiConfig = useUiConfig();

  useEffect(() => {
    const loadConfig = async () => {
      const configData = await uiConfig.getFormViewConfig('templates');
      setConfig(configData || {});
    };
    
    loadConfig();
  }, []);

  useEffect(() => {
    // Initialize data if needed
    if (!data) {
      data = {};
    }
  }, [data]);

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
          data={data}
          config={config}
          properties={properties}
          activeFieldDetails={activeFieldDetails}
          title="inputFileProperties"
          onFormStatusChange={handleFormStatusChange}
        />
      )}
    </div>
  );
};

export default InputFileProperties;
