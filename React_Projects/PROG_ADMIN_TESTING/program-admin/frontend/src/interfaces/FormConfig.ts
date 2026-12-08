import FieldConfig from "./FieldConfig";

  interface SubmitButtonProps{
    label: string;
    text?: string;
    loadingLabel: string;
    variant: 'primary'|'secondary'|undefined;
  }
  
  interface FormConfig {
    title?: string;
    fields: FieldConfig[];
    onSubmit?: (values: Record<string, any>) => void; // Function to handle form submission
    submitButtonText?: string;
    initialValues?: Record<string, any>; // Optional initial values for the form

    validate?: (formData: Record<string, string>) => Record<string, string>;  // Global form validation
    submitButton: SubmitButtonProps,
  }

  export default FormConfig;