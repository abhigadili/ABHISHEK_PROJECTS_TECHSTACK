import { Menu as MuiMenu, MenuItem, type MenuProps as MuiMenuProps } from '@mui/material';
import React from 'react';

export interface MenuItemOption {
  label: string;
  value: string;
  disabled?: boolean;
  onClick?: () => void;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export interface MenuProps extends MuiMenuProps {
  options: MenuItemOption[];
  className?: string;
}

export const Menu: React.FC<MenuProps> = ({ options, className = '', ...props }) => {
  return (
    <MuiMenu
      className={`text-[--md-sys-color-on-surface] shadow-elevation-2 rounded-md border border-[--md-sys-color-outline-variant] ${className}`}
      PaperProps={{
        className: 'text-[--md-sys-color-on-surface] shadow-elevation-2 rounded-lg border border-[--md-sys-color-outline-variant]',
        elevation: 0,
        style: {
          fontSize: '2px',
          boxShadow: 'var(--md-sys-elevation-3)',
          borderRadius: '8px',
          maxWidth: 'none',
          minWidth: 'auto',
          position: 'fixed',
          zIndex: 1300,
        },
      }}
      keepMounted={false}
      disableScrollLock={false}
      {...props}
    >
      {options.map((option) => (
        <MenuItem
          key={option.value}
          disabled={option.disabled}
          onClick={option.onClick}
          className="text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="flex items-center justify-between w-full gap-3">
            <div className="flex items-center gap-3">
              {option.leftIcon && (
                <span className="w-4 h-4">{option.leftIcon}</span>
              )}
              <span>{option.label}</span>
            </div>
            {option.rightIcon && (
              <span className="w-4 h-4">{option.rightIcon}</span>
            )}
          </div>
        </MenuItem>
      ))}
    </MuiMenu>
  );
};
// Re-export components from @mui/material for convenience
export { MenuItem } from '@mui/material';