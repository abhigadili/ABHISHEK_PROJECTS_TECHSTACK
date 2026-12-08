import React, { ReactNode, useMemo } from 'react';
import { useDrawer, DrawerPosition, DrawerMode } from '@/context/DrawerContext';

interface MatDrawerProps {
  children: ReactNode;
  position?: DrawerPosition;
  mode?: DrawerMode;
  className?: string;
  backdropClassName?: string;
}

const MatDrawer: React.FC<MatDrawerProps> = ({
  children,
  className = '',
  backdropClassName = '',
}) => {
  const { isOpen, position, mode, width, close } = useDrawer();

  const positionClasses = useMemo(() => {
    return position === 'start'
      ? 'left-0 transform -translate-x-full'
      : 'right-0 transform translate-x-full';
  }, [position]);

  const drawerStyles = useMemo(() => {
    return {
      width: `${width}px`,
      transform: isOpen ? 'translateX(0)' : undefined,
    };
  }, [isOpen, width]);

  const backdropClassNames = useMemo(() => {
    const baseClasses = 'fixed inset-0 bg-black/50 z-10 transition-opacity duration-300';
    const visibilityClasses = isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none';
    return `${baseClasses} ${visibilityClasses} ${backdropClassName}`;
  }, [isOpen, backdropClassName]);

  const drawerClassNames = useMemo(() => {
    const baseClasses = 'fixed top-0 h-full bg-white shadow-xl z-20 transition-transform duration-300 ease-in-out';
    return `${baseClasses} ${positionClasses} ${className}`;
  }, [positionClasses, className]);

  return (
    <>
      {/* Backdrop - only shown in overlay mode */}
      {mode === 'over' && (
        <div 
          className={backdropClassNames}
          onClick={close}
          aria-hidden="true"
        />
      )}
      
      {/* Drawer */}
      <div
        className={drawerClassNames}
        style={drawerStyles}
        role="navigation"
        aria-modal="true"
        aria-hidden={!isOpen}
      >
        {children}
      </div>
    </>
  );
};

export default MatDrawer;