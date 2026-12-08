import React from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@lm-org/rds';

interface DeleteButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  children?: React.ReactNode;
}

const DeleteButton: React.FC<DeleteButtonProps> = ({
  onClick,
  disabled = false,
  children,
}) => {
  return (
    <Button
      variant="outlined"
      color="error"
      leftIcon={<Trash2 className="w-5 h-5" />}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
    // <Button variant="filled" color="error" leftIcon={<Trash2 className="w-4 h-4" />} disabled={disabled} onClick={onClick}>{children}</Button>
  );
};

export default DeleteButton;
