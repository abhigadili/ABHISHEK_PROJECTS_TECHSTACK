import { ChevronRightIcon, ChevronLeftIcon } from '@heroicons/react/24/outline';
import { List, ListItem, ListItemText, Button, Paper } from '@mui/material';
import React from 'react';

// NOTE: If you do not have a TransferList in MUI, you may need to use List, ListItem, and Button from @mui/material to compose it, but always use MUI as the base.

export interface TransferListProps {
  left: string[];
  right: string[];
  onChange: (left: string[], right: string[]) => void;
  className?: string;
}

// Placeholder: If mui-transfer-list is not available, you must use MUI List/ListItem/Button to build this, but always with MUI as the base.
export const TransferList: React.FC<TransferListProps> = ({ left, right, onChange, className = '' }) => {
  const [checked, setChecked] = React.useState<string[]>([]);

  const handleToggle = (value: string) => {
    const currentIndex = checked.indexOf(value);
    const newChecked = [...checked];

    if (currentIndex === -1) {
      newChecked.push(value);
    } else {
      newChecked.splice(currentIndex, 1);
    }

    setChecked(newChecked);
  };

  const handleMoveRight = () => {
    const newLeft = left.filter(item => !checked.includes(item));
    const newRight = [...right, ...checked];
    setChecked([]);
    onChange(newLeft, newRight);
  };

  const handleMoveLeft = () => {
    const newRight = right.filter(item => !checked.includes(item));
    const newLeft = [...left, ...checked];
    setChecked([]);
    onChange(newLeft, newRight);
  };

  const customList = (items: string[], title: string) => (
    <Paper className="w-[250px] h-[300px] overflow-auto bg-rds-surface-container">
      <div className="p-2 text-title-medium font-title text-rds-on-surface border-b border-rds-outline">
        {title}
      </div>
      <List dense component="div" role="list" className="p-2">
        {items.map((value) => {
          const labelId = `transfer-list-item-${value}-label`;
          return (
            <ListItem
              key={value}
              role="listitem"
              component="div"
              onClick={() => handleToggle(value)}
              className={`mb-1 rounded-[4px] cursor-pointer ${
                checked.includes(value) 
                  ? 'bg-rds-primary-container text-rds-on-primary-container' 
                  : 'hover:bg-rds-surface-container-high'
              }`}
            >
              <ListItemText 
                id={labelId} 
                primary={value}
                className="text-body-medium font-body"
              />
            </ListItem>
          );
        })}
      </List>
    </Paper>
  );

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      {customList(left, 'Choices')}
      <div className="flex flex-col gap-2">
        <Button
          variant="contained"
          size="small"
          onClick={handleMoveRight}
          disabled={checked.filter(item => left.includes(item)).length === 0}
          className="bg-rds-primary text-rds-on-primary hover:bg-rds-primary-hover"
        >
          <ChevronRightIcon className="w-5 h-5" />
        </Button>
        <Button
          variant="contained"
          size="small"
          onClick={handleMoveLeft}
          disabled={checked.filter(item => right.includes(item)).length === 0}
          className="bg-rds-primary text-rds-on-primary hover:bg-rds-primary-hover"
        >
          <ChevronLeftIcon className="w-5 h-5" />
        </Button>
      </div>
      {customList(right, 'Chosen')}
    </div>
  );
}; 