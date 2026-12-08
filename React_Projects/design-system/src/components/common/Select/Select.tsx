import React, { useState, useRef, useEffect } from "react";
import {
  Select as MuiSelect,
  MenuItem,
  FormControl,
  FormHelperText,
  Checkbox,
  ListItemText,
  OutlinedInput,
  InputAdornment,
  styled,
  ListSubheader,
  Typography,
  TextField,
  GlobalStyles,
} from "@mui/material";
import { Search, Check, ChevronDown, X } from "lucide-react";
import { FormLabel } from '../FormLabel';

export interface Option {
  value: string;
  label: string;
  group?: string;
  icon?: React.ReactNode;
}

export interface SelectProps {
  id: string;
  label: string;
  options: Option[];
  value: string | string[];
  onChange: (value: string | string[]) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  helperText?: string;
  multiple?: boolean;
  className?: string;
  maxWidth?: number;
  searchable?: boolean;
  onSearch?: (query: string) => void;
  chipVariant?: boolean;
  showIconsInDropdown?: boolean;
  size?: 'small' | 'medium' | 'large';
}

const StyledFormControl = styled(FormControl)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "0.5rem",
    backgroundColor: "var(--md-sys-color-surface)",
    '[data-theme="light"] &': {
      backgroundColor: "white",
    },
    transition: "all 0.2s cubic-bezier(0.2, 0, 0, 1)",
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
      opacity: 0.4,
      backgroundColor: "var(--md-sys-color-surface-variant)",
    },
  },
  "& .MuiInputLabel-root": {
    display: "none",
  },
  "& .MuiFormHelperText-root": {
    marginLeft: "4px",
    marginTop: "4px",
    fontSize: "0.75rem",
    lineHeight: "1rem",
    color: "var(--md-sys-color-on-surface-variant)",
    "&.Mui-error": {
      color: "var(--md-sys-color-error)",
    },
  },
}));

const keyboardHighlightStyles = (
  <GlobalStyles
    styles={{
      ".keyboard-highlight": {
        backgroundColor: "var(--md-sys-color-primary-container) !important",
        color: "var(--md-sys-color-on-primary-container) !important",
        outline: "2px solid var(--md-sys-color-primary) !important",
        outlineOffset: "-2px !important",
      },
    }}
  />
);

const menuProps = {
  PaperProps: {
    sx: {
      boxShadow:
        "0px 1px 2px 0px rgba(0, 0, 0, 0.3), 0px 1px 3px 1px rgba(0, 0, 0, 0.15)",
      borderRadius: "12px",
      mt: "4px",
      width: "100%",
      minWidth: "100%",
      maxWidth: "100%",
      border: "none",
      maxHeight: "270px",
      "& .MuiMenuItem-root": {
        minHeight: "32px",
        paddingLeft: "12px",
        paddingRight: "12px",
        paddingTop: "6px",
        paddingBottom: "6px",
        fontSize: "0.875rem",
        lineHeight: "1.25rem",
        marginX: "4px",
        marginY: "1px",
        borderRadius: "8px",
        transition: "background-color 0.2s cubic-bezier(0.2, 0, 0, 1)",
        "&:hover": {
          backgroundColor: "var(--md-sys-color-surface-container-high)",
        },
        "&.Mui-selected": {
          backgroundColor: "var(--md-sys-color-primary-container)",
          color: "var(--md-sys-color-on-primary-container)",
          "&:hover": {
            backgroundColor: "var(--md-sys-color-primary-container)",
          },
        },
        "&.Mui-focusVisible": {
          backgroundColor: "var(--md-sys-color-surface-container-highest)",
        },
      },
      "& .MuiButtonBase-root.MuiMenuItem-root": {
        padding: "6px 12px !important",
      },
      "& .MuiMenuItem-gutters": {
        padding: "6px 12px !important",
      },
      "& .MuiListSubheader-root": {
        fontSize: "0.75rem !important",
        padding: "12px 16px 6px 16px !important",
      },
      "& .MuiListSubheader-gutters": {
        fontSize: "0.75rem !important",
        padding: "12px 16px 6px 16px !important",
      },
      "& .MuiListSubheader-sticky": {
        fontSize: "10px !important",
        padding: "12px 16px 6px 10px !important",
      },
    },
  },
  MenuListProps: {
    disablePadding: true,
    sx: {
      paddingTop: "6px",
      paddingBottom: "6px",
    },
  },
};

