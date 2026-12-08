import React from "react";
import {
  TextField as MuiTextField,
  type TextFieldProps as MuiTextFieldProps,
  InputAdornment,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { FormLabel } from "../FormLabel";

export interface TextFieldProps
  extends Omit<MuiTextFieldProps, "variant" | "label" | "prefix" | "suffix" | "size"> {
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
  size?: "small" | "medium" | "large";
}

const StyledTextField = styled(MuiTextField, {
  shouldForwardProp: (prop) => prop !== '$isLarge' && prop !== '$size' && prop !== 'isLarge' && prop !== 'size',
})<{ $isLarge?: boolean; $size?: "small" | "medium" | "large" }>(({ theme, $isLarge, $size }) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "0.5rem",
    backgroundColor: "var(--md-sys-color-surface)",
    ...($size === "small" && {
      "& .MuiInputBase-input": {
        padding: "8px 12px",
        fontSize: "0.875rem",
        lineHeight: "1.25",
      },
    }),
    ...($size === "medium" && {
      "& .MuiInputBase-input": {
        padding: "12px 14px",
        fontSize: "1rem",
        lineHeight: "1.5",
      },
    }),
    ...($isLarge && {
      "& .MuiInputBase-input": {
        padding: "16px 14px",
        fontSize: "1.125rem",
        lineHeight: "1.5",
      },
      "& .MuiInputAdornment-root": {
        "& .MuiInputAdornment-positionStart": {
          marginRight: "8px",
        },
        "& .MuiInputAdornment-positionEnd": {
          marginLeft: "8px",
        },
      },
    }),
    '& .MuiInputBase-inputAdornedStart': {
      paddingLeft: 0,
    },
    '[data-theme="light"] &': {
      backgroundColor: "white",
    },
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
      backgroundColor: "#f5f5f5",
      color: "#9e9e9e",
    },
  },
  "& .MuiInputLabel-root": {
    display: "none",
  },
  "& .MuiFormHelperText-root": {
    "&.Mui-error": {
      color: "var(--md-sys-color-error)",
    },
  },
}));

export const TextField = React.forwardRef<HTMLDivElement, TextFieldProps>(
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
      size = "medium",
      ...props
    },
    ref,
  ) => {
    // Convert large size to medium for MUI, but apply custom styling
    const muiSize = size === "large" ? "medium" : size;
    
    // Size-specific label classes
    const labelSizeClass = size === "small" ? "text-sm" : 
                          size === "large" ? "text-lg" : "text-base";
    
    return (
      <div className={`flex flex-col ${className}`}>
        <FormLabel htmlFor={id} required={required}>
          {label}
        </FormLabel>
        <StyledTextField
          ref={ref}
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
          size={muiSize}
          $isLarge={size === "large"}
          $size={size}
          InputProps={{
            startAdornment: prefix ? (
              <InputAdornment position="start">{prefix}</InputAdornment>
            ) : undefined,
            endAdornment: suffix ? (
              <InputAdornment position="end">{suffix}</InputAdornment>
            ) : undefined,
          }}
          {...props}
        />
      </div>
    );
  },
);

TextField.displayName = "TextField";
