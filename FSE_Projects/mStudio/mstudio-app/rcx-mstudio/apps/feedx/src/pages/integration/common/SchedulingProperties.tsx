import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from 'react';
import DynamicForm from '../../../components/common/DynamicForm/DynamicForm';
import { useUiConfig } from '../../../services/ui-config/useUiConfig';
import { useAuth } from '../../../services/auth/useAuth';
import { Divider } from '@lm-org/rds';

interface SchedulingPropertiesProps {
  data: any;
  handlers: any;
  properties: any;
  formStatus: (formGroup: any) => void;
  setProperties?: (properties: any) => void; // Added setProperties prop
}

const SchedulingProperties: React.FC<SchedulingPropertiesProps> = ({
  data,
  handlers,
  properties,
  formStatus,
  setProperties,
}) => {
  const [config, setConfig] = useState<any>(null);
  const [requiredData, setRequiredData] = useState<any>({
    MAX_CONTROL_RATE: 5, // Default value as fallback
  });
  const [isLoading, setIsLoading] = useState(true);
  const [maxControlRate, setMaxControlRate] = useState<number>(5);
  const [localFormGroup, setLocalFormGroup] = useState<any>(null);

  const uiConfigService = useUiConfig();
  const authService = useAuth();

  // Initialize component once
  useEffect(() => {
    const initComponent = async () => {
      try {
        // Load server info to get MAX_CONTROL_RATE
        const sinfo = await authService.getServerInfo();
        if (sinfo && sinfo['MAX_CONTROL_RATE']) {
          const rate = sinfo['MAX_CONTROL_RATE'];
          setMaxControlRate(rate);
          setRequiredData((prev: any) => ({
            ...prev,
            MAX_CONTROL_RATE: rate,
          }));
        }

        // Load frequency types
        if (handlers?.getEnumsByType) {
          const frequencyTypes = handlers.getEnumsByType('FrequencyType') || [];
          setRequiredData((prev: any) => ({
            ...prev,
            FrequencyType: frequencyTypes,
          }));
        }

        // Load config
        const configData = await uiConfigService.getFormViewConfig(
          'integrations'
        );
        setConfig(configData);
        setIsLoading(false);
      } catch (error) {
        console.error('Error initializing scheduling properties:', error);
        setIsLoading(false);
      }
    };

    initComponent();
  }, []);

  // Process data to ensure controlRate is set and all scheduling properties are preserved
  const processedData = useMemo(() => {
    if (!data) return {};

    let returnedData: any = {};
    if (data.repeating) {
      returnedData = {
        ...data,
        controlRate: data.controlRate || maxControlRate,
        repeating: data.repeating || false,
        effectiveDate: data.effectiveDate,
        frequencyType: data.frequencyType || null,
        frequency: data.frequency || null,
        dayFrequency: data.dayFrequency || null,
        hourFrequency: data.hourFrequency || null,
        minuteFrequency: data.minuteFrequency || null,
      };
    } else {
      returnedData = {
        controlRate: data.controlRate,
        repeating: data.repeating,
        effectiveDate: data.effectiveDate,
      };
    }
    return returnedData;
  }, []);

  // Handle form value changes directly from form group
  useEffect(() => {
    if (localFormGroup && localFormGroup.valueChanges && setProperties) {
      const subscription = localFormGroup.valueChanges.subscribe(
        (values: any) => {
          // console.log("Form values changed:", values);

          if (Object.keys(values).length > 0) {
            // Mark as modified
            if (handlers?.handleIsModifiedChange) {
              handlers.handleIsModifiedChange(true);
            }

            // Create updated properties with new form values
            const updatedProperties = {
              ...properties,
              ...values,
              schedulingProperties: {
                ...properties.schedulingProperties,
                ...values,
              },
            };

            console.log('Updating parent properties with:', updatedProperties);
            setProperties(updatedProperties);
          }
        }
      );

      return () => subscription.unsubscribe();
    }
  }, [localFormGroup, setProperties, properties, handlers]);

  // Custom form status handler to capture form group
  const handleFormStatusChange = useCallback(
    (formGroup: any) => {
      // console.log("Form status changed, got form group:", formGroup);

      // Store form group locally for valueChanges subscription
      setLocalFormGroup(formGroup);

      // Pass to parent component
      if (formStatus) {
        formStatus(formGroup);
      }

      // Set up immediate update for form values
      if (formGroup && formGroup.value && setProperties) {
        const currentValues = formGroup.value;
        // console.log("Initial form values:", currentValues);

        // Update parent properties with form values
        const updatedProperties = {
          ...properties,
          scheduling: {
            ...currentValues,
          },
        };
        setProperties(updatedProperties);
      }
    },
    [formStatus, setProperties, properties]
  );

  // Create a custom handler specifically for effectiveDate and other field changes
  const customFieldChangeHandler = (fieldName: string, value: any) => {
    // console.log(`Field ${fieldName} changed to:`, value);

    // Mark as modified
    if (handlers?.handleIsModifiedChange) {
      handlers.handleIsModifiedChange(true);
    }

    // Update parent properties directly
    if (setProperties) {
      const updatedProperties = {
        ...properties,
        [fieldName]: value,
        scheduling: {
          ...properties.scheduling,
          [fieldName]: value,
        },
      };

      setProperties(updatedProperties);
    }
  };

  // Enhanced handlers with direct field change handlers
  const enhancedHandlers = useMemo(() => {
    return {
      ...handlers,
      MAX_CONTROL_RATE: maxControlRate,
      effectiveDateChange: (value: any) =>
        customFieldChangeHandler('effectiveDate', value),
      frequencyTypeChange: (value: any) =>
        customFieldChangeHandler('frequencyType', value),
      frequencyChange: (value: any) =>
        customFieldChangeHandler('frequency', value),
      repeatIntervalChange: (value: any) =>
        customFieldChangeHandler('repeatInterval', value),
      controlRateChange: (value: any) =>
        customFieldChangeHandler('controlRate', value),
      dayFrequencyChange: (value: any) =>
        customFieldChangeHandler('dayFrequency', value),
      hourFrequencyChange: (value: any) =>
        customFieldChangeHandler('hourFrequency', value),
      minuteFrequencyChange: (value: any) =>
        customFieldChangeHandler('minuteFrequency', value),
    };
  }, [handlers, maxControlRate, properties, setProperties]);

  if (isLoading) {
    return (
      <div className="p-4 text-center text-gray-500">
        Loading scheduling properties...
      </div>
    );
  }

  if (!config) {
    return (
      <div className="p-4 text-center text-red-500">
        Error loading configuration.
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="px-8 pt-6 pb-4">
        <div className="text-base font-semibold text-gray-900">
            <span className="text-lg font-semibold text-gray-800">
              Scheduling Properties
            </span>
        </div>
        <Divider className="py-2" />
      </div>

      {/* Dynamic Form */}
      <DynamicForm
        data={processedData}
        handlers={enhancedHandlers}
        config={config}
        requiredData={requiredData}
        title="intSchedulingProperties"
        onFormStatusChange={handleFormStatusChange}
      />
    </div>
  );
};

// Use React.memo to prevent unnecessary re-renders
export default React.memo(SchedulingProperties);
