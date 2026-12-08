import React, { useState, useEffect, FC, useCallback, memo } from 'react';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import DynamicForm from '@/components/common/DynamicForm/DynamicForm';
import { Divider } from '@lm-org/rds';

interface Dependency {
  name: string;
  type: string;
  integrations: string[];
  status?: string;
}

interface Integration {
  id: string;
  name: string;
}

interface HandlerFunctions {
  getEnumsByType?: (type: string) => { label: string; value: string }[];
  handleIsModifiedChange?: (modified: boolean) => void;
}

interface DependenciesPropertiesProps {
  data?: Dependency | Dependency[];
  handlers: HandlerFunctions;
  integrations?: Integration[];
  properties?: any;
  onFormChange?: (form: any) => void;
}

const DependenciesProperties: FC<DependenciesPropertiesProps> = memo(({
  data = [],
  handlers,
  integrations = [],
  properties,
  onFormChange,
}) => {
  const [config, setConfig] = useState<any>(null);
  const [typeOptions, setTypeOptions] = useState<any[]>([]);
  const [mappedIntegrations, setMappedIntegrations] = useState<Integration[]>([]);
  const [requiredData, setRequiredData] = useState<any>(null);
  const [currentDependency, setCurrentDependency] = useState<Dependency | null>(null);
  
  const uiConfigService = useUiConfig();

  useEffect(() => {
    let isMounted = true;
    
    const initializeComponent = async () => {
      try {
        // Get form configuration (only once)
        const configData =
          (await uiConfigService.getFormViewConfig('integrations')) || {};
        if (isMounted) setConfig(configData);
        
        // Get dependency types only if needed and not already loaded
        if (handlers.getEnumsByType && (!typeOptions || typeOptions.length === 0)) {
          const types = await handlers.getEnumsByType('DependencyType');
          if (isMounted) setTypeOptions(types);
        }
        
        // Only map integrations if not already done
        if (isMounted && (!mappedIntegrations || mappedIntegrations.length !== integrations.length)) {
          const mappedInts = integrations.map((i: any) => ({
            name: i.name,
            id: i._id,
          }));
          setMappedIntegrations(mappedInts);
        }
      } catch (error) {
        console.error('Error initializing dependencies properties:', error);
      }
    };

    initializeComponent();
    
    return () => {
      isMounted = false;
    };
  }, [handlers, integrations]);

  useEffect(() => {
    // When type options or integrations change, update the required data
    if (typeOptions.length > 0 && mappedIntegrations.length > 0) {
      // Debounce this operation to prevent too many updates
      const timer = setTimeout(() => {
        setRequiredData({
          type: typeOptions,
          integrations: mappedIntegrations
        });
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [typeOptions, mappedIntegrations]);



  const updateFormGroup = useCallback((formGroup: any) => {
    
    if (onFormChange) {
      onFormChange(formGroup);
    }
    
    if (handlers && typeof handlers.handleIsModifiedChange === 'function') {
      handlers.handleIsModifiedChange(true);
    }

  }, [onFormChange, handlers]);

  return (
    <div className="w-full">

      {/* Header */}
      <div className="px-8 pt-6 pb-4">
        <div className="text-base font-semibold text-gray-900">
            <span className="text-lg font-semibold text-gray-800">
              Dependencies
            </span>
        </div>
        <Divider className="py-2" />
      </div>

      {config && requiredData && (
              <DynamicForm
        data={data}
        handlers={handlers}
        config={config}
        requiredData={requiredData}
        title="dependencies"
        onFormStatusChange={updateFormGroup}
      />
      )}
    </div>
  );
});
export default DependenciesProperties;
