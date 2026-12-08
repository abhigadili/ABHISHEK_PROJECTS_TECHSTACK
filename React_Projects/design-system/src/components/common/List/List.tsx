import React from 'react';
import { List as MuiList, ListItem, ListItemText, type ListProps as MuiListProps } from '@mui/material';

export interface ListProps extends MuiListProps {
  items: { primary: string; secondary?: string; disabled?: boolean }[];
  className?: string;
}

export const List: React.FC<ListProps> = ({ items, className = '', ...props }) => {
  return (
    <MuiList className={`divide-y divide-outline-variant ${className}`} {...props}>
      {items.map((item, idx) => (
        <ListItem
          key={idx}
          className={`py-3 px-4 hover:bg-surface-container-high transition-colors duration-200 ${item.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <ListItemText
            primary={
              <span className="text-body-large font-body text-on-surface">
                {item.primary}
              </span>
            }
            secondary={
              item.secondary && (
                <span className="text-label-small font-label text-on-surface-variant">
                  {item.secondary}
                </span>
              )
            }
          />
        </ListItem>
      ))}
    </MuiList>
  );
}; 