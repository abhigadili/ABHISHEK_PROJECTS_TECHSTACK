import {
  InputAdornment,
  TextField as MuiTextField,
  type TextFieldProps as MuiTextFieldProps,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { X } from "lucide-react";
import React from "react";

import { FormLabel } from "../FormLabel";
import { Typography } from "../Typography";

export interface TextFieldProps
  extends Omit<MuiTextFieldProps, "variant" | "label" | "prefix" | "suffix"> {
  id: string;
  label: string;
  type?: "text" | "email" | "password" | "number" | "tel" | "url";
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: boolean;
  errorMessage?: string;
  helperText?: string;
  disabled?: boolean;
  required?: boolean;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  multiline?: boolean;
  rows?: number;
  className?: string;
  onClear?: () => void;
}

const StyledTextField = styled(MuiTextField)(() => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "4px",
    "& .MuiInputBase-input": {
      padding: "8px 12px",
      fontSize: "0.875rem",
      lineHeight: "1.25",
    },
    "& .MuiInputBase-inputAdornedStart": {
      paddingLeft: 0,
    },
    backgroundColor: "var(--md-sys-color-surface-container-lowest)",
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--md-sys-color-outline)",
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--md-sys-color-primary)",
      borderWidth: 2,
    },
    "&.Mui-error .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--md-sys-color-error)",
    },
    "&.Mui-disabled": {
      backgroundColor: "var(--md-sys-color-surface-container-high)",
      color: "var(--md-sys-color-on-surface-variant)",
      // Remove hover effects for disabled state
      "&:hover .MuiOutlinedInput-notchedOutline": {
        borderColor: "var(--md-sys-color-outline-variant)",
      },
    },
  },
  "& .MuiInputLabel-root": {
    display: "none",
  },
  "& .MuiFormHelperText-root": {
    "&.Mui-error": {
      color: "var(--md-sys-color-error)",
      marginLeft: "0px",
    },
  },
}));

export const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
  (
    {
      id,
      label,
      type = "text",
      placeholder,
      value,
      onChange,
      error,
      errorMessage,
      helperText,
      disabled = false,
      required = false,
      prefix,
      suffix,
      multiline = false,
      rows = 3,
      className = "",
      onClear,
      ...props
    },
    ref
  ) => {
    // Auto-detect search input based on placeholder, label, or prefix
    const isSearchInput =
      placeholder?.toLowerCase().includes("search") ||
      label?.toLowerCase().includes("search") ||
      props.InputProps?.startAdornment;

    // Handle clear functionality for search inputs
    const handleClear = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (onClear) {
        // Use custom onClear handler if provided
        onClear();
      } else if (onChange) {
        // Fallback to default behavior
        const syntheticEvent = {
          target: { value: "" },
        } as React.ChangeEvent<HTMLInputElement>;
        onChange(syntheticEvent);
      }

      // Focus back to the input after clearing
      setTimeout(() => {
        // Try to focus using ref first
        if (ref && typeof ref === "object" && ref.current) {
          ref.current.focus();
        } else {
          // Fallback: find the input element by id
          const inputElement = document.getElementById(id) as HTMLInputElement;
          if (inputElement) {
            inputElement.focus();
          }
        }
      }, 10);
    };

    return (
      <div className={`flex flex-col ${className}`}>
        {!isSearchInput && label && (
          <FormLabel htmlFor={id} required={required} className="mb-1">
            <Typography variant="label-large" className="!font-medium" as="h6">{label}</Typography>
          </FormLabel>
        )}
        <StyledTextField
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          error={error}
          helperText={error ? errorMessage : helperText}
          disabled={disabled}
          required={required}
          multiline={multiline}
          rows={multiline ? rows : undefined}
          variant="outlined"
          fullWidth
          size="small"
          inputRef={ref}
          InputProps={{
            startAdornment: prefix ? (
              <InputAdornment position="start">{prefix}</InputAdornment>
            ) : undefined,
            endAdornment:
              isSearchInput && value ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={handleClear}
                  className="focus:outline-none"
                  tabIndex={0}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    marginLeft: 4,
                    cursor: "pointer",
                  }}
                >
                  <X className="w-4 h-4 text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-on-surface]" />
                </button>
              ) : suffix ? (
                <InputAdornment position="end">{suffix}</InputAdornment>
              ) : undefined,
            ...(props.InputProps || {}),
          }}
          {...props}
        />
      </div>
    );
  }
);

TextField.displayName = "TextField";
