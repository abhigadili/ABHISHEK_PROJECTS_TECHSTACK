import React, { useState, useEffect, useCallback, useRef } from 'react';
import DynamicForm from '../../../components/common/DynamicForm/DynamicForm';
import { useUiConfig } from '../../../services/ui-config/useUiConfig';
import { Divider } from '@lm-org/rds';

interface ResponsePropertiesProps {
  data: any;
  handlers: any;
  properties?: any;
  formStatus: (formGroup: any) => void; // Renamed to match parent component prop name
}

const ResponseProperties: React.FC<ResponsePropertiesProps> = ({
  data,
  handlers,
  properties,
  formStatus, // Renamed to match parent component prop name
}) => {
  const [connections, setConnections] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [requiredData, setRequiredData] = useState<any>({});
  const [isLoading, setIsLoading] = useState(true);

  // Create refs for tracking state
  const formGroupRef = useRef<any>(null);

  const uiConfigService = useUiConfig();

  // Initialize component
  useEffect(() => {
    const initComponent = async () => {
      try {
        setIsLoading(true);

        // Fetch config data
        const configData = await uiConfigService.getFormViewConfig(
          'integrations'
        );
        setConfig(configData);

        // Get connections by partner
        if (handlers && handlers.getConnectionsByParnter) {
          const partnerConnections = handlers.getConnectionsByParnter();
          setConnections(partnerConnections);

          // Set required data for the form
          setRequiredData({
            connections: partnerConnections,
          });
        }

        setIsLoading(false);
      } catch (error) {
        console.error('Error initializing response properties:', error);
        setIsLoading(false);
      }
    };

    initComponent();
  }, []);

  // Handle connection type change
  const onConnectionTypeChange = useCallback(() => {
    // Clear connection value
    if (data) {
      data.connection = '';
    }

    // Update connections list
    if (handlers && handlers.getConnectionsByParnter) {
      const partnerConnections = handlers.getConnectionsByParnter();
      setConnections(partnerConnections);

      // Update required data
      setRequiredData((prevData: any) => ({
        ...prevData,
        connections: partnerConnections,
      }));
    }
  }, [data, handlers]);

  // Simple form status update without trying to use subscribe
  const updateFormGroup = useCallback(
    (formGroup: any) => {
      // Store form group in ref for potential future use
      formGroupRef.current = formGroup;

      // Simply pass the form group to the parent component
      if (typeof formStatus === 'function') {
        formStatus(formGroup);
      } else {
        console.error('formStatus is not a function');
      }

      // Mark as modified if needed
      if (handlers && handlers.handleIsModifiedChange) {
        handlers.handleIsModifiedChange(true);
      }
    },
    [formStatus, handlers]
  );

  // Add the connection type change handler to handlers if needed
  useEffect(() => {
    if (handlers) {
      handlers.onConnectionTypeChange = onConnectionTypeChange;
    }
  }, [handlers, onConnectionTypeChange]);

  if (isLoading) {
    return (
      <div className="p-4 text-center text-gray-500">
        Loading response properties...
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="px-8 pt-6 pb-4">
        <div className="text-base font-semibold text-gray-900">
            <span className="text-lg font-semibold text-gray-800">
              Response Properties
            </span>
        </div>
        <Divider className="py-2" />
      </div>

      {/* Dynamic Form */}
      {config && (
        <DynamicForm
          data={data}
          handlers={{
            ...handlers,
            handleFormChange: () => {
              if (handlers && handlers.handleIsModifiedChange) {
                handlers.handleIsModifiedChange(true);
              }
            },
          }}
          config={config}
          requiredData={requiredData}
          title="intResponseProperties"
          onFormStatusChange={updateFormGroup}
          onIsModifiedChanged={isModified => {
            if (handlers && handlers.handleIsModifiedChange && isModified) {
              handlers.handleIsModifiedChange(isModified);
            }
          }}
        />
      )}
    </div>
  );
};

export default ResponseProperties;
