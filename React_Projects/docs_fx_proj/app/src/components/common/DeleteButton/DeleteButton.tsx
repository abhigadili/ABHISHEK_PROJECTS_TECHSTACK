import React from 'react';
import { Trash2 } from 'lucide-react';

interface DeleteButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  children?: React.ReactNode;
}

const DeleteButton: React.FC<DeleteButtonProps> = ({ 
  onClick, 
  disabled = false, 
  children 
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        flex items-center gap-2 px-3 py-2 rounded-md border
        ${disabled 
          ? 'bg-gray-100 text-gray-400 border-gray-300 cursor-not-allowed' 
          : 'bg-white text-red-600 border-red-600 hover:bg-red-50'
        }
      `}
    >
      <Trash2 
        className={`h-5 w-5 ${disabled ? 'opacity-30' : ''}`} 
        aria-hidden="true" 
      />
      <span className="font-semibold text-sm">{children}</span>
    </button>
  );
};

export default DeleteButton;
