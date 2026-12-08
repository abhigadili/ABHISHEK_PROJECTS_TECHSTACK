import React, { useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useClickOutside } from '../../hooks/useClickOutside';

interface SelectOption {
  id: string;
  label: string;
  icon?: React.ElementType;
  description?: string;
}

interface SelectProps {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  icon?: React.ElementType;
  className?: string;
  error?: string;
  disabled?: boolean;
}

export function Select({
  value,
  options,
  onChange,
  placeholder = 'Select an option',
  label,
  icon: Icon,
  className = '',
  error,
  disabled = false
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);

  useClickOutside(selectRef, () => setIsOpen(false));

  const selectedOption = options.find(option => option.id === value);

  return (
    <div className={className} ref={selectRef}>
      {label && (
        <label className="block text-sm font-medium text-on-surface mb-2">
          {label}
        </label>
      )}
      <div className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg border transition-colors ${
            disabled
              ? 'bg-surface-container-lowest cursor-not-allowed opacity-50'
              : 'bg-white hover:border-primary focus:border-primary focus:ring-2 focus:ring-primary/20'
          } ${error ? 'border-red-500' : 'border-outline-variant'}`}
        >
          <div className="flex items-center gap-3">
            {Icon && <Icon className="w-5 h-5 text-on-surface-variant" />}
            <span className={`block truncate ${value ? 'text-on-surface' : 'text-on-surface-variant'}`}>
              {selectedOption?.label || placeholder}
            </span>
          </div>
          <ChevronDown className={`w-5 h-5 text-on-surface-variant transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`} />
        </button>

        {isOpen && !disabled && (
          <div className="absolute z-10 w-full mt-1 bg-white rounded-lg border border-outline-variant shadow-elevation-2">
            <div className="max-h-60 overflow-auto">
              {options.map((option) => (
                <button
                  key={option.id}
                  onClick={() => {
                    onChange(option.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 hover:bg-surface-container-highest transition-colors ${
                    value === option.id ? 'bg-primary/5 text-primary' : 'text-on-surface'
                  }`}
                >
                  {option.icon && <option.icon className="w-5 h-5" />}
                  <div className="text-left">
                    <span className="block font-medium">{option.label}</span>
                    {option.description && (
                      <span className="text-sm text-on-surface-variant">
                        {option.description}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-500">{error}</p>
      )}
    </div>
  );
}