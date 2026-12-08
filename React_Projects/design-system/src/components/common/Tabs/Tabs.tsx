import React, { useState, useEffect } from 'react';
import { Tabs as MuiTabs, Tab as MuiTab, Box, styled } from '@mui/material';

export interface TabsProps {
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  children: React.ReactNode;
  variant?: 'primary' | 'outlined' | 'elevated' | 'scrollable';
}

const getTabsStyles = (variant: string) => {
  switch (variant) {
    case 'outlined':
      return {
        background: 'var(--md-sys-color-surface)',
        border: '1px solid var(--md-sys-color-outline)',
        borderRadius: '16px',
        minHeight: '48px',
        padding: '4px',
        '& .MuiTabs-indicator': {
          display: 'none',
        },
      };
    case 'elevated':
      return {
        background: 'var(--md-sys-color-surface-container-low)',
        borderRadius: '16px',
        boxShadow: '0px 1px 3px 0px rgba(0, 0, 0, 0.12), 0px 2px 1px 0px rgba(0, 0, 0, 0.08)',
        minHeight: '48px',
        padding: '4px',
        '& .MuiTabs-indicator': {
          display: 'none',
        },
      };
    case 'scrollable':
      return {
        borderBottom: '1px solid var(--md-sys-color-outline-variant)',
        minHeight: '48px',
        '& .MuiTabs-scrollButtons': {
          color: 'var(--md-sys-color-on-surface-variant)',
        },
        '& .MuiTabs-indicator': {
          backgroundColor: 'var(--md-sys-color-primary)',
          height: '2px',
          borderRadius: '2px',
        },
      };
    default:
      return {
        borderBottom: '1px solid var(--md-sys-color-outline-variant)',
        minHeight: '48px',
        '& .MuiTabs-indicator': {
          backgroundColor: 'var(--md-sys-color-primary)',
          height: '2px',
          borderRadius: '2px',
        },
      };
  }
};

const StyledTabs = styled(MuiTabs, {
  shouldForwardProp: (prop) => prop !== 'variant',
})<{ variant?: string }>(
  ({ variant = 'primary' }) => ({
    ...getTabsStyles(variant),
    '& .MuiTabs-flexContainer': {
      gap: '8px',
    },
  })
);

const getTabStyles = (variant: string) => {
  const baseStyles = {
    textTransform: 'none' as const,
    fontWeight: 500,
    fontSize: '0.875rem',
    lineHeight: '1.25rem',
    letterSpacing: '0.1px',
    padding: '0 16px',
    minHeight: '40px',
    color: 'var(--md-sys-color-on-surface-variant)',
    transition: 'all 0.2s ease-in-out',
    '&:hover': {
      color: 'var(--md-sys-color-on-surface)',
      backgroundColor: 'var(--md-sys-color-surface-container-highest)',
    },
    '&:focus-visible': {
      outline: '2px solid var(--md-sys-color-primary)',
      outlineOffset: '2px',
    },
    '&.Mui-selected': {
      color: 'var(--md-sys-color-primary)',
      fontWeight: 600,
    },
  };

  switch (variant) {
    case 'outlined':
    case 'elevated':
      return {
        ...baseStyles,
        borderRadius: '20px',
        '&.Mui-selected': {
          ...baseStyles['&.Mui-selected'],
          backgroundColor: 'var(--md-sys-color-secondary-container)',
          color: 'var(--md-sys-color-on-secondary-container)',
        },
      };
    default:
      return baseStyles;
  }
};

const StyledTab = styled(MuiTab, {
  shouldForwardProp: (prop) => prop !== 'variant',
})<{ variant?: string }>(
  ({ variant = 'primary' }) => getTabStyles(variant)
);

// Type guard for ReactElement with children
function isReactElementWithChildren(child: any): child is React.ReactElement<{ children: React.ReactNode }> {
  return (
    React.isValidElement(child) &&
    typeof (child as React.ReactElement<{ children: React.ReactNode }>).props === 'object' &&
    (child as React.ReactElement<{ children: React.ReactNode }>).props !== null &&
    'children' in (child as React.ReactElement<{ children: React.ReactNode }>).props
  );
}

export const TabsList: React.FC<TabsListProps> = ({ className = '', children }) => {
  return (
    <div className={className}>
      {children}
    </div>
  );
};

export const TabsTrigger: React.FC<TabsTriggerProps> = ({ value, className = '', children, variant }) => {
  return (
    <StyledTab
      value={value}
      className={className}
      variant={variant}
      label={children}
    />
  );
};

export const TabsContent: React.FC<TabsContentProps> = ({ value, className = '', children }) => {
  return (
    <div 
      className={`mt-6 transition-all duration-200 ease-in-out ${className}`} 
      role="tabpanel"
      hidden={false}
    >
      {children}
    </div>
  );
};

export const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(
  ({ defaultValue, value, onValueChange, className = '', children, variant = 'primary' }, ref) => {
    const [selectedTab, setSelectedTab] = useState(value || defaultValue || '');

    useEffect(() => {
      if (value !== undefined) {
        setSelectedTab(value);
      }
    }, [value]);

    const handleTabChange = (_: React.SyntheticEvent, newValue: string) => {
      if (value === undefined) {
        setSelectedTab(newValue);
      }
      onValueChange?.(newValue);
    };

    // Filter children to get only TabsTrigger components, including those inside TabsList
    const tabTriggers: React.ReactElement[] = [];
    React.Children.forEach(children, (child) => {
      if (React.isValidElement(child)) {
        if (child.type === TabsTrigger) {
          tabTriggers.push(child);
        } else if (child.type === TabsList) {
          const listChild = child as React.ReactElement<TabsListProps>;
          React.Children.forEach(listChild.props.children, (nested) => {
            if (React.isValidElement(nested) && nested.type === TabsTrigger) {
              tabTriggers.push(nested);
            }
          });
        }
      }
    });

    // Filter children to get only TabsContent components
    const tabContents = React.Children.toArray(children).filter(
      (child) => React.isValidElement(child) && child.type === TabsContent
    );

    return (
      <div ref={ref} className={className}>
        <StyledTabs
          value={selectedTab}
          onChange={handleTabChange}
          aria-label="tabs"
          variant={variant === 'scrollable' ? 'scrollable' : 'standard'}
          scrollButtons={variant === 'scrollable' ? 'auto' : undefined}
          allowScrollButtonsMobile={variant === 'scrollable'}
        >
          {React.Children.map(tabTriggers, (child) => {
            if (React.isValidElement(child)) {
              const triggerChild = child as React.ReactElement<TabsTriggerProps>;
              return React.cloneElement(triggerChild, {
                value: triggerChild.props.value,
                variant,
              });
            }
            return child;
          })}
        </StyledTabs>
        {React.Children.map(tabContents, (child) => {
          if (React.isValidElement(child)) {
            const contentChild = child as React.ReactElement<TabsContentProps>;
            if (contentChild.props.value === selectedTab) {
              return contentChild;
            }
          }
          return null;
        })}
      </div>
    );
  }
);

Tabs.displayName = "Tabs";

export interface TabsListProps {
  className?: string;
  children: React.ReactNode;
}

export interface TabsTriggerProps {
  value: string;
  className?: string;
  children: React.ReactNode;
  variant?: string;
}

export interface TabsContentProps {
  value: string;
  className?: string;
  children: React.ReactNode;
}