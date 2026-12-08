import { ChangeEvent, useState } from 'react';
import FieldConfig from '../../interfaces/FieldConfig';

interface InputFieldProps extends FieldConfig {
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onClick?: () => void;
  error?: string;
}

export default function InputField({
  id,
  label,
  type = 'text',
  required = false,
  minLength,
  maxLength,
  pattern,
  value,
  onChange,
  error,
  placeholder,
  className,
  ImgUrl,
  hideControl,
  onClick
}: InputFieldProps) {
  const [touched, setTouched] = useState(false);

  const handleBlur = () => {
    setTouched(true);
  };

  const inputClasses = `
    mt-1 block rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00]
    ${touched && error
      ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
      : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
    } ${type !== 'checkbox'?'w-full mt-1':'w-5'}
    shadow-sm 
    focus:outline-none focus:ring-1 
    transition duration-150 ease-in-out ${className}
  `;

  const controlWidthClass = `flex items-center ${(type !== 'checkbox' && id!=='txtCaptchaCode') ? 'w-full':'w-40'}`;

  return !hideControl && (
    <div>
      {id === 'txtCaptchaCode' && <img src={ImgUrl} alt="Captcha" className='border border-gray-300 rounded-md p-1'/>}

      {type !== 'checkbox' && <label htmlFor={id} className="block text-sm font-medium text-[#003B71]">
        {label} {required && <span className="text-red-500">*</span>}
      </label>}

      <div className="flex items-center mb-4 w-full">
        <label className={controlWidthClass}>
          <input
            type={type}
            id={id}
            name={id}
            value={value}
            onChange={onChange}
            onBlur={handleBlur}
            minLength={minLength}
            maxLength={maxLength}
            pattern={pattern}
            required={required}
            placeholder={placeholder}
            className={inputClasses}
          />
          {type === 'checkbox' && <span className="text-sm font-medium pl-2 text-[#003B71]">{label}</span>}

        </label>
        
          {(type === 'checkbox' && inputClasses.includes('forgot')) &&
            <div className='w-60'>
              <button type="button" onClick={onClick}
              className="text-sm font-medium pl-2 text-[#003B71] text-orange-500 float-right"
            >
              Forgot Password?
            </button></div>
          }
      </div>


      {/* <div className="h-5 mt-1">
        {touched && error && <p className="text-sm text-red-500">{error}</p>}
      </div> */}
    </div>
  );
}
