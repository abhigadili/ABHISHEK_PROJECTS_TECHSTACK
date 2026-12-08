import React, { ReactNode, useMemo } from 'react';
import { useDrawer } from '@/context/DrawerContext';

interface MatDrawerContentProps {
  children: ReactNode;
  className?: string;
}

const MatDrawerContent: React.FC<MatDrawerContentProps> = ({
  children,
  className = '',
}) => {
  const { isOpen, position, mode, width } = useDrawer();

  const contentStyles = useMemo(() => {
    // Only adjust content if in push mode and drawer is open
    if (mode === 'push' && isOpen) {
      const transform = position === 'start' 
        ? `translateX(${width}px)` 
        : `translateX(-${width}px)`;
      return { transform };
    }
    return {};
  }, [isOpen, position, mode, width]);

  const contentClassNames = useMemo(() => {
    const baseClasses = 'relative h-full w-full overflow-auto transition-transform duration-300 ease-in-out';
    return `${baseClasses} ${className}`;
  }, [className]);

  return (
    <div className={contentClassNames} style={contentStyles}>
      {children}
    </div>
  );
};

export default MatDrawerContent;