import { ListItem, ListItemAvatar, ListItemIcon, ListItemSecondaryAction, ListItemText, List as MuiList, type ListProps as MuiListProps } from '@mui/material';
import React from 'react';

export interface ListItemData {
  id?: string;
  primary: string;
  secondary?: string;
  disabled?: boolean;
  icon?: React.ComponentType<any>;
  avatar?: React.ReactNode;
  action?: React.ReactNode;
  onClick?: () => void;
  className?: string;
  selectable?: boolean;
}

export interface ListProps extends MuiListProps {
  items: ListItemData[];
  className?: string;
  variant?: 'single-line' | 'two-line' | 'with-icons' | 'with-actions';
  dense?: boolean;
  disablePadding?: boolean;
  role?: string;
  'aria-label'?: string;
  selectable?: boolean;
}

export const List: React.FC<ListProps> = ({
  items,
  className = '',
  dense = false,
  disablePadding = false,
  role,
  'aria-label': ariaLabel,
  selectable = false,
  ...props
}) => {
  const [focusedIndex, setFocusedIndex] = React.useState<number>(-1);

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (!selectable) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        const nextIndex = (index + 1) % items.length;
        setFocusedIndex(nextIndex);
        // Focus the next item's checkbox if it exists
        const nextCheckbox = document.querySelector(`[data-list-item="${nextIndex}"] input[type="checkbox"]`) as HTMLInputElement;
        if (nextCheckbox) {
          nextCheckbox.focus();
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        const prevIndex = index === 0 ? items.length - 1 : index - 1;
        setFocusedIndex(prevIndex);
        // Focus the previous item's checkbox if it exists
        const prevCheckbox = document.querySelector(`[data-list-item="${prevIndex}"] input[type="checkbox"]`) as HTMLInputElement;
        if (prevCheckbox) {
          prevCheckbox.focus();
        }
        break;
      case ' ':
      case 'Enter':
        if (items[index].onClick) {
          event.preventDefault();
          items[index].onClick!();
        }
        break;
    }
  };

  return (
    <MuiList
      className={`!p-0 divide-y divide-[--md-sys-color-outline-variant] ${className}`}
      dense={dense}
      disablePadding={disablePadding}
      role={role}
      aria-label={ariaLabel}
      {...props}
    >
      {items.map((item, idx) => {
        const Icon = item.icon;

        return (
          <ListItem
            key={item.id || idx}
            data-list-item={idx}
            className={`group py-3 px-4 hover:!text-[--md-sys-color-on-primary-container] hover:!bg-[--md-sys-color-primary-container] transition-colors duration-200 ${item.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
              } ${item.className || ''}`}
            onClick={item.disabled ? undefined : item.onClick}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            tabIndex={selectable ? 0 : undefined}
            role={selectable ? 'option' : undefined}
            aria-selected={selectable ? item.selectable : undefined}
          >
            {item.avatar && (
              <ListItemAvatar>
                {item.avatar}
              </ListItemAvatar>
            )}

            {Icon && !item.avatar && (
              <ListItemIcon>
                <Icon className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
              </ListItemIcon>
            )}

            <ListItemText
              primary={
                <span className="font-medium">
                  {item.primary}
                </span>
              }
              secondary={
                item.secondary && (
                  <span className="text-sm group-hover:!text-[--md-sys-color-on-primary-container]">
                    {item.secondary}
                  </span>
                )
              }
            />

            {item.action && (
              <ListItemSecondaryAction
                onClick={(e) => e.stopPropagation()}
              >
                {item.action}
              </ListItemSecondaryAction>
            )}
          </ListItem>
        );
      })}
    </MuiList>
  );
}; 
// Re-export components from @mui/material for convenience
export { ListItemIcon, ListItemText } from '@mui/material';