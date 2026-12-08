import React, { ReactNode } from 'react';
import { DrawerProvider, DrawerPosition, DrawerMode } from '@/context/DrawerContext';

interface MatDrawerContainerProps {
  children: ReactNode;
  initialPosition?: DrawerPosition;
  initialMode?: DrawerMode;
  initialWidth?: number;
  initialOpen?: boolean;
  className?: string;
}

const MatDrawerContainer: React.FC<MatDrawerContainerProps> = ({
  children,
  initialPosition = 'start',
  initialMode = 'over',
  initialWidth = 256,
  initialOpen = false,
  className = '',
}) => {
  return (
    <DrawerProvider
      initialPosition={initialPosition}
      initialMode={initialMode}
      initialWidth={initialWidth}
      initialOpen={initialOpen}
    >
      <div className={`relative h-full w-full overflow-hidden ${className}`}>
        {children}
      </div>
    </DrawerProvider>
  );
};

export default MatDrawerContainer;