import { SvgIcon } from '@mui/material';
import React, { type ComponentProps } from 'react';

type SvgIconProps = ComponentProps<typeof SvgIcon>;

export interface MaterialIconsProps extends SvgIconProps {
  icon: typeof SvgIcon;
  className?: string;
}

export const MaterialIcons: React.FC<MaterialIconsProps> = ({ icon: IconComponent, className = '', ...props }) => {
  return (
    <IconComponent
      className={`text-rds-on-surface-variant ${className}`}
      {...props}
    />
  );
}; 