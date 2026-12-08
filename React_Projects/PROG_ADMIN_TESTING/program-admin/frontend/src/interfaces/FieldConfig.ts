interface FieldConfig {
    name?: string;
    id: string;
    label: string;
    type: string;
    className?: string;
    placeholder?: string;
    value?: string | number | boolean;
    options?: { label: string; value: string | number }[]; // for select or radio inputs
    required?: boolean;
    validation?: (value: any) => string | null; // Validation function that returns an error message or null
    validate?: (value: string, formData: Record<string, string>) => string | null;
    minLength?: number;
    maxLength?: number;
    pattern?: string;       // Optional pattern for validation (e.g., regex)
    patternMessage?: string; // Optional custom message to show if pattern doesn't match
    autocomplete?: string;
    hideControl?: boolean;
    ImgUrl?: string;
  }

  export default FieldConfig;