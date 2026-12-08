import React from 'react';
import { Menu as MuiMenu, MenuItem, type MenuProps as MuiMenuProps } from '@mui/material';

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
      className={`text-[--md-sys-color-on-surface] shadow-elevation-2 rounded-lg border border-[--md-sys-color-outline-variant] ${className}`}
      PaperProps={{
        className: 'text-[--md-sys-color-on-surface] shadow-elevation-2 rounded-2xl border border-[--md-sys-color-outline-variant]',
        elevation: 0,
        style: {
          fontSize: '2px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.24), 0 1.5px 6px rgba(0,0,0,0.12)',
          borderRadius: '1.25rem',
        },
      }}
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