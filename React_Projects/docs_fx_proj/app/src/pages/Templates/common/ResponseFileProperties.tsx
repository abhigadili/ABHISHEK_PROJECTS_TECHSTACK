import React, { useState, useEffect } from 'react';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import DynamicForm from '@/components/common/DynamicForm/DynamicForm';
import UpdatedDynamicForm from '@/components/common/DynamicForm/UpdatedDynamicForm';

interface ResponseFilePropertiesProps {
  data?: any;
  activeFieldDetails?: any;
  properties?: any;
  handlers?: any;
  enumData?: any;
  onFormStatusChange?: (formGroup: any) => void;
}

const ResponseFileProperties: React.FC<ResponseFilePropertiesProps> = ({
  data,
  activeFieldDetails,
  properties,
  handlers,
  enumData,
  onFormStatusChange
}) => {
  const [config, setConfig] = useState<any>(null);
  const uiConfigService = useUiConfig();

  useEffect(() => {
    const loadConfig = async () => {
      const configData = await uiConfigService.getFormViewConfig('templates');
      setConfig(configData || {});
    };
    
    loadConfig();
  }, [uiConfigService]);

  useEffect(() => {
    // Initialize data if it's not provided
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
          properties={properties}
          activeFieldDetails={activeFieldDetails}
          requiredData={enumData}
          config={config}
          title="responseFileProperties"
          onFormStatusChange={handleFormStatusChange}
        />
      )}
    </div>
  );
};

export default ResponseFileProperties;
