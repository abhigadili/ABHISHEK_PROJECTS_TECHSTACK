import { type ComponentProps } from 'react';
import React from 'react';
import { SvgIcon } from '@mui/material';

type SvgIconProps = ComponentProps<typeof SvgIcon>;

export interface IconsProps extends SvgIconProps {
  icon: typeof SvgIcon;
  className?: string;
}

export const Icons: React.FC<IconsProps> = ({ icon: IconComponent, className = '', ...props }) => {
  return (
    <IconComponent
      className={`text-on-surface-variant ${className}`}
      {...props}
    />
  );
};  