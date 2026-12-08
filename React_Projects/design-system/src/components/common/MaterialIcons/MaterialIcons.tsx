import { type ComponentProps } from 'react';
import React from 'react';
import { SvgIcon } from '@mui/material';

type SvgIconProps = ComponentProps<typeof SvgIcon>;

export interface MaterialIconsProps extends SvgIconProps {
  icon: typeof SvgIcon;
  className?: string;
}

export const MaterialIcons: React.FC<MaterialIconsProps> = ({ icon: IconComponent, className = '', ...props }) => {
  return (
    <IconComponent
      className={`text-on-surface-variant ${className}`}
      {...props}
    />
  );
}; 