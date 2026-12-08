import { Typography as MuiTypography, type TypographyProps as MuiTypographyProps } from '@mui/material';
import React from 'react';

export type TypographyVariant = 
  | 'headline-large'
  | 'headline-medium' 
  | 'headline-small'
  | 'title-large'
  | 'title-medium'
  | 'title-small'
  | 'label-large'
  | 'label-medium'
  | 'label-small'
  | 'body-large'
  | 'body-medium'
  | 'body-small'
  | 'display-large'
  | 'display-medium';

export interface TypographyProps {
  variant: TypographyVariant;
  children: React.ReactNode;
  className?: string;
  as?: React.ElementType;
  color?: 'primary' | 'secondary' | 'on-surface' | 'on-surface-variant' | 'on-primary' | 'on-secondary';
}

export const getTypographyClasses = (variant: TypographyVariant): string => {
  const baseClasses = 'font-[\'Inter\']';
  
  const variantClasses = {
    'display-large': 'text-display-large font-display', 
    'display-medium': 'text-display-medium font-display',
    'headline-large': 'text-headline-large font-headline',
    'headline-medium': 'text-headline-medium font-headline',
    'headline-small': 'text-headline-small font-headline',
    'title-large': 'text-title-large font-title',
    'title-medium': 'text-title-medium font-title',
    'title-small': 'text-title-small font-title',
    'label-large': 'text-label-large font-label',
    'label-medium': 'text-label-medium font-label',
    'label-small': 'text-label-small font-label',
    'body-large': 'text-body-large font-body',
    'body-medium': 'text-body-medium font-body',
    'body-small': 'text-body-small font-body',
  };

  return `${baseClasses} ${variantClasses[variant]}`;
};

export const getColorClasses = (color?: string): string => {
  if (!color) return 'text-[--md-sys-color-on-surface]';
  
  const colorClasses = {
    'primary': 'text-[--md-sys-color-primary]',
    'secondary': 'text-[--md-sys-color-secondary]',
    'on-surface': 'text-[--md-sys-color-on-surface]',
    'on-surface-variant': 'text-[--md-sys-color-on-surface-variant]',
    'on-primary': 'text-[--md-sys-color-on-primary]',
    'on-secondary': 'text-[--md-sys-color-on-secondary]',
  };

  return colorClasses[color as keyof typeof colorClasses] || colorClasses['on-surface'];
};

export const Typography: React.FC<TypographyProps> = ({ 
  variant, 
  children, 
  className = '', 
  as = 'div',
  color 
}) => {
  const typographyClasses = getTypographyClasses(variant);
  const colorClasses = getColorClasses(color);
  
  return React.createElement(as, {
    className: `${typographyClasses} ${colorClasses} ${className}`
  }, children);
};

// Convenience components for each typography variant
export const DisplayLarge: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="display-large" {...props} />
);

export const DisplayMedium: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="display-medium" {...props} />
);

export const HeadlineLarge: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="headline-large" {...props} />
);

export const HeadlineMedium: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="headline-medium" {...props} />
);

export const HeadlineSmall: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="headline-small" {...props} />
);

export const TitleLarge: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="title-large" {...props} />
);

export const TitleMedium: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="title-medium" {...props} />
);

export const TitleSmall: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="title-small" {...props} />
);

export const LabelLarge: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="label-large" {...props} />
);

export const LabelMedium: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="label-medium" {...props} />
);

export const LabelSmall: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="label-small" {...props} />
);

export const BodyLarge: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="body-large" {...props} />
);

export const BodyMedium: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="body-medium" {...props} />
);

export const BodySmall: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="body-small" {...props} />
);

// TypographySpec type and TYPOGRAPHY_SPECS object moved from typographyConstants.ts
export interface TypographySpec {
  label: string;
  tag: string;
  size: string;
  weight: string;
  lineHeight: string;
  example: string;
}

export const TYPOGRAPHY_SPECS: Record<string, TypographySpec> = {
  'display-large': {
    label: 'Display Large',
    tag: 'h1',
    size: '44px',
    weight: '500',
    lineHeight: '52px',
    example: 'Display Large Example',
  },
  'display-medium': {
    label: 'Display Medium',
    tag: 'h1',
    size: '36px',
    weight: '500',
    lineHeight: '44px',
    example: 'Display Medium Example',
  },
  'headline-large': {
    label: 'Headline Large',
    tag: 'h2',
    size: '32px',
    weight: '500',
    lineHeight: '40px',
    example: 'Headline Large Example',
  },
  'headline-medium': {
    label: 'Headline Medium',
    tag: 'h2',
    size: '28px',
    weight: '500',
    lineHeight: '36px',
    example: 'Headline Medium Example',
  },
  'headline-small': {
    label: 'Headline Small',
    tag: 'h3',
    size: '24px',
    weight: '500',
    lineHeight: '32px',
    example: 'Headline Small Example',
  },
  'title-large': {
    label: 'Title Large',
    tag: 'h3',
    size: '22px',
    weight: '500',
    lineHeight: '28px',
    example: 'Title Large Example',
  },
  'title-medium': {
    label: 'Title Medium',
    tag: 'h4',
    size: '16px',
    weight: '600',
    lineHeight: '24px',
    example: 'Title Medium Example',
  },
  'title-small': {
    label: 'Title Small',
    tag: 'h5',
    size: '14px',
    weight: '600',
    lineHeight: '20px',
    example: 'Title Small Example',
  },
  'label-large': {
    label: 'Label Large',
    tag: 'h6',
    size: '14px',
    weight: '600',
    lineHeight: '20px',
    example: 'Label Large Example',
  },
  'label-medium': {
    label: 'Label Medium',
    tag: 'span',
    size: '12px',
    weight: '600',
    lineHeight: '16px',
    example: 'Label Medium Example',
  },
  'label-small': {
    label: 'Label Small',
    tag: 'small',
    size: '11px',
    weight: '600',
    lineHeight: '16px',
    example: 'Label Small Example',
  },
  'body-large': {
    label: 'Body Large',
    tag: 'p',
    size: '16px',
    weight: '500',
    lineHeight: '24px',
    example: 'Body Large Example',
  },
  'body-medium': {
    label: 'Body Medium',
    tag: 'p',
    size: '14px',
    weight: '500',
    lineHeight: '20px',
    example: 'Body Medium Example',
  },
  'body-small': {
    label: 'Body Small',
    tag: 'p',
    size: '12px',
    weight: '500',
    lineHeight: '16px',
    example: 'Body Small Example',
  },
}; 

// Re-export MUI Typography for compatibility
export { MuiTypography as TypographyComponent };
export type { MuiTypographyProps as TypographyComponentProps };
