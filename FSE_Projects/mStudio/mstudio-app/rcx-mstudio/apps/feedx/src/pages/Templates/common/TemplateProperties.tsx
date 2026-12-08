import React, { useState, useEffect, useRef } from 'react';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import UpdatedDynamicForm from '@/components/common/DynamicForm/UpdatedDynamicForm';
import { useCommonUtils } from '@/services/useCommonUtilService';
import { sharedConstants } from '@/constants';
import { useService } from '@/services/service';

interface TemplatePropertiesProps {
  properties?: any;
  partners?: any[];
  enumData?: any;
  handlers?: any;
  rcxSchemasData?: any;
  onFormStatusChange?: (formGroup: any) => void;
}

const TemplateProperties: React.FC<TemplatePropertiesProps> = ({
  properties,
  partners,
  enumData,
  handlers,
  rcxSchemasData,
  onFormStatusChange,
}) => {
  const [config, setConfig] = useState<any>(null);
  const uiConfigService = useUiConfig();
  const uiConfigServiceRef = useRef(false);
  const useFormGroupRef = useRef(null);
  const { isEqualObjects } = useCommonUtils();
  const service = useService();
  const defaultDateFormat = "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'"; // Define default date format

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
    if (enumData) {
      enumData.partners = partners || [];
    }
  }, [partners, enumData]);

  const handleFormStatusChange = (formGroupObj: any) => {
    if (!useFormGroupRef.current) {
      useFormGroupRef.current = formGroupObj;
    }

    if (onFormStatusChange) {
      onFormStatusChange(formGroupObj);
    }

    if (formGroupObj.controls?.partnerFormControl) {
      formGroupObj.controls.partnerFormControl.valueChanges.subscribe(
        (searchTerm: string) => {
          if (enumData) {
            enumData.partners = filterPartners(searchTerm);
          }
        }
      );

      if (enumData) {
        enumData.partnerFormControl = formGroupObj.controls.partnerFormControl;
      }
    }

    if (formGroupObj.valueChanges) {
      formGroupObj.valueChanges.subscribe(() => {
        if (handlers?.handleIsModifiedChange) {
          handlers.handleIsModifiedChange(true);
        }
      });
    }

    if (
      handlers?.handleIsModifiedChange &&
      !isEqualObjects(useFormGroupRef.current, formGroupObj)
    ) {
      handlers.handleIsModifiedChange(true);
    }
  };

  const filterPartners = (searchTerm: string) => {
    if (!partners) return [];

    return partners.filter(partner =>
      partner.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const updateBodyFields = (value: any, rcxFieldOptions: string[]) => {
    if (!value) {
      return;
    }

    const type: string = value.type;
    const format: string = value.format || '';

    value.dataType = type[0].toUpperCase() + type.substring(1).toLowerCase();

    if (format.includes('date')) {
      value.dataType = 'Date';
    }

    if (!enumData.DataType.map((x: any) => x.label).includes(value.dataType)) {
      value.dataType = 'String';
    }

    if (value.dataType === 'String') {
      value.minLength = value?.minLength || 1;
      value.maxLength = value?.maxLength || 100;
    }

    value.rcxField = value.label;

    value.fieldName =
      !value.fieldName ||
      value.fieldName === sharedConstants.defaultFieldName ||
      rcxFieldOptions.includes(value.fieldName)
        ? value.rcxField
        : value.fieldName;

    if (value.dataType === 'Number') {
      value.format = '0';
      value.minValue = '1';
      value.maxValue = '10';
    }

    if (value.dataType === 'Date') {
      value.format = defaultDateFormat;
      value.sysDate = false;
    }

    value.editable = false;
    value.autoFixable = false;
    value.uniqueKeyFlag = false;
    value.uuid = false;
    value.fromFile = true;

    return value;
  };

  const resetBodyFieldDefs = async () => {
    if (!properties) return;

    const ignoredRCXFields = await uiConfigService.importRCXIgnoreFields();
    const rcxProcess = enumData?.['RCXProcess']?.find(
      (e: any) => e.value === properties?.rcxProcess
    );

    const formattedSchema = service.getFormattedSchema(
      rcxSchemasData,
      rcxProcess,
      ignoredRCXFields
    );

    const rcxFieldOptions = formattedSchema.map((field: any) => field.label);
    const values = [
      'Error Code',
      'Error Message',
      'HTTP Status',
      'Constant',
      'Row Number',
    ];

    properties.responseFileLayout.bodyFieldDefs =
      properties.responseFileLayout.bodyFieldDefs.filter((e: any) =>
        values.includes(e.value)
      );

    properties.inputFileLayout.bodyFieldDefs = [];
    let sequenceCounter = 0;
    let uniqueKeyVal = new Date().getTime();
    formattedSchema.forEach((fs: any) => {
      if (fs.required) {
        sequenceCounter++;
        uniqueKeyVal += 1;
        const updatedBodyField = updateBodyFields(fs, rcxFieldOptions);
        updatedBodyField.sequence = sequenceCounter;
        updatedBodyField.uniqueId = uniqueKeyVal + '';
        updatedBodyField.uniqueRowIndex = uniqueKeyVal + '';
        properties.inputFileLayout.bodyFieldDefs.push(updatedBodyField);
      }
    });

    if (handlers && handlers.regenerateTree) {
      handlers.regenerateTree();
    }
  };

  return (
    <div className="form">
      {config && (
        <UpdatedDynamicForm
          requiredData={enumData}
          properties={properties}
          handlers={{
            isNodeClicked: handlers.isNodeClicked,
            handleIsNodeClick: handlers.handleIsNodeClick,
            resetBodyFieldDefs: resetBodyFieldDefs,
          }}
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
