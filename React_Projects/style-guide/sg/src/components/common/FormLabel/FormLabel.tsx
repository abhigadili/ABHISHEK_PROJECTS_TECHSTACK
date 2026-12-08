import { Info } from 'lucide-react';
import React from "react";

import { cn } from "../../../utils/cn";
import { Tooltip } from '../Tooltip/Tooltip';

export interface FormLabelProps {
  htmlFor?: string;
  children: React.ReactNode;
  required?: boolean;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  color?: string; // e.g. 'on-surface', 'on-surface-variant', etc.
  helpText?: string;
}

const sizeMap = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-label-large',
};

const sizeStyleMap = {
  xs: { fontSize: '12px', fontWeight: 500 },
  sm: { fontSize: '14px', fontWeight: 500 },
  md: { fontSize: '16px', fontWeight: 500 },
  lg: { fontSize: '18px', fontWeight: 500 },
};

export const FormLabel: React.FC<FormLabelProps> = ({
  htmlFor,
  children,
  required = false,
  className = "",
  size = 'xs',
  color = 'on-surface-variant',
  helpText,
}) => {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        "block font-label mb-[1px] flex items-center gap-1",
        sizeMap[size],
        color === 'on-surface-variant'
          ? 'text-[--md-sys-color-on-surface-variant]'
          : 'text-[--md-sys-color-on-surface]',
        className
      )}
      style={sizeStyleMap[size]}
    >
      <span className="inline-flex items-center">
        {children}
        {helpText && (
          <Tooltip title={helpText}>
            <span className="inline-flex cursor-help">
              <Info className="ml-1 w-[13px] h-[13px] text-[--md-sys-color-on-surface-variant] opacity-80" />
            </span>
          </Tooltip>
        )}
        {required && (
          <span className="text-[--md-sys-color-error] ml-1">*</span>
        )}
      </span>
    </label>
  );
}; 