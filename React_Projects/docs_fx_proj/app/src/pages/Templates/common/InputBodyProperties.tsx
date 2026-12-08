import React, { useState, useEffect, useRef } from 'react';
import { useDialog } from '@/components/common/useDialog';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useService } from '@/services/service';
import { sharedConstants } from '@/constants';
import DynamicForm from '@/components/common/DynamicForm/DynamicForm';
import TreeViewModal from '@/components/common/TreeViewModal/TreeViewModal';
import RcxFieldSelection from './RcxFieldSelection';
import { useMatDialog } from '@/components/common/MatDialog/MatDialogService';
import UpdatedDynamicForm from '@/components/common/DynamicForm/UpdatedDynamicForm';

interface InputBodyPropertiesProps {
  data?: any;
  properties?: any;
  enumData?: any;
  activeFieldDetails?: any;
  isAddingNew?: boolean;
  isDeletingRec?: boolean;
  isCopyRec?: boolean;
  isDragRec?: boolean;
  handlers?: any;
  isView?: boolean;
  rcxSchemas?: any;
  onFormStatusChange?: (formGroup: any) => void;
}

const InputBodyProperties: React.FC<InputBodyPropertiesProps> = ({
  data,
  properties,
  enumData,
  activeFieldDetails,
  isAddingNew,
  isDeletingRec,
  isCopyRec,
  isDragRec,
  handlers,
  isView = false,
  rcxSchemas = {},
  onFormStatusChange
}) => {
  const [config, setConfig] = useState<any>(null);
  const [formattedSchema, setFormattedSchema] = useState<any[]>([]);
  const [fields, setFields] = useState<any[]>([]);
  const [rcxFieldOptions, setRcxFieldOptions] = useState<string[]>([]);
  const [operators] = useState(['+', '-', '*', '/', '%']);

  const dialog = useMatDialog();
  const uiConfig = useUiConfig();
  const service = useService();
  const formRef = useRef<any>(null);

  useEffect(() => {
    const initializeComponent = async () => {
      const configData = await uiConfig.getFormViewConfig('templates');
      setConfig(configData || {});

      const ignoredRCXFields = await uiConfig.importRCXIgnoreFields();
      const rcxProcess = enumData?.['RCXProcess']?.find((e: any) => e.value === properties?.rcxProcess);

      const schema = service.getFormattedSchema(
        rcxSchemas,
        rcxProcess,
        ignoredRCXFields
      );

      setFormattedSchema(schema);
      setRcxFieldOptions(schema.map((field: any) => field.label));

      // Preserve the original transformExpr with line breaks
      // Create a display version without line breaks for the UI
      if (data.transformExpr?.length) {
        data.transformExprField = data.transformExpr.replaceAll('\n', '');
      }
    };

    initializeComponent();
  }, []);

  useEffect(() => {
    // Update local data when props change
    if (data) {
      if (data.transformExpr?.length) {
        data.transformExprField = data.transformExpr.replaceAll('\n', '');
      }
    }

    // Generate fields for dropdown options
    generateFields();

    // Reset form state when adding new items
    if (isAddingNew || isCopyRec) {
      // If new item is being added, ensure form is reset with new data
      if (formRef.current) {
        formRef.current.reset(data);
      }
    }
  }, [data, properties, enumData, isAddingNew, isCopyRec]);

  const generateFields = () => {
    const newFields: string[] = [];

    const typeCondition = data?.transform === 'ArithmeticTransform' ? 'Number' :
      data?.transform === 'JoinTransform' ? 'String' : null;

    if (typeCondition && properties?.inputFileLayout?.bodyFieldDefs) {
      const filteredFields = properties.inputFileLayout.bodyFieldDefs
        .filter((field: any, index: number) => index < data.sequence && field.dataType === typeCondition)
        .map((field: any) => field.fieldName);

      setFields(filteredFields);

      if (enumData) {
        enumData.FieldJoinTransform = filteredFields;
      }
    }
  };

  const openRCXFieldDialog = (rowData: any) => {
    dialog.open({
      component: RcxFieldSelection,
      data: {
        rowData,
        formattedSchema,
        properties,
        enumData,
        handlers: {
          updateForm
        }
      }
    });
  };

  const openTreeViewModal = (rowData: any) => {
    dialog.open({
      component: TreeViewModal,
      data: {
        rowData,
        formattedSchema,
        properties,
        enumData,
        handlers: {
          addTransform
        },
        fields,
        cancelButton: 'No'
      }
    });
  };

  const addTransform = (transformData: any) => {
    if (data.transform === 'MappingTransform') {
      data.transformExpr = transformData;
      data.transformExprField = transformData;
    } else {
      let transformedField: any = '';
      // Create a copy of the data array without the 'Add' node
      const processData = [...transformData].filter((node: any) => node.item !== 'Add');

      processData.forEach((field: any) => {
        if (field.inputType === 'customText' || (data.transform === 'ArithmeticTransform' && operators.includes(field.item))) {
          transformedField += field.item + '\n';
        } else if (field.inputType === 'dropDown') {
          transformedField += '${' + field.item + '}';
        }
      });

      // Store the original transformExpr with line breaks
      data.transformExpr = transformedField;

      // Create a display version without line breaks for the UI
      data.transformExprField = transformedField.replaceAll('\n', '');
    }

    // Create a deep copy of the data
    const updatedData = JSON.parse(JSON.stringify(data));

    // Update the data in the parent component's properties
    if (properties?.inputFileLayout?.bodyFieldDefs) {
      // Find the field by sequence number
      const fieldIndex = properties.inputFileLayout.bodyFieldDefs.findIndex(
        (field: any) => field.sequence === data.sequence
      );

      if (fieldIndex !== -1) {
        // Update the specific field in the parent's properties
        properties.inputFileLayout.bodyFieldDefs[fieldIndex] = updatedData;

        // Force change detection by creating a new array
        properties.inputFileLayout.bodyFieldDefs = [...properties.inputFileLayout.bodyFieldDefs];
      }
    }

    // Update local data
    Object.assign(data, updatedData);

    // Notify parent components through handlers
    if (handlers?.handleIsModifiedChange) {
      handlers.handleIsModifiedChange(true);
    }
  };

  const buttonName = () => {
    if (data?.transformExpr?.length) {
      return 'Edit';
    } else {
      return 'Add';
    }
  };

  const updateForm = (value: any) => {
    if (!value) {
      return;
    }

    if (value.required) {
      data.required = true;
    }

    const type: string = value.type;
    const format: string = value.format || "";

    data.dataType = type[0].toUpperCase() + type.substring(1).toLowerCase();

    if (format.includes('date')) {
      data.dataType = 'Date';
    }

    if (enumData?.DataType && !enumData.DataType.map((x: any) => x.label).includes(data.dataType)) {
      data.dataType = 'String';
    }

    if (data.dataType === 'String') {
      data.minLength = value?.minLength || 1;
      data.maxLength = value?.maxLength || 100;
    }

    data.fieldName =
      !data.fieldName ||
        data.fieldName === sharedConstants.defaultFieldName ||
        rcxFieldOptions.includes(data.fieldName)
        ? data.rcxField
        : data.fieldName;

    if (handlers?.resetFormat) {
      handlers.resetFormat();
    }

    if (handlers?.resetFixedLenth) {
      handlers.resetFixedLenth();
    }

    if (handlers?.resetTransform) {
      handlers.resetTransform();
    }
  };

  const checkIntegrity = (formValues: any) => {
    let { rcxField } = formValues || {};

    if (!rcxField) return;

    rcxField = rcxField.split('.')[0];
    const currValue = formValues.rcxFieldArrLen;
    let prevValue = '';

    const bodyFields = properties.inputFileLayout.bodyFieldDefs;
    const rcxFieldArrLenValues = new Set();

    bodyFields.forEach((bodyField: any) => {
      if (currValue != bodyField.rcxFieldArrLen && bodyField.rcxField?.startsWith(rcxField)) {
        prevValue = bodyField.rcxFieldArrLen;
      }

      if (bodyField.rcxFieldArrLen && bodyField.rcxField?.startsWith(rcxField)) {
        rcxFieldArrLenValues.add(bodyField.rcxFieldArrLen.toString());
      }
    });

    if (rcxFieldArrLenValues.size > 1) {
      dialog.open({
        data: {
          schema: 'Template',
          content: `You are modifying the ${rcxField} Fixed Array Length, Do you want to make all the ${rcxField} Fixed Array length to ${currValue}?`,
          confirmButton: 'Proceed',
          cancelButton: 'Cancel',
          onConfirm: () => {
            bodyFields.forEach((bodyField: any) => {
              if (bodyField.rcxField.startsWith(rcxField)) {
                bodyField.rcxFieldArrLen = currValue;
              }
            });
          },
          onClose: () => {
            // Reset to previous value
            if (data) {
              data.rcxFieldArrLen = prevValue;
            }
          }
        }
      });
    }
  };

  // Add handlers to the parent handlers object
  useEffect(() => {
    if (handlers) {
      handlers.openRCXFieldDialog = openRCXFieldDialog;
      handlers.openTreeViewModal = openTreeViewModal;
      handlers.checkIntegrity = checkIntegrity;
      handlers.buttonName = buttonName;
    }
  }, [handlers, formattedSchema, fields]);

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
          ref={formRef}
          data={data}
          handlers={handlers}
          properties={properties}
          activeFieldDetails={activeFieldDetails}
          requiredData={enumData}
          config={config}
          title="inputBodyProperties"
          isAddingNew={isAddingNew}
          isDeleteRec={isDeletingRec}
          isCopyRec={isCopyRec}
          isDragRec={isDragRec}
          onFormStatusChange={handleFormStatusChange}
        />
      )}
    </div>
  );
};

export default InputBodyProperties;