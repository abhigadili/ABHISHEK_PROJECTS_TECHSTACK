import React, { useState, useRef } from 'react';
import { useClickAway } from '../../hooks/useClickAway';

export function Dropdown({ 
  trigger, 
  children,
  align = 'right',
  className = '' 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useClickAway(dropdownRef, () => setIsOpen(false));

  const alignmentClasses = {
    left: 'left-0',
    right: 'right-0',
    center: 'left-1/2 -translate-x-1/2'
  };

  return (
    <div className={`dropdown ${className}`} ref={dropdownRef}>
      <div onClick={() => setIsOpen(!isOpen)}>
        {trigger}
      </div>
      
      {isOpen && (
        <div className={`dropdown-content ${alignmentClasses[align]}`}>
          {children}
        </div>
      )}
    </div>
  );
}

export function DropdownItem({ children, onClick }) {
  return (
    <div className="dropdown-item" onClick={onClick}>
      {children}
    </div>
  );
}