import { FormEvent } from "react";
import FormConfig from "./FormConfig";

interface FormProps {
  config: FormConfig;
  formData: Record<string, string>;
  setFormData: (data: Record<string, string>) => void;
  onSubmit: (e: FormEvent) => void;
  errors: Record<string, string>;
  setErrors: (errors: Record<string, string>) => void;
  isSubmitting?: boolean;
}

export default FormProps;
