import DynamicForm from '@/components/common/DynamicForm/DynamicForm';
import React, { useState, useEffect } from 'react';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { template } from 'lodash';
import { Divider, Typography } from '@lm-org/rds';

interface IntegrationPropertiesProps {
  properties: any;
  handlers: any;
  partners: any[];
  templates: any[];
  isView?: boolean;
  formStatus: (formGroup: any) => void;
  setProperties: (properties: any) => void;
}

const IntegrationProperties: React.FC<IntegrationPropertiesProps> = ({
  properties,
  handlers,
  partners,
  templates,
  isView,
  formStatus,
  setProperties,
}) => {
  const [filteredPartners, setFilteredPartners] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [requiredData, setRequiredData] = useState<any>({});
  const [formGroup, setFormGroup] = useState<any>({});
  const [localProperties, setLocalProperties] = useState<any>({});
  const [data, setData] = useState<any>({});

  const uiConfigService = useUiConfig();

  // Initialize component
  useEffect(() => {
    const init = async () => {
      // console.log("IntegrationProperties init", { partners, templates });
      // Set filtered partners
      setFilteredPartners(partners || []);

      // Get form configuration
      const configData = await uiConfigService.getFormViewConfig(
        'integrations'
      );
      setConfig(configData);

      // Process properties
      const processedProperties = { ...properties };

      if (processedProperties?.partner) {
        processedProperties.partner =
          processedProperties.partner?._id || processedProperties.partner;
      }

      if (processedProperties?.template) {
        processedProperties.template =
          processedProperties.template?._id || processedProperties.template;
      }

      setLocalProperties(processedProperties);
      
      // Set initial data if we have properties
      if (Object.keys(processedProperties).length > 0) {
        setData(processedProperties);
      }

      // Add partner change handler
      if (handlers) {
        handlers.PartnerChange = onPartnerChange;
      }
    };

    init();
  }, []);

  // Update required data when partners or templates change
  useEffect(() => {
    setRequiredData((prev: any) => ({
      ...prev,
      Partners: partners,
      templates: templates,
    }));
  }, [partners, templates]);

  // Update properties when they change from parent
  useEffect(() => {
    if (properties && Object.keys(properties).length > 0) {
      const processedProperties = { ...properties };

      if (processedProperties?.partner) {
        processedProperties.partner =
          processedProperties.partner?._id || processedProperties.partner;
      }

      if (processedProperties?.template) {
        processedProperties.template =
          processedProperties.template?._id || processedProperties.template;
      }

      setData(processedProperties);
    }
  }, [properties]);

  // Special handling for view mode to ensure data is always set
  useEffect(() => {
    if (isView && properties && Object.keys(properties).length > 0 && (!data || Object.keys(data).length === 0)) {
      const processedProperties = { ...properties };

      if (processedProperties?.partner) {
        processedProperties.partner =
          processedProperties.partner?._id || processedProperties.partner;
      }

      if (processedProperties?.template) {
        processedProperties.template =
          processedProperties.template?._id || processedProperties.template;
      }

      setData(processedProperties);
    }
  }, [isView, properties, data]);

  /**
   * Filter partners based on search term
   */
  const filterPartners = (searchTerm: string) => {
    if (!partners) return [];
    return partners.filter(partner =>
      partner.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  /**
   * Handle form group updates
   */
  const updateFormGroup = (newFormGroup: any) => {
    setFormGroup(newFormGroup);

    // Update local properties directly from form values
    if (newFormGroup && newFormGroup.value) {
      const updatedProperties = {
        ...localProperties,
        ...newFormGroup.value,
      };

      setProperties(updatedProperties);
      formStatus(newFormGroup);
    }
  };
  /**
   * Handle explicit partner change
   */
  const onPartnerChange = (partnerId: any) => {
    // console.log("Partner change handler called with:", partnerId);
    if (properties) {
      // Update properties with new partner ID
      const updatedData = {
        ...properties,
        partner: partnerId,
        inputProperties: {
          connection: null,
          inputType: null,
          fileName: '',
          path: '',
          filePattern: '',
        },
        responseProperties: {
          connection: null,
          responseType: null,
          sendResponse: false,
          responseHeader: false,
          responseHeaderTemplate: '',
          responseFooter: false,
          responseFooterTemplate: '',
          fileName: '',
          path: '',
        },
      };
      setData(updatedData);
      // Update the parent component's properties
      setProperties(updatedData);

      // Update templates
      if (handlers && handlers.getTemplatesByParnter) {
        handlers.getTemplatesByParnter();
      }
    }

    // Mark as modified
    if (handlers && handlers.handleIsModifiedChange) {
      handlers.handleIsModifiedChange(true);
    }
  };

  // Debug when form values change
  useEffect(() => {
    if (formGroup && formGroup.value) {
      // console.log("Form values changed:", formGroup.value);

      // If we detect changes, update the parent properties
      if (
        formGroup.value.partner ||
        formGroup.value.template ||
        formGroup.value.name ||
        formGroup.value.description ||
        properties.name
      ) {
        // Preserve all existing properties but update with form values
        const updatedProperties = {
          ...properties,
          partner: formGroup.value.partner || properties.partner,
          name: formGroup.value.name || properties.name,
          description: formGroup.value.description || properties.description,
          template: formGroup.value.template || properties.template,
          // integrationProperties: {
          //   ...properties.integrationProperties,
          //   partner: formGroup.value.partner || properties?.integrationProperties?.partner,
          //   template: formGroup.value.template || properties?.integrationProperties?.template,
          //   name: formGroup.value.name || properties?.integrationProperties?.name,
          //   description: formGroup.value.description || properties?.integrationProperties?.description
          // }
        };

        setProperties(updatedProperties);
      }
    }
  }, [formGroup?.value]);

  return (
    <div className="w-full min-w-0 overflow-x-auto">
      {/* Header */}
      <div className="px-8 pt-6 pb-4">
        <div className="text-base font-semibold text-gray-900">
            <span className="text-lg font-semibold text-gray-800">
              Integration Properties
            </span>
        </div>
        <Divider className="py-2" />
      </div>

      {/* Dynamic Form */}
      {config && Object.keys(data).length > 0 && (
        <DynamicForm
          data={data}
          handlers={handlers}
          config={config}
          requiredData={requiredData}
          title="integrationProperties"
          onFormStatusChange={updateFormGroup}
        />
      )}
    </div>
  );
};

export default IntegrationProperties;
