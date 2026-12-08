import React, { useState } from 'react';
import { ChevronDown, Code } from 'lucide-react';

interface AccordionProps {
  title: React.ReactNode;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  disabled?: boolean;
  className?: string;
  variant?: 'default' | 'code' | 'details';
}

export const Accordion: React.FC<AccordionProps> = ({
  title,
  children,
  defaultExpanded = false,
  disabled = false,
  className = '',
  variant = 'default',
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const handleToggle = () => {
    if (!disabled) {
      setExpanded(!expanded);
    }
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'code':
        return {
          container: 'border-[--md-sys-color-outline-variant]',
          button: expanded ? 'border-b border-[--md-sys-color-outline-variant]' : '',
          content: ''
        };
      case 'details':
        return {
          container: 'border-[--md-sys-color-outline]',
          button: '',
          content: ''
        };
      default:
        return {
          container: 'border-[--md-sys-color-outline]',
          button: '',
          content: ''
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div className={`w-full border rounded-lg overflow-hidden ${styles.container} ${className}`}>
      <button
        onClick={handleToggle}
        disabled={disabled}
        className={`w-full px-4 py-2 flex items-center justify-between transition-all duration-200 ${styles.button} bg-[--md-sys-color-surface-container] ${
          disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
        }`}
        aria-expanded={expanded}
        aria-label={expanded ? 'Collapse content' : 'Expand content'}
      >
        <div className="flex items-center gap-3 text-[--md-sys-color-on-surface]">
          {variant === 'code' && (
            <Code className="w-4 h-4 text-[--md-sys-color-primary]" />
          )}
          <div className="font-medium text-sm">
            {variant === 'code' ? (expanded ? 'Hide Code' : 'Show Code') : title}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ChevronDown
            className={`w-4 h-4 text-[--md-sys-color-on-surface-variant] transform transition-transform duration-200 ${
              expanded ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </div>
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          expanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
        }`}
        aria-hidden={!expanded}
      >
        <div className={`px-2 py-2 ${styles.content} text-[--md-sys-color-on-surface]`}>
          {children}
        </div>
      </div>
    </div>
  );
}; 