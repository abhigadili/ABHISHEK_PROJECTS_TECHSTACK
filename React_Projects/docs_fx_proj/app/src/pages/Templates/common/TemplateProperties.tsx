import React, { useState, useEffect, useRef } from 'react';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import DynamicForm from '@/components/common/DynamicForm/DynamicForm';
import UpdatedDynamicForm from '@/components/common/DynamicForm/UpdatedDynamicForm';
import { useCommonUtils } from '@/services/useCommonUtilService';

interface TemplatePropertiesProps {
  properties?: any;
  partners?: any[];
  enumData?: any;
  handlers?: any;
  onFormStatusChange?: (formGroup: any) => void;
}

const TemplateProperties: React.FC<TemplatePropertiesProps> = ({
  properties,
  partners,
  enumData,
  handlers,
  onFormStatusChange
}) => {
  const [config, setConfig] = useState<any>(null);
  const [formGroup, setFormGroup] = useState<any>(null);
  const options = ['String', 'Number'];
  const uiConfigService = useUiConfig();
  const uiConfigServiceRef = useRef(false);
  const useFormGroupRef = useRef(null);
  const { isEqualObjects } = useCommonUtils();

  useEffect(() => {
    const loadConfig = async () => {
      const configData = await uiConfigService.getFormViewConfig('templates');
      setConfig(configData || {});
    };
    if (!uiConfigServiceRef.current) {
      loadConfig();
      uiConfigServiceRef.current = true;
    }
  }, [uiConfigService]);

  useEffect(() => {
    // Initialize properties if it's not provided
    if (!properties) {
      properties = {};
    }

    // Handle partner property
    if (properties?.partner) {
      properties.partner = properties.partner?._id || properties.partner;
    }
  }, [properties]);

  useEffect(() => {
    // Set partners in enumData
    if (enumData) {
      enumData.partners = partners || [];
    }
  }, [partners, enumData]);

  const handleFormStatusChange = (formGroupObj: any) => {
    if (!useFormGroupRef.current) {
      useFormGroupRef.current = formGroupObj;
    }
    setFormGroup(formGroupObj);

    if (onFormStatusChange) {
      onFormStatusChange(formGroupObj);
    }

    // Set up partner form control
    if (formGroupObj.controls?.partnerFormControl) {
      formGroupObj.controls.partnerFormControl.valueChanges.subscribe((searchTerm: string) => {
        if (enumData) {
          enumData.partners = filterPartners(searchTerm);
        }
      });

      if (enumData) {
        enumData.partnerFormControl = formGroupObj.controls.partnerFormControl;
      }
    }

    // Subscribe to form changes to notify parent of modifications
    if (formGroupObj.valueChanges) {
      formGroupObj.valueChanges.subscribe(() => {
        if (handlers?.handleIsModifiedChange) {
          handlers.handleIsModifiedChange(true);
        }
      });
    }

    if (handlers?.handleIsModifiedChange && !isEqualObjects(useFormGroupRef.current, formGroupObj)) {
      handlers.handleIsModifiedChange(true);
    }
  };

  const filterPartners = (searchTerm: string) => {
    if (!partners) return [];

    return partners.filter((partner) =>
      partner.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const resetRCXFields = () => {
    const bodyFieldDefs = ((properties || {}).inputFileLayout || {}).bodyFieldDefs || [];

    bodyFieldDefs.forEach((def: any) => {
      def.rcxField = '';
    });
  };

  return (
    <div className="form">
      {/* {config && (
        <DynamicForm
          requiredData={enumData}
          properties={properties}
          data={properties}
          config={config}
          title="templateProperties"
          onFormStatusChange={handleFormStatusChange}
        />
      )} */}

      {config && (
        <UpdatedDynamicForm
          requiredData={enumData}
          properties={properties}
          data={properties}
          config={config}
          title="templateProperties"
          onFormStatusChange={handleFormStatusChange}
        />
      )}
    </div>
  );
};

export default TemplateProperties;
