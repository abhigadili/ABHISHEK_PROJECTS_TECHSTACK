export interface FormField {
  field: string;
  label: string;
  type: string;
  required?: boolean;
  disabled?: boolean;
  disabledOnEdit?: boolean;
  disableCondField?: string;
  disableCondPar?: string;
  disableCondValue?: any;
  disableBasedOn?: string;
  dispCondField?: string | string[];
  dispCondPar?: string;
  dispCondValue?: any;
  dispNotCondField?: string;
  dispNotCondValue?: any;
  selectData?: string;
  selectValue?: string;
  selectLabel?: string;
  formControl?: string;
  minLength?: number;
  maxLength?: number;
  regExp?: string;
  email?: boolean;
  configCheck?: boolean;
  max?: string;
  isSecret?: boolean;
  hideInput?: boolean;
  hideLabel?: boolean;
  class?: string;
  labelicon?: boolean;
  iconName?: string;
  autofocus?: boolean;
  toolTip?: string;
  dynamicToolTip?: boolean;
  placeHolder?: string;
  selectAllOnClick?: boolean;
  regex?: string;
  changeHandler?: string;
  minDate?: boolean;
  value?: any[];
  icon?: string;
  toggle?: string;
  showBasedOn?: string[];
  clickHandler?: string;
  showOnView?: boolean;
  showButton?: boolean;
  displayCondField?: string;
  displayCondValue?: string[];
  selectionChange?: string;
  handleSelectionChange?: boolean;
  context?: string;
  pipe?: string;
  showLabel?: boolean;
  onFileSelected?: string;
}

export interface DataField {
  fields: FormField[];
}

export interface PatchDynamicData{
  keyName: string;
  updateValue: any;
}

export interface DynamicFormProps {
  ref?: any;
  title: string;
  config?: any;
  data?: any;
  requiredData?: any;
  properties?: any;
  handlers?: any;
  activeFieldDetails?: any;
  isAddingNew?: boolean;
  isDeleteRec?: boolean;
  isCopyRec?: boolean;
  isDragRec?: boolean;
  isTransformModified?: boolean;
  patchData?: PatchDynamicData[];
  propertyKeyName?: string;
  onFormStatusChange?: (formGroup: any) => void;
  onIsModifiedChanged?: (isModified: boolean) => void;
  onConnectionTypeChange?: () => void;
}
