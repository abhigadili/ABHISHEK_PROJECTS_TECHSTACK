import DynamicForm from '@/components/common/DynamicForm/DynamicForm';
import React, { useState, useEffect } from 'react';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { template } from 'lodash';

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
  setProperties
}) => {
  const [filteredPartners, setFilteredPartners] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [requiredData, setRequiredData] = useState<any>({});
  const [formGroup, setFormGroup] = useState<any>({});
  const [localProperties, setLocalProperties] = useState<any>({});
  
  const uiConfigService = useUiConfig();
  
  // Initialize component
  useEffect(() => {
    const init = async () => {
      // console.log("IntegrationProperties init", { partners, templates });
      // Set filtered partners
      setFilteredPartners(partners || []);
      
      // Get form configuration
      const configData = await uiConfigService.getFormViewConfig('integrations');
      setConfig(configData);
      
      // Process properties
      const processedProperties = { ...properties };
      
      if (processedProperties?.partner) {
        processedProperties.partner = processedProperties.partner?._id || processedProperties.partner;
      }
      
      if (processedProperties?.template) {
        processedProperties.template = processedProperties.template?._id || processedProperties.template;
      }
      
      setLocalProperties(processedProperties);
      
      // Add partner change handler
      if (handlers) {
        handlers.PartnerChange = onPartnerChange;
      }
    };
    
    init();
  }, []);
  
  // Update required data when partners or templates change
  useEffect(() => {
    // console.log("Partners or templates changed:", { partners, templates });
    setRequiredData((prev: any) => ({
      ...prev,
      Partners: partners,
      templates: templates
    }));
  }, [partners, templates]);
  
  // Update properties when they change from parent
  useEffect(() => {
    if (properties) {
      const processedProperties = { ...properties };
      
      if (processedProperties?.partner) {
        processedProperties.partner = processedProperties.partner?._id || processedProperties.partner;
      }
      
      if (processedProperties?.template) {
        processedProperties.template = processedProperties.template?._id || processedProperties.template;
      }
      
      setLocalProperties(processedProperties);
    }
  }, [properties]);
  
  /**
   * Filter partners based on search term
   */
  const filterPartners = (searchTerm: string) => {
    if (!partners) return [];
    return partners.filter((partner) =>
      partner.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };
  
  /**
   * Handle form group updates
   */
  const updateFormGroup = (newFormGroup: any) => {
    // console.log("Form group updated:", newFormGroup);
    
    // Store the form group properly
    setFormGroup(newFormGroup);
    
    // Check if we have form values
    if (newFormGroup && newFormGroup.value) {
      // console.log("Form values:", newFormGroup.value);
      
      // Set up change detection
      if (newFormGroup.controls) {
        // Try to subscribe to partner value changes directly
        if (newFormGroup.controls.partner && newFormGroup.controls.partner.valueChanges) {
          newFormGroup.controls.partner.valueChanges.subscribe((newPartner: string) => {
            // console.log("Partner changed to:", newPartner);
            if (newPartner && newPartner !== properties.partner) {
              onPartnerChange(newPartner);
            }
          });
        }
        
        // Try to access the partner form control for search filtering
        try {
          if (newFormGroup?.controls?.partnerFormControl?.valueChanges) {
            newFormGroup.controls.partnerFormControl.valueChanges.subscribe((searchTerm: string) => {
              // console.log("Partner search term changed:", searchTerm);
              setRequiredData((prev: any) => ({
                ...prev,
                Partners: filterPartners(searchTerm)
              }));
            });
            
            // Add partner form control to required data
            setRequiredData((prev: any) => ({
              ...prev,
              partnerFormControl: newFormGroup.controls.partnerFormControl
            }));
          }
        } catch (error) {
          // console.log("Partner form control not available:", error);
        }
      }
    }
    
    // Emit form status to parent
    if (formStatus) {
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
      const updatedProperties = {
        ...properties,
        partner: partnerId,
        inputProperties: {
          connection: null,
          inputType: null,
          fileName: '',
          path: '',
          filePattern: ''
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
          path: ''
        }
      };
      
      // Update the parent component's properties
      setProperties(updatedProperties);
      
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
      if (formGroup.value.partner || formGroup.value.template || 
          formGroup.value.name || formGroup.value.description) {
            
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
    <div className="form p-2">
       <div className="border-b border-gray-200 px-6 py-4">
        <div className="text-base font-semibold text-gray-900">
          Integration Properties
        </div>
      </div>
      {config && (
        <DynamicForm
          data={localProperties}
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