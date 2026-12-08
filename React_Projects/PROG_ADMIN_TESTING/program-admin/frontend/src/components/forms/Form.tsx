import { FormEvent, useEffect, useState } from 'react';
import InputField from './InputField';
import Button from '../common/Button';
import FormProps from '../../interfaces/FormProps';

export default function Form({ 
  config, 
  formData, 
  setFormData, 
  onSubmit, 
  errors,
  setErrors,
  isSubmitting = false 
}: FormProps) {
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [isFormValid, setIsFormValid] = useState(false);

  const handleChange = (fieldId: string, value: string) => {
    setFormData({ ...formData, [fieldId]: value });
    setTouchedFields({ ...touchedFields, [fieldId]: true });
  };

  const handleClickEvent = () => {
    setFormData({ ...formData, ['forgotPassword']: 'true' });
  };

  useEffect(() => {
    const validateForm = () => {
      const newErrors: Record<string, string> = {};
      let isValid = true;

      config.fields.forEach((field) => {
        if (field.validate && touchedFields[field.id]) {
          const error = field.validate(formData[field.id] || '', formData);
          if (error) {
            newErrors[field.id] = error;
            isValid = false;
          }
        }
        if(field.id === 'txtCaptchaCode' && formData[field.name??'captcha']){
          field.ImgUrl = formData[field.name??'captcha'];
          field.hideControl = false;
        }
      });

      setErrors(newErrors);

      // Check if all required fields are filled
      const requiredFieldsFilled = config.fields
        .filter(field => field.required)
        .every(field => formData[field.id] && formData[field.id].trim() !== '');

      setIsFormValid(isValid && requiredFieldsFilled);
    };

    validateForm();
  }, [formData, touchedFields, config.fields]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    // Mark all fields as touched
    const allTouched = config.fields.reduce((acc, field) => {
      acc[field.id] = true;
      return acc;
    }, {} as Record<string, boolean>);
    setTouchedFields(allTouched);

    if (isFormValid) {
      onSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 w-8/12">
      {config.fields.map((field) => (
        <InputField
          key={field.id}
          {...field}
          value={field.type !=='checkbox'? (formData[field.id] || '') : ''}
          onChange={(e) => handleChange(field.id, e.target.value)}
          onClick={() => handleClickEvent()}
          error={touchedFields[field.id] ? errors[field.id] : undefined}
        />
      ))}

      <Button
        type="submit"
        label={config.submitButton.label}
        loadingLabel={config.submitButton.loadingLabel}
        variant={config.submitButton.variant}
        isLoading={isSubmitting}
        disabled={!isFormValid || isSubmitting}
        fullWidth
      />
    </form>
  );
}
