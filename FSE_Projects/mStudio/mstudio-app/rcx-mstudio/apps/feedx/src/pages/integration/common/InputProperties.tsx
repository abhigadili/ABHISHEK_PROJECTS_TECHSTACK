import React, { useState, useEffect } from 'react';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import DynamicForm from '@/components/common/DynamicForm/DynamicForm';
import { Divider } from '@lm-org/rds';

interface InputPropertiesProps {
  data: any;
  handlers: {
    getConnectionsByParnter: () => any[];
    handleIsModifiedChange: (modified: boolean) => void;
  };
  properties: any;
  formStatus: (formGroup: any) => void;
}

const InputProperties: React.FC<InputPropertiesProps> = ({
  data,
  handlers,
  properties,
  formStatus,
}) => {
  const [connections, setConnections] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [requiredData, setRequiredData] = useState<any>({});

  const uiConfigService = useUiConfig();

  // Initialize component - fixed useEffect that was missing function execution
  useEffect(() => {
    const initializeComponent = async () => {
      // console.log("InputProperties initializing...");

      // Fetch the UI config for integrations
      const configData = await uiConfigService.getFormViewConfig(
        'integrations'
      );
      setConfig(configData);

      // Get connections by partner
      const partnerConnections = handlers.getConnectionsByParnter();
      // console.log("Partner connections:", partnerConnections);
      setConnections(partnerConnections);

      // Set required data for DynamicForm
      setRequiredData({
        connections: partnerConnections,
      });
    };

    // Execute the initialization function
    initializeComponent();
  }, [handlers]);

  const handleConnectionTypeChange = () => {
    if (data) {
      data.connection = '';
      const updatedConnections = handlers.getConnectionsByParnter();
      setConnections(updatedConnections);
      setRequiredData((prev: any) => ({
        ...prev,
        connections: updatedConnections,
      }));
    }
  };

  // Update form group - relay to parent component
  const updateFormGroup = (formGroup: any) => {
    // console.log("Input properties form group updated:", formGroup);
    formStatus(formGroup);

    // Handle form value changes
    if (formGroup && formGroup.valueChanges) {
      formGroup.valueChanges.subscribe(() => {
        handlers.handleIsModifiedChange(true);
      });
    }
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="px-8 pt-6 pb-4">
        <div className="text-base font-semibold text-gray-900">
            <span className="text-lg font-semibold text-gray-800">
              Input Properties
            </span>
        </div>
        <Divider className="py-2" />
      </div>

      {/* Dynamic Form */}
      {config && (
        <DynamicForm
          data={data}
          handlers={handlers}
          config={config}
          requiredData={requiredData}
          title="intInputProperties"
          onFormStatusChange={updateFormGroup}
          onConnectionTypeChange={handleConnectionTypeChange}
        />
      )}
    </div>
  );
};

export default InputProperties;
