import React, { useState } from 'react';
import { Settings, Code, Zap } from 'lucide-react';
import { Select } from '../ui/Select';

const options = [
  { 
    id: 'option1', 
    label: 'Option 1',
    icon: Settings,
    description: 'This is option 1'
  },
  { 
    id: 'option2', 
    label: 'Option 2',
    icon: Code,
    description: 'This is option 2'
  },
  { 
    id: 'option3', 
    label: 'Option 3',
    icon: Zap,
    description: 'This is option 3'
  }
];

export function SelectExample() {
  const [value, setValue] = useState('');

  return (
    <Select
      label="Example Select"
      value={value}
      options={options}
      onChange={setValue}
      placeholder="Select an option"
      icon={Settings}
    />
  );
}