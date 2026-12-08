import {
  Checkbox,
  FormControl,
  FormHelperText,
  GlobalStyles,
  InputAdornment,
  ListItemText,
  ListSubheader,
  MenuItem,
  Select as MuiSelect,
  OutlinedInput,
  styled,
} from "@mui/material";
import { Check, ChevronDown, Search } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";

import { FormLabel } from "../FormLabel";
import { TextField } from "../TextField/TextField";
import { Tooltip } from "../Tooltip/Tooltip";
import { Typography } from "../Typography";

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
  size?: "small" | "medium" | "large";
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
}

const StyledFormControl = styled(FormControl)(() => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "4px",
    backgroundColor: "var(--md-sys-color-surface-container-lowest)",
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
       backgroundColor: "var(--md-sys-color-surface-container-high)",
      color: "var(--md-sys-color-on-surface-variant)",
    },
  },
  "& .MuiInputLabel-root": {
    display: "none",
  },
  "& .MuiFormHelperText-root": {
    marginLeft: "0px",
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
      // Constrain dropdown positioning on screens < 1360px or high zoom to stay aligned
      "@media (max-width: 1359px)": {
        ".rcx-select-dropdown-custom-position": {
          // Prevent dropdown from moving to left of viewport
          position: "fixed !important",
          // Ensure minimum left position
          left: "8px !important",
          // Override any transforms that might move it
          transform: "none !important",
          marginTop: "0 !important",
          marginLeft: "0 !important",
          // Prevent overflow
          maxWidth: "calc(100vw - 16px) !important",
        },
        // Ensure Popover container doesn't interfere
        "[role='presentation']": {
          position: "fixed !important",
          left: "0 !important",
          top: "0 !important",
          width: "100% !important",
          height: "100% !important",
        },
      },
    }}
  />
);

const menuProps = {
  PaperProps: {
    sx: {
      boxShadow:
          "var(--md-sys-elevation-3)", // elevation shadow
        borderRadius: "8px",
        overflow: "hidden", // clip inner scroll, not shadow
        mt: 1,

      width: "100%",
      minWidth: "280px",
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
        borderRadius: "4px",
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
        maxHeight: 270,
        overflowY: "auto",
        py: "0px",
      },
    },
};

const sizeInputSx = {
  "& .MuiInputBase-input": {
    fontSize: "0.875rem",
    padding: "8px 12px",
    minHeight: "32px",
    lineHeight: "1.25",
    display: "flex",
    alignItems: "center",
  },
  borderRadius: "0.5rem",
};
const sizeMenuItemSx = {
  padding: "8px 12px",
  minHeight: "32px",
  fontSize: "0.875rem",
};

export const Select: React.FC<SelectProps> = ({
  id,
  label,
  options,
  value,
  onChange,
  placeholder = "",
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
  onBlur,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [keyboardQuery, setKeyboardQuery] = useState("");
  const [keyboardTimeout, setKeyboardTimeout] = useState<ReturnType<typeof setTimeout> | null>(
    null
  );
  const selectRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [needsCustomPositioning, setNeedsCustomPositioning] = useState(false);

  // Detect if custom positioning is needed (for small screens or zoom levels)
  useEffect(() => {
    const checkPositioning = () => {
      // Check viewport width (accounts for zoom)
      const viewportWidth = window.innerWidth;
      // Also check if we're in a constrained container
      const needsPositioning = viewportWidth < 1360;
      setNeedsCustomPositioning(needsPositioning);
    };
    
    checkPositioning();
    window.addEventListener('resize', checkPositioning);
    
    return () => {
      window.removeEventListener('resize', checkPositioning);
    };
  }, []);

  // Position dropdown to prevent it from moving to left of viewport (works at all zoom levels)
  useEffect(() => {
    if (open && needsCustomPositioning && selectRef.current) {
      let rafId: number;
      let timeoutId: ReturnType<typeof setTimeout>;
      let observer: MutationObserver | null = null;
      
      const positionDropdown = () => {
        const selectRect = selectRef.current?.getBoundingClientRect();
        if (!selectRect) {
          // Retry if select not ready
          timeoutId = setTimeout(positionDropdown, 10);
          return;
        }

        // Find the dropdown menu (MUI Popover) - try multiple approaches
        let popover = document.querySelector('[role="presentation"]') as HTMLElement;
        
        // If not found, wait a bit more for MUI to render
        if (!popover) {
          timeoutId = setTimeout(positionDropdown, 10);
          return;
        }
        
        const paper = popover.querySelector('.MuiPaper-root') as HTMLElement;
        if (!paper) {
          timeoutId = setTimeout(positionDropdown, 10);
          return;
        }
        
        // Get viewport dimensions (accounts for zoom - getBoundingClientRect already accounts for zoom)
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        
        // Calculate desired position (directly below select, aligned to left edge)
        // getBoundingClientRect() already accounts for zoom, so we use it directly
        let desiredLeft = selectRect.left;
        const desiredTop = selectRect.bottom + 4;
        
        // CRITICAL: Ensure dropdown doesn't go to the left of viewport (especially at 150% zoom)
        const minLeft = 8; // 8px padding from viewport edge
        const actualLeft = Math.max(desiredLeft, minLeft);
        
        // Calculate dropdown width - match select width but respect viewport
        const selectWidth = selectRect.width;
        const maxAvailableWidth = viewportWidth - actualLeft - 16; // 16px padding from right edge
        const dropdownWidth = Math.max(280, Math.min(selectWidth, maxAvailableWidth));
        
        // Check if dropdown would overflow bottom
        const estimatedDropdownHeight = 270; // maxHeight from menuProps
        const spaceBelow = viewportHeight - desiredTop;
        const spaceAbove = selectRect.top;
        const shouldPositionAbove = spaceBelow < estimatedDropdownHeight && spaceAbove > spaceBelow;
        
        // Calculate final top position
        const finalTop = shouldPositionAbove
          ? Math.max(8, selectRect.top - estimatedDropdownHeight - 4) // Position above with min top
          : desiredTop;
        
        // Apply positioning using fixed positioning (works at all zoom levels)
        // Use !important via setProperty to override MUI's inline styles
        paper.style.setProperty('position', 'fixed', 'important');
        paper.style.setProperty('left', `${actualLeft}px`, 'important');
        paper.style.setProperty('top', `${finalTop}px`, 'important');
        paper.style.setProperty('transform', 'none', 'important');
        paper.style.setProperty('margin-top', '0', 'important');
        paper.style.setProperty('margin-left', '0', 'important');
        paper.style.setProperty('width', `${dropdownWidth}px`, 'important');
        paper.style.setProperty('min-width', `${Math.max(selectWidth, 280)}px`, 'important');
        paper.style.setProperty('max-width', `${dropdownWidth}px`, 'important');
        paper.style.setProperty('z-index', '1300', 'important');
        
        // Ensure popover container is also positioned correctly
        popover.style.setProperty('position', 'fixed', 'important');
        popover.style.setProperty('left', '0', 'important');
        popover.style.setProperty('top', '0', 'important');
        popover.style.setProperty('width', '100%', 'important');
        popover.style.setProperty('height', '100%', 'important');
        popover.style.setProperty('z-index', '1300', 'important');
      };

      // Use multiple attempts to catch the dropdown after MUI renders it
      rafId = requestAnimationFrame(() => {
        positionDropdown();
        // Also try after short delays as backup
        timeoutId = setTimeout(() => {
          positionDropdown();
          // One more attempt after MUI fully settles
          setTimeout(positionDropdown, 100);
        }, 50);
      });
      
      // Also watch for DOM changes in case MUI repositions
      observer = new MutationObserver(() => {
        positionDropdown();
      });
      
      // Observe the document body for when popover is added
      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });
      
      return () => {
        if (rafId) cancelAnimationFrame(rafId);
        if (timeoutId) clearTimeout(timeoutId);
        if (observer) observer.disconnect();
      };
    }
  }, [open, needsCustomPositioning]);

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
          'input[placeholder*="Search"], input[placeholder*="search"]'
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
              'div[role="presentation"] input[type="text"]'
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
      option.label.toLowerCase().startsWith(newQuery)
    );

    if (matchingOption) {
      if (!multiple) {
        // For single select, change the value
        onChange(matchingOption.value);
      } else {
        // For multi-select, highlight the matching option
        requestAnimationFrame(() => {
          const menuItem = document.querySelector(
            `[data-value="${matchingOption.value}"]`
          ) as HTMLElement;
          if (menuItem) {
            // Remove previous highlights
            const highlightedElements = document.querySelectorAll(
              ".keyboard-highlight"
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
      // Handle arrow keys for navigation
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();

        // Use a more reliable selector for menu items
        const menuItems = document.querySelectorAll('.MuiMenuItem-root') as NodeListOf<HTMLElement>;

        if (menuItems.length === 0) return;

        // Find current focused item
        let currentIndex = -1;
        for (let i = 0; i < menuItems.length; i++) {
          if (menuItems[i].classList.contains('Mui-focused') ||
              menuItems[i].classList.contains('keyboard-highlight') ||
              menuItems[i].getAttribute('aria-selected') === 'true') {
            currentIndex = i;
            break;
          }
        }

        // If no current focus, start from beginning
        if (currentIndex === -1) {
          currentIndex = 0;
        }

        let nextIndex = 0;
        if (e.key === 'ArrowUp') {
          nextIndex = currentIndex > 0 ? currentIndex - 1 : menuItems.length - 1;
        } else {
          nextIndex = currentIndex < menuItems.length - 1 ? currentIndex + 1 : 0;
        }

        // Remove previous highlights and MUI focus
        menuItems.forEach(item => {
          item.classList.remove('keyboard-highlight');
          item.classList.remove('Mui-focused');
          item.setAttribute('aria-selected', 'false');
        });

        // Highlight and focus the new item
        const targetItem = menuItems[nextIndex];
        if (targetItem) {
          targetItem.classList.add('keyboard-highlight');
          targetItem.classList.add('Mui-focused');
          targetItem.setAttribute('aria-selected', 'true');
          targetItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

          // Also focus the item for screen readers
          targetItem.focus();
        }
        
        return;
      }
      
      // Handle character search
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
  }, [open, searchable, handleKeyboardSearch]);

  // Filter options based on search query
  const filteredOptions =
    searchable && searchQuery
      ? options.filter((option) =>
        option.label.toLowerCase().includes(searchQuery.toLowerCase())
      )
      : options;

  // Sort filtered options alphabetically by label
  const sortedOptions = [...filteredOptions].sort((a, b) =>
    a.label.localeCompare(b.label, undefined, { sensitivity: 'base' })
  );

  // Group options if they have group property
  const groupedOptions = sortedOptions.reduce((acc, curr) => {
    if (curr.group) {
      if (!acc[curr.group]) acc[curr.group] = [];
      acc[curr.group].push(curr);
    } else {
      if (!acc["default"]) acc["default"] = [];
      acc["default"].push(curr);
    }
    return acc;
  }, {} as Record<string, Option[]>);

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
      (selectValue as string[]).includes(opt.value)
    );
  const isSomeFilteredSelected =
    multiple &&
    currentOptions.some((opt) => (selectValue as string[]).includes(opt.value));

  const handleSelectAll = () => {
    if (!multiple) return;

    if (isAllFilteredSelected) {
      // Deselect all filtered
      const remaining = (selectValue as string[]).filter(
        (val) => !currentOptions.some((opt) => opt.value === val)
      );
      onChange(remaining);
    } else {
      // Select all filtered (plus any already selected that aren't filtered out)
      const filteredVals = currentOptions.map((opt) => opt.value);
      const all = Array.from(
        new Set([...(selectValue as string[]), ...filteredVals])
      );
      onChange(all);
    }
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
      (option) => option.value === selectValue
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
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            display: "block",
            maxWidth: "100%",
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
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              display: "block",
              maxWidth: "100%",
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
            {selectedOptions.map((option) => (
              <div
                key={option.value}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "4px 8px",
                  backgroundColor: "var(--md-sys-color-primary-container)",
                  color: "var(--md-sys-color-on-primary-container)",
                  borderRadius: "4px",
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
                      (v) => v !== option.value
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
                    e.currentTarget.style.backgroundColor = "var(--md-sys-color-surface-container-low)";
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
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  display: "block",
                  maxWidth: "100%",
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
          <span
            style={{
              color: "var(--md-sys-color-on-surface)",
              fontSize: "0.875rem",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              display: "block",
              maxWidth: "100%",
            }}
          >
            {selectedOptions[0].label}
          </span>
        );
      }

      // Show meaningful text for multiple selections
      const firstOption = selectedOptions[0];
      const count = selectedOptions.length;

      return (
        <span
          style={{
            color: "var(--md-sys-color-on-surface)",
            fontSize: "0.875rem",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            display: "block",
            maxWidth: "100%",
          }}
        >
          {`${firstOption.label} (+${count - 1} other)`}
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
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            display: "block",
            maxWidth: "100%",
          }}
        >
          {placeholder}
        </span>
      );
    }

    return (
      <span
        style={{
          color: "var(--md-sys-color-on-surface)",
          fontSize: "0.875rem",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          display: "block",
          maxWidth: "100%",
        }}
      >
        {selectedOption.label}
      </span>
    );
  };

  const handleMenuItemClick = (
    optionValue: string,
    event: React.MouseEvent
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
      // Allow unchecking by clicking the same option again
      const newValue = selectValue === optionValue ? "" : optionValue;
      onChange(newValue);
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
          <FormLabel htmlFor={id} required={required} className="mb-1">
            <Typography variant="label-large" as="h6" className="!font-medium">{label}</Typography>
          </FormLabel>
        )}

        <MuiSelect
          id={id}
          multiple={multiple}
          value={selectValue}
          onChange={handleChange}
          open={open}
          onOpen={() => {
            // Only open dropdown if there are options available
            if (options.length > 0) {
              setOpen(true);
            }
          }}
          onClose={() => setOpen(false)}
          onBlur={onBlur}

          onKeyDown={(e) => {
            // Handle arrow keys to open dropdown and navigate
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
              if (!open && options.length > 0) {
                e.preventDefault();
                setOpen(true);
                // Small delay to ensure dropdown is open before navigating
                setTimeout(() => {
                  const menuItems = document.querySelectorAll('[role="option"]') as NodeListOf<HTMLElement>;
                  if (menuItems.length > 0) {
                    const targetIndex = e.key === 'ArrowDown' ? 0 : menuItems.length - 1;
                    const targetItem = menuItems[targetIndex];
                    if (targetItem) {
                      targetItem.classList.add('keyboard-highlight');
                      targetItem.classList.add('Mui-focused');
                      targetItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                    }
                  }
                }, 100);
              }
            }
            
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
            // Use anchorEl for better positioning control
            anchorEl: selectRef.current,
            // Responsive positioning for screens < 1360px or high zoom - keep dropdown aligned
            ...(needsCustomPositioning && {
              anchorOrigin: {
                vertical: 'bottom',
                horizontal: 'left',
              },
              transformOrigin: {
                vertical: 'top',
                horizontal: 'left',
              },
              // Disable auto positioning to use our custom positioning
              disableAutoFocusItem: false,
            }),
            PaperProps: {
              ...menuProps.PaperProps,
              className: needsCustomPositioning ? 'rcx-select-dropdown-custom-position' : undefined,
              sx: {
                ...menuProps.PaperProps.sx,
                // Base width from select element
                width: selectRef.current?.offsetWidth || maxWidth || "auto",
                minWidth: `max(280px, ${selectRef.current?.offsetWidth || maxWidth || 280}px)`,
                maxWidth: selectRef.current?.offsetWidth || maxWidth || "none",
                // Ensure positioning is controlled by our effect
                ...(needsCustomPositioning && {
                  position: 'fixed !important',
                }),
              },
            },
            MenuListProps: {
              ...menuProps.MenuListProps,
              onKeyDown: (e) => {
                // Handle arrow key navigation - must be first to override MUI's default behavior
                if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                  e.preventDefault();
                  e.stopPropagation();

                  
                  // Use a more reliable selector for menu items
                  const menuItems = document.querySelectorAll('.MuiMenuItem-root') as NodeListOf<HTMLElement>;
                  if (menuItems.length === 0) return;
                  
                  // Find current focused item
                  let currentIndex = -1;
                  for (let i = 0; i < menuItems.length; i++) {
                    if (menuItems[i].classList.contains('Mui-focused') || 
                        menuItems[i].classList.contains('keyboard-highlight') ||
                        menuItems[i].getAttribute('aria-selected') === 'true') {
                      currentIndex = i;
                      break;
                    }
                  }
                  
                  // If no current focus, start from beginning
                  if (currentIndex === -1) {
                    currentIndex = 0;
                  }
                  
                  let nextIndex = 0;
                  if (e.key === 'ArrowUp') {
                    nextIndex = currentIndex > 0 ? currentIndex - 1 : menuItems.length - 1;
                  } else {
                    nextIndex = currentIndex < menuItems.length - 1 ? currentIndex + 1 : 0;
                  }
                  
                  // Remove previous highlights and MUI focus
                  menuItems.forEach(item => {
                    item.classList.remove('keyboard-highlight');
                    item.classList.remove('Mui-focused');
                    item.setAttribute('aria-selected', 'false');
                  });
                  
                  // Highlight and focus the new item
                  const targetItem = menuItems[nextIndex];
                  if (targetItem) {
                    targetItem.classList.add('keyboard-highlight');
                    targetItem.classList.add('Mui-focused');
                    targetItem.setAttribute('aria-selected', 'true');
                    targetItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                    
                    // Also focus the item for screen readers
                    targetItem.focus();
                  }
                  
                  return; // Prevent further processing
                }
                
                // Handle character search for non-searchable selects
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
                ...sizeInputSx,
                borderRadius: "4px",
                backgroundColor: "var(--md-sys-color-surface-container-lowest)",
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
              }}
              startAdornment={
                getSelectedIcon() && (
                  <InputAdornment
                    position="start"
                    sx={{ marginRight: "2px", marginLeft: "4px" }}
                  >
                    {React.cloneElement(
                      getSelectedIcon() as React.ReactElement<any>,
                      {
                        style: {
                          fontSize: "20px",
                          width: "20px",
                          height: "20px",
                          color: "var(--md-sys-color-primary)",
                        },
                      }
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
            ...sizeInputSx,
            "& .MuiSelect-select": {
              color: "var(--md-sys-color-on-surface)",
              "&.Mui-disabled": {
                color: "var(--md-sys-color-on-surface-variant)",
              },
              fontSize: "0.875rem",
              lineHeight: "1.25",
              minHeight: "20px",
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
                backdropFilter: "blur(20px)",
                marginBottom: "4px",
                paddingTop: "8px",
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
                          gap: "4px",
                          cursor: "pointer",
                          borderRadius: "4px",
                          color: "var(--md-sys-color-primary)",
                          fontSize: "0.875rem",
                          fontWeight: 500,
                          transition: "background-color 0.2s",
                          whiteSpace: "nowrap",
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
                      </div>
                    )}

                    <TextField
                      id="select-search-input"
                      label=""
                      size="small"
                      placeholder="Search"
                      value={searchQuery}
                      onChange={(e) => {
                        e.stopPropagation();
                        setSearchQuery(e.target.value);
                        onSearch?.(e.target.value);
                      }}
                      onKeyDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      inputRef={searchInputRef}
                      className="!w-full"
                      autoComplete="off"
                      inputProps={{
                        autoComplete: "off",
                        autoCorrect: "off",
                        autoCapitalize: "off",
                        spellCheck: false,
                        "data-form-type": "other",
                      }}
                      prefix={
                        <Search
                          style={{
                            width: "16px",
                            height: "16px",
                            color: "var(--md-sys-color-on-surface-variant)",
                          }}
                        />
                      }
                      onClear={() => {
                        setSearchQuery("");
                        onSearch?.("");
                        // Focus back to the search input after clearing
                        setTimeout(() => {
                          if (searchInputRef.current) {
                            searchInputRef.current.focus();
                          }
                        }, 10);
                      }}
                      sx={{
                        flex: 1,
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "4px",
                          backgroundColor: "var(--md-sys-color-surface-container-lowest)",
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
                    gap: "4px",
                  }}
                >
                  {multiple && currentOptions.length > 0 && (
                    <Tooltip
                      title={isAllFilteredSelected ? "Deselect All" : "Select All"}
                      placement="top"
                    >
                      <div
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleSelectAll();
                        }}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          cursor: "pointer",
                          padding: "4px 8px",
                          borderRadius: "4px",
                          color: "var(--md-sys-color-primary)",
                          fontSize: "0.75rem",
                          fontWeight: 500,
                          transition: "background-color 0.2s",
                          backgroundColor: "transparent",
                          whiteSpace: "nowrap",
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
                      </div>
                    </Tooltip>
                  )}

                  <TextField
                    id="select-search-input-2"
                    label=""
                    size="small"
                    placeholder="Search"
                    value={searchQuery}
                    onChange={(e) => {
                      e.stopPropagation();
                      setSearchQuery(e.target.value);
                      onSearch?.(e.target.value);
                    }}
                    onKeyDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    autoFocus
                    className="!w-full"
                    autoComplete="off"
                    inputProps={{
                      autoComplete: "off",
                      autoCorrect: "off",
                      autoCapitalize: "off",
                      spellCheck: false,
                      "data-form-type": "other",
                    }}
                    prefix={
                      <Search
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "var(--md-sys-color-on-surface-variant)",
                        }}
                      />
                    }
                    onClear={() => {
                      setSearchQuery("");
                      onSearch?.("");
                      // Focus back to the search input after clearing
                      setTimeout(() => {
                        if (searchInputRef.current) {
                          searchInputRef.current.focus();
                        }
                      }, 10);
                    }}
                    sx={{
                      flex: 1,
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "4px",
                        backgroundColor: "var(--md-sys-color-surface-container-lowest)",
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
                      textTransform: "uppercase",
                      padding: "16px 16px 8px 16px",
                      position: "static",
                      borderBottom: "none",
                    }}
                  >
                    {group}
                  </ListSubheader>
                )}
                {groupOptions.map((option) => {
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
                        ...sizeMenuItemSx,
                        padding: "12px 16px",
                        minHeight: "48px",
                        display: "flex",
                        alignItems: "center",
                        gap: multiple ? "12px" : "16px",
                        marginX: "4px",
                        marginY: "2px",
                        borderRadius: "4px",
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