const sizeInputSx = {
  small: {
    '& .MuiInputBase-input': {
      fontSize: '0.875rem',
      padding: '6px 10px',
      minHeight: '32px',
    },
    borderRadius: '0.5rem',
  },
  medium: {
    '& .MuiInputBase-input': {
      fontSize: '0.875rem',
      padding: '8px 12px',
      minHeight: '40px',
    },
    borderRadius: '0.5rem',
  },
  large: {
    '& .MuiInputBase-input': {
      fontSize: '0.875rem',
      padding: '10px 16px',
      minHeight: '48px',
    },
    borderRadius: '0.5rem',
  },
};
const sizeMenuItemSx = {
  small: {
    padding: '8px 12px',
    minHeight: '32px',
    fontSize: '0.875rem',
  },
  medium: {
    padding: '12px 16px',
    minHeight: '40px',
    fontSize: '1rem',
  },
  large: {
    padding: '16px 20px',
    minHeight: '48px',
    fontSize: '1.125rem',
  },
};

export const Select: React.FC<SelectProps> = ({
  id,
  label,
  options,
  value,
  onChange,
  placeholder = "Select...",
  error,
  disabled = false,
  required = false,
  helperText,
  multiple = false,
  className,
  maxWidth,
  searchable = false,
  onSearch,
  chipVariant = false,
  showIconsInDropdown = false,
  size = 'large',
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [keyboardQuery, setKeyboardQuery] = useState("");
  const [keyboardTimeout, setKeyboardTimeout] = useState<NodeJS.Timeout | null>(
    null,
  );
  const selectRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Clear search when menu closes and focus search input when opens
  useEffect(() => {
    if (!open) {
      setSearchQuery("");
      setKeyboardQuery("");
    } else if (searchable) {
      // Focus the search input when dropdown opens with multiple attempts
      const focusSearch = () => {
        if (searchInputRef.current) {
          searchInputRef.current.focus();
          return true;
        }
        // Fallback: find search input in the dropdown menu
        const searchInputs = document.querySelectorAll(
          'input[placeholder*="Search"], input[placeholder*="search"]',
        );
        for (let i = 0; i < searchInputs.length; i++) {
          const htmlInput = searchInputs[i] as HTMLInputElement;
          if (
            htmlInput.offsetParent &&
            htmlInput.closest('[role="presentation"]')
          ) {
            htmlInput.focus();
            return true;
          }
        }
        return false;
      };

      // Try multiple times with increasing delays to ensure DOM is ready
      const attempts = [10, 50, 100, 200];
      attempts.forEach((delay) => {
        setTimeout(() => {
          if (!focusSearch() && delay === attempts[attempts.length - 1]) {
            // Final attempt with more aggressive selector
            const lastResortInput = document.querySelector(
              'div[role="presentation"] input[type="text"]',
            ) as HTMLInputElement;
            if (
              lastResortInput &&
              lastResortInput.placeholder.toLowerCase().includes("search")
            ) {
              lastResortInput.focus();
            }
          }
        }, delay);
      });
    }
  }, [open, searchable]);

  // Handle keyboard character search for non-searchable selects
  const handleKeyboardSearch = (char: string) => {
    if (searchable) return; // Don't handle keyboard search for searchable selects

    if (keyboardTimeout) {
      clearTimeout(keyboardTimeout);
    }

    const newQuery = keyboardQuery + char.toLowerCase();
    setKeyboardQuery(newQuery);

    // Find matching option from all available options
    const matchingOption = options.find((option) =>
      option.label.toLowerCase().startsWith(newQuery),
    );

    if (matchingOption) {
      if (!multiple) {
        // For single select, change the value
        onChange(matchingOption.value);
      } else {
        // For multi-select, highlight the matching option
        requestAnimationFrame(() => {
          const menuItem = document.querySelector(
            `[data-value="${matchingOption.value}"]`,
          ) as HTMLElement;
          if (menuItem) {
            // Remove previous highlights
            const highlightedElements = document.querySelectorAll(
              ".keyboard-highlight",
            );
            for (let i = 0; i < highlightedElements.length; i++) {
              highlightedElements[i].classList.remove("keyboard-highlight");
            }
            // Add highlight to current match
            menuItem.classList.add("keyboard-highlight");
            menuItem.scrollIntoView({ block: "nearest", behavior: "smooth" });
          }
        });
      }
    }

    // Clear keyboard query after 2 seconds of no typing
    const timeout = setTimeout(() => {
      setKeyboardQuery("");
      // Remove all highlights
      document.querySelectorAll(".keyboard-highlight").forEach((el) => {
        el.classList.remove("keyboard-highlight");
      });
    }, 2000);
    setKeyboardTimeout(timeout);
  };

  // Handle global keyboard events when dropdown is open
  useEffect(() => {
    if (!open || searchable) return;

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key.length === 1 && /[a-zA-Z0-9]/.test(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        handleKeyboardSearch(e.key);
      }
    };

    // Add listeners to both document and window for broader coverage
    document.addEventListener("keydown", handleKeyPress, true);
    window.addEventListener("keydown", handleKeyPress, true);

    return () => {
      document.removeEventListener("keydown", handleKeyPress, true);
      window.removeEventListener("keydown", handleKeyPress, true);
    };
  }, [open, searchable]);

  // Filter options based on search query
  const filteredOptions =
    searchable && searchQuery
      ? options.filter((option) =>
          option.label.toLowerCase().includes(searchQuery.toLowerCase()),
        )
      : options;

  // Group options if they have group property
  const groupedOptions = filteredOptions.reduce(
    (acc, curr) => {
      if (curr.group) {
        if (!acc[curr.group]) acc[curr.group] = [];
        acc[curr.group].push(curr);
      } else {
        if (!acc["default"]) acc["default"] = [];
        acc["default"].push(curr);
      }
      return acc;
    },
    {} as Record<string, Option[]>,
  );

  // Ensure value is correct type for MuiSelect
  const selectValue = multiple
    ? Array.isArray(value)
      ? value
      : []
    : typeof value === "string"
      ? value
      : "";

  // Select All logic for multi-select with search
  const currentOptions = searchable && searchQuery ? filteredOptions : options;
  const isAllFilteredSelected =
    multiple &&
    currentOptions.length > 0 &&
    currentOptions.every((opt) =>
      (selectValue as string[]).includes(opt.value),
    );
  const isSomeFilteredSelected =
    multiple &&
    currentOptions.some((opt) => (selectValue as string[]).includes(opt.value));

  const handleSelectAll = () => {
    if (!multiple) return;

    if (isAllFilteredSelected) {
      // Deselect all filtered
      const remaining = (selectValue as string[]).filter(
        (val) => !currentOptions.some((opt) => opt.value === val),
      );
      onChange(remaining);
    } else {
      // Select all filtered (plus any already selected that aren't filtered out)
      const filteredVals = currentOptions.map((opt) => opt.value);
      const all = Array.from(
        new Set([...(selectValue as string[]), ...filteredVals]),
      );
      onChange(all);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    onSearch?.("");
  };

  // Handle change events
  const handleChange = (event: any) => {
    const newValue = event.target.value;
    onChange(newValue);
  };

  // Get the icon for the selected value to show as prefix - always show for icon variants
  const getSelectedIcon = () => {
    // Check if any option has an icon to determine if this is an icon variant
    const hasIcons = options.some((option) => option.icon);
    if (!hasIcons) return null;

    if (
      !selectValue ||
      (Array.isArray(selectValue) && selectValue.length === 0)
    ) {
      // For icon variants, show the first option's icon as default prefix
      return options[0]?.icon || null;
    }

    if (multiple) {
      const selectedOptions = (selectValue as string[])
        .map((value) => options.find((opt) => opt.value === value))
        .filter(Boolean) as Option[];
      return selectedOptions[0]?.icon || options[0]?.icon || null;
    }

    const selectedOption = options.find(
      (option) => option.value === selectValue,
    );
    return selectedOption?.icon || options[0]?.icon || null;
  };

  // Render selected value(s) with meaningful text or chips
  const renderValue = (selected: string | string[]) => {
    if (!selected || (Array.isArray(selected) && selected.length === 0)) {
      return (
        <span
          style={{
            color: "var(--md-sys-color-on-surface-variant)",
            fontSize: "0.875rem",
            fontWeight: 400,
          }}
        >
          {placeholder}
        </span>
      );
    }

    if (multiple) {
      const selectedOptions = (selected as string[])
        .map((value) => options.find((opt) => opt.value === value))
        .filter(Boolean) as Option[];

      if (selectedOptions.length === 0) {
        return (
          <span
            style={{
              color: "var(--md-sys-color-on-surface-variant)",
              fontSize: "0.875rem",
              fontWeight: 400,
            }}
          >
            {placeholder}
          </span>
        );
      }

      if (chipVariant) {
        return (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "6px",
              alignItems: "center",
              minHeight: "20px",
              padding: "2px 0",
            }}
          >
            {selectedOptions.map((option, index) => (
              <div
                key={option.value}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "4px 8px",
                  backgroundColor: "var(--md-sys-color-primary-container)",
                  color: "var(--md-sys-color-on-primary-container)",
                  borderRadius: "16px",
                  fontSize: "0.75rem",
                  fontWeight: 500,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                  {option.label}
                </span>
                <button
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const newValues = (selectValue as string[]).filter(
                      (v) => v !== option.value,
                    );
                    onChange(newValues);
                  }}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "16px",
                    height: "16px",
                    borderRadius: "50%",
                    color: "var(--md-sys-color-on-primary-container)",
                    opacity: 0.7,
                    transition: "opacity 0.2s",
                    padding: 0,
                    minWidth: "16px",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = "1";
                    e.currentTarget.style.backgroundColor = "rgba(0,0,0,0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = "0.7";
                    e.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  ×
                </button>
              </div>
            ))}
            {selectedOptions.length === 0 && (
              <span
                style={{
                  color: "var(--md-sys-color-on-surface-variant)",
                  fontSize: "0.875rem",
                }}
              >
                {placeholder}
              </span>
            )}
          </div>
        );
      }

      if (selectedOptions.length === 1) {
        return (
          <span style={{ color: "var(--md-sys-color-on-surface)", fontSize: "0.875rem" }}>
            {selectedOptions[0].label}
          </span>
        );
      }

      // Show meaningful text for multiple selections
      const firstOption = selectedOptions[0];
      const count = selectedOptions.length;

      return (
        <span style={{ color: "var(--md-sys-color-on-surface)", fontSize: "0.875rem" }}>
          {`${firstOption.label} +${count - 1} more`}
        </span>
      );
    }

    const selectedOption = options.find((option) => option.value === selected);
    if (!selectedOption) {
      return (
        <span
          style={{
            color: "var(--md-sys-color-on-surface-variant)",
            fontSize: "0.875rem",
            fontWeight: 400,
          }}
        >
          {placeholder}
        </span>
      );
    }

    return (
      <span style={{ color: "var(--md-sys-color-on-surface)", fontSize: "0.875rem" }}>
        {selectedOption.label}
      </span>
    );
  };

  const handleMenuItemClick = (
    optionValue: string,
    event: React.MouseEvent,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    if (multiple) {
      const currentValues = selectValue as string[];
      const newValues = currentValues.includes(optionValue)
        ? currentValues.filter((v) => v !== optionValue)
        : [...currentValues, optionValue];
      onChange(newValues);
    } else {
      onChange(optionValue);
      setOpen(false);
    }
  };

  return (
    <>
      {keyboardHighlightStyles}
      <StyledFormControl
        fullWidth
        error={!!error}
        disabled={disabled}
        required={required}
        className={className}
        sx={{ maxWidth }}
        ref={selectRef}
      >
        {label && (
          <FormLabel 
            htmlFor={id}
            className="rcx-form-label"
          >
            {label}
          </FormLabel>
        )}

        <MuiSelect
          id={id}
          multiple={multiple}
          value={selectValue}
          onChange={handleChange}
          open={open}
          onOpen={() => setOpen(true)}
          onClose={() => setOpen(false)}
          onKeyDown={(e) => {
            // Handle keyboard character search for non-searchable selects
            if (
              !searchable &&
              e.key.length === 1 &&
              /[a-zA-Z0-9]/.test(e.key)
            ) {
              e.preventDefault();
              handleKeyboardSearch(e.key);
            }
          }}
          MenuProps={{
            ...menuProps,
            PaperProps: {
              ...menuProps.PaperProps,
              sx: {
                ...menuProps.PaperProps.sx,
                width: selectRef.current?.offsetWidth || maxWidth || "auto",
                minWidth: selectRef.current?.offsetWidth || maxWidth || "auto",
                maxWidth: selectRef.current?.offsetWidth || maxWidth || "none",
              },
            },
            MenuListProps: {
              ...menuProps.MenuListProps,
              onKeyDown: (e) => {
                if (
                  !searchable &&
                  e.key.length === 1 &&
                  /[a-zA-Z0-9]/.test(e.key)
                ) {
                  e.preventDefault();
                  e.stopPropagation();
                  handleKeyboardSearch(e.key);
                }
              },
            },
          }}
          input={
            <OutlinedInput
              sx={{
                ...sizeInputSx[size],
                "& .MuiInputBase-input": {
                  minHeight: chipVariant && multiple ? "32px" : "auto",
                  display: "flex",
                  alignItems: "center",
                  fontSize: "1rem",
                  lineHeight: "1.5rem",
                  padding: "14px 16px",
                },
                borderRadius: "0.5rem",
                backgroundColor: "var(--md-sys-color-surface)",
                '[data-theme="light"] &': {
                  backgroundColor: "white",
                },
                "& fieldset": {
                  borderColor: "var(--md-sys-color-outline)",
                  borderWidth: "1px",
                },
                "&:hover fieldset": {
                  borderColor: "var(--md-sys-color-outline)",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "var(--md-sys-color-primary)",
                  borderWidth: "2px",
                },
                "&.Mui-error fieldset": {
                  borderColor: "var(--md-sys-color-error)",
                },
                "&.Mui-disabled": {
                  opacity: 0.4,
                },
              }}
              startAdornment={
                getSelectedIcon() && (
                  <InputAdornment
                    position="start"
                    sx={{ marginRight: "2px", marginLeft: "4px" }}
                  >
                    {React.cloneElement(
                      getSelectedIcon() as React.ReactElement,
                      {
                        style: {
                          ...(getSelectedIcon() as React.ReactElement).props
                            .style,
                          fontSize: "20px",
                          width: "20px",
                          height: "20px",
                          color: "var(--md-sys-color-primary)",
                        },
                      },
                    )}
                  </InputAdornment>
                )
              }
            />
          }
          renderValue={renderValue}
          displayEmpty
          IconComponent={ChevronDown}
          sx={{
            "& .MuiSelect-select": {
              color: "var(--md-sys-color-on-surface)",
              "&.Mui-disabled": {
                color: "var(--md-sys-color-on-surface-variant)",
              },
              fontSize: "0.875rem",
              lineHeight: "1.25rem",
              minHeight: "20px",
              padding: "10px 40px 10px 10px !important",
            },
            "& .MuiSelect-outlined": {
              padding: "10px 10px !important",
            },
            "& .MuiInputBase-input": {
              padding: "10px 10px !important",
            },
            "& .MuiOutlinedInput-input": {
              padding: "10px 10px !important",
            },
            "& .MuiSelect-icon": {
              color: "var(--md-sys-color-on-surface-variant)",
              right: "12px",
              fontSize: "20px",
              transition: "transform 0.2s cubic-bezier(0.2, 0, 0, 1)",
              transform: open ? "rotate(180deg)" : "rotate(0deg)",
            },
          }}
        >
          {searchable && (
            <div
              style={{
                padding: chipVariant ? "16px" : "0px 8px 8px 8px",
                borderBottom: "1px solid var(--md-sys-color-outline-variant)",
                position: "sticky",
                top: 0,
                zIndex: 1,
                backdropFilter: "blur(8px)",
                marginBottom: "4px",
              }}
            >
              {chipVariant ? (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      width: "100%",
                    }}
                  >
                    {multiple && currentOptions.length > 0 && (
                      <div
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleSelectAll();
                        }}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          cursor: "pointer",
                          padding: "6px 12px",
                          borderRadius: "8px",
                          color: "var(--md-sys-color-primary)",
                          fontSize: "0.875rem",
                          fontWeight: 500,
                          transition: "background-color 0.2s",
                          backgroundColor:
                            "var(--md-sys-color-primary-container)",
                          whiteSpace: "nowrap",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "var(--md-sys-color-primary-container)";
                          e.currentTarget.style.opacity = "0.8";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "var(--md-sys-color-primary-container)";
                          e.currentTarget.style.opacity = "1";
                        }}
                      >
                        <Checkbox
                          checked={isAllFilteredSelected}
                          indeterminate={
                            isSomeFilteredSelected && !isAllFilteredSelected
                          }
                          size="small"
                          sx={{
                            padding: 0,
                            color: "var(--md-sys-color-primary)",
                            "&.Mui-checked": {
                              color: "var(--md-sys-color-primary)",
                            },
                            "&.MuiCheckbox-indeterminate": {
                              color: "var(--md-sys-color-primary)",
                            },
                          }}
                        />
                        <span>
                          {isAllFilteredSelected
                            ? "Deselect All"
                            : "Select All"}
                        </span>
                      </div>
                    )}

                    <TextField
                      size="small"
                      placeholder="Search options"
                      value={searchQuery}
                      onChange={(e) => {
                        e.stopPropagation();
                        setSearchQuery(e.target.value);
                        onSearch?.(e.target.value);
                      }}
                      onKeyDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      inputRef={searchInputRef}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Search
                              style={{
                                width: "16px",
                                height: "16px",
                                color: "var(--md-sys-color-on-surface-variant)",
                              }}
                            />
                          </InputAdornment>
                        ),
                        endAdornment: searchQuery && (
                          <InputAdornment position="end">
                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                handleClearSearch();
                              }}
                              style={{
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                width: "16px",
                                height: "16px",
                                borderRadius: "50%",
                                transition: "background-color 0.2s",
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = "var(--md-sys-color-surface-container-high)";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = "transparent";
                              }}
                            >
                              <X
                                style={{
                                  width: "14px",
                                  height: "14px",
                                  color: "var(--md-sys-color-on-surface-variant)",
                                }}
                              />
                            </div>
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        flex: 1,
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "8px",
                          backgroundColor: "var(--md-sys-color-surface)",
                          '[data-theme="light"] &': {
                            backgroundColor: "white",
                          },
                          "& fieldset": {
                            borderColor: "var(--md-sys-color-outline-variant)",
                          },
                          "&:hover fieldset": {
                            borderColor: "var(--md-sys-color-outline)",
                          },
                          "&.Mui-focused fieldset": {
                            borderColor: "var(--md-sys-color-primary)",
                            borderWidth: "2px",
                          },
                          "& input": {
                            fontSize: "0.875rem",
                            padding: "10px 0",
                          },
                        },
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >
                  {multiple && currentOptions.length > 0 && (
                    <div
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleSelectAll();
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        cursor: "pointer",
                        padding: "4px 8px",
                        borderRadius: "6px",
                        color: "var(--md-sys-color-primary)",
                        fontSize: "0.75rem",
                        fontWeight: 500,
                        transition: "background-color 0.2s",
                        backgroundColor: "transparent",
                        whiteSpace: "nowrap",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor =
                          "var(--md-sys-color-surface-container-high)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                    >
                      <Checkbox
                        checked={isAllFilteredSelected}
                        indeterminate={
                          isSomeFilteredSelected && !isAllFilteredSelected
                        }
                        size="small"
                        sx={{
                          padding: 0,
                          color: "var(--md-sys-color-primary)",
                          "&.Mui-checked": {
                            color: "var(--md-sys-color-primary)",
                          },
                          "&.MuiCheckbox-indeterminate": {
                            color: "var(--md-sys-color-primary)",
                          },
                        }}
                      />
                      <span>
                        {isAllFilteredSelected ? "Deselect All" : "Select All"}
                      </span>
                    </div>
                  )}

                  <TextField
                    size="small"
                    placeholder="Search options"
                    value={searchQuery}
                    onChange={(e) => {
                      e.stopPropagation();
                      setSearchQuery(e.target.value);
                      onSearch?.(e.target.value);
                    }}
                    onKeyDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    autoFocus
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search
                            style={{
                              width: "16px",
                              height: "16px",
                              color: "var(--md-sys-color-on-surface-variant)",
                            }}
                          />
                        </InputAdornment>
                      ),
                      endAdornment: searchQuery && (
                        <InputAdornment position="end">
                          <div
                            onClick={(e) => {
                              e.stopPropagation();
                              handleClearSearch();
                            }}
                            style={{
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              width: "16px",
                              height: "16px",
                              borderRadius: "50%",
                              transition: "background-color 0.2s",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = "var(--md-sys-color-surface-container-high)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = "transparent";
                            }}
                          >
                            <X
                              style={{
                                width: "14px",
                                height: "14px",
                                color: "var(--md-sys-color-on-surface-variant)",
                              }}
                            />
                          </div>
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      flex: 1,
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "8px",
                        backgroundColor: "var(--md-sys-color-surface)",
                        '[data-theme="light"] &': {
                          backgroundColor: "white",
                        },
                        "& fieldset": {
                          borderColor: "var(--md-sys-color-outline-variant)",
                        },
                        "&:hover fieldset": {
                          borderColor: "var(--md-sys-color-outline)",
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: "var(--md-sys-color-primary)",
                          borderWidth: "2px",
                        },
                        "& input": {
                          fontSize: "0.875rem",
                          padding: "8px 0",
                        },
                      },
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {Object.entries(groupedOptions).length > 0
            ? Object.entries(groupedOptions).map(([group, groupOptions]) => (
                <div key={group}>
                  {group !== "default" && (
                    <ListSubheader
                      sx={{
                        backgroundColor: "transparent",
                        color: "var(--md-sys-color-primary)",
                        fontWeight: 600,
                        fontSize: "0.75rem",
                        lineHeight: "1rem",
                        letterSpacing: "0.1px",
                        textTransform: "uppercase",
                        padding: "16px 16px 8px 16px",
                        position: "static",
                        borderBottom: "none",
                      }}
                    >
                      {group}
                    </ListSubheader>
                  )}
                  {groupOptions.map((option, index) => {
                    const isSelected = multiple
                      ? Array.isArray(selectValue) &&
                        selectValue.includes(option.value)
                      : selectValue === option.value;

                    return (
                      <MenuItem
                        key={option.value}
                        value={option.value}
                        selected={isSelected}
                        onClick={(e) => handleMenuItemClick(option.value, e)}
                        data-value={option.value}
                        sx={{
                          ...sizeMenuItemSx[size],
                          padding: "12px 16px",
                          minHeight: "48px",
                          display: "flex",
                          alignItems: "center",
                          gap: multiple ? "12px" : "16px",
                          marginX: "4px",
                          marginY: "2px",
                          borderRadius: "8px",
                          "&.Mui-selected": {
                            backgroundColor:
                              "var(--md-sys-color-primary-container)",
                            color: "var(--md-sys-color-on-primary-container)",
                            "&:hover": {
                              backgroundColor:
                                "var(--md-sys-color-primary-container)",
                            },
                          },
                          "&:hover": {
                            backgroundColor:
                              "var(--md-sys-color-surface-container-highest)",
                          },
                          "&.Mui-focusVisible": {
                            backgroundColor:
                              "var(--md-sys-color-surface-container-highest)",
                          },
                          "&.keyboard-highlight": {
                            backgroundColor:
                              "var(--md-sys-color-primary-container) !important",
                            color: "var(--md-sys-color-on-primary-container)",
                          },
                        }}
                      >
                        {multiple && (
                          <Checkbox
                            checked={isSelected}
                            size="small"
                            sx={{
                              padding: 0,
                              marginRight: "12px",
                              color: "var(--md-sys-color-primary)",
                              "&.Mui-checked": {
                                color: "var(--md-sys-color-primary)",
                              },
                            }}
                          />
                        )}

                        {showIconsInDropdown && option.icon && (
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              marginRight: "12px",
                              color: isSelected
                                ? "var(--md-sys-color-on-primary-container)"
                                : "var(--md-sys-color-on-surface-variant)",
                            }}
                          >
                            {option.icon}
                          </div>
                        )}

                        <ListItemText
                          primary={option.label}
                          sx={{
                            margin: 0,
                            flex: 1,
                            "& .MuiTypography-root": {
                              color: isSelected
                                ? "var(--md-sys-color-on-primary-container)"
                                : "var(--md-sys-color-on-surface)",
                              fontSize: "0.875rem",
                              lineHeight: "1.25rem",
                              fontWeight: 400,
                            },
                          }}
                        />

                        {!multiple && isSelected && (
                          <Check
                            style={{
                              width: "16px",
                              height: "16px",
                              color: "var(--md-sys-color-primary)",
                              marginLeft: "8px",
                            }}
                          />
                        )}
                      </MenuItem>
                    );
                  })}
                </div>
              ))
            : searchable &&
              searchQuery && (
                <MenuItem
                  disabled
                  sx={{ justifyContent: "center", padding: "24px 16px" }}
                >
                  <ListItemText
                    primary="No options found"
                    sx={{
                      textAlign: "center",
                      "& .MuiTypography-root": {
                        color: "var(--md-sys-color-on-surface-variant)",
                        fontStyle: "italic",
                        fontSize: "0.875rem",
                      },
                    }}
                  />
                </MenuItem>
              )}
        </MuiSelect>

        {(error || helperText) && (
          <FormHelperText error={!!error}>{error || helperText}</FormHelperText>
        )}
      </StyledFormControl>
    </>
  );
};
