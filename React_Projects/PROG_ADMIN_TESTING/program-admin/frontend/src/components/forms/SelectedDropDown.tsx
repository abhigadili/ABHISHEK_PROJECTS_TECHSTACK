import { ChangeEvent, useState } from 'react';
import FieldConfig from '../../interfaces/FieldConfig';

interface SelectedDropDownProps extends FieldConfig {
  value: string;
  options: { value: string; label: string }[];
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
  error?: string;
  placeholder?: string;
  className?: string;
  required?: boolean;
  hideControl?: boolean;
}

export default function SelectedDropDown({
  id,
  label,
  value,
  options,
  onChange,
  error,
  placeholder = 'Select an option',
  className = '',
  required = false,
  hideControl = false,
}: SelectedDropDownProps) {
  const [touched, setTouched] = useState(false);

  const handleBlur = () => {
    setTouched(true);
  };

  const selectClasses = `
    mt-1 block w-full rounded-md border px-3 py-2 shadow-sm focus:outline-none focus:ring-1
    ${touched && error
      ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
      : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
    }
    transition duration-150 ease-in-out ${className}
  `;

  return !hideControl && (
    <div>
      {label && <label htmlFor={id} className="block text-sm font-medium text-[#003B71]">
        {label} {required && <span className="text-red-500">*</span>}
      </label>}

      <div className="mt-1">
        <select
          id={id}
          name={id}
          value={value}
          onChange={onChange}
          onBlur={handleBlur}
          required={required}
          className={selectClasses}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {touched && error && <p className="text-sm text-red-500 mt-1">{error}</p>}
      </div>
    </div>
  );
}
