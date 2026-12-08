import { SvgIcon } from '@mui/material';
import React, { type ComponentProps } from 'react';

type SvgIconProps = ComponentProps<typeof SvgIcon>;

export interface IconsProps extends SvgIconProps {
  icon: typeof SvgIcon;
  className?: string;
}

export const Icons: React.FC<IconsProps> = ({ icon: IconComponent, className = '', ...props }) => {
  return (
    <IconComponent
      className={`text-rds-on-surface-variant ${className}`}
      {...props}
    />
  );
};  