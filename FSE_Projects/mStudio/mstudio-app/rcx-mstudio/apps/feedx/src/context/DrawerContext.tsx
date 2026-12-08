import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react';

export type DrawerPosition = 'start' | 'end';
export type DrawerMode = 'over' | 'push';

interface DrawerContextType {
  isOpen: boolean;
  position: DrawerPosition;
  mode: DrawerMode;
  width: number;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

const DrawerContext = createContext<DrawerContextType | undefined>(undefined);

interface DrawerProviderProps {
  children: ReactNode;
  initialPosition?: DrawerPosition;
  initialMode?: DrawerMode;
  initialWidth?: number;
  initialOpen?: boolean;
}

export const DrawerProvider: React.FC<DrawerProviderProps> = ({
  children,
  initialPosition = 'start',
  initialMode = 'over',
  initialWidth = 256,
  initialOpen = false,
}) => {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [position] = useState<DrawerPosition>(initialPosition);
  const [mode] = useState<DrawerMode>(initialMode);
  const [width] = useState(initialWidth);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen(prev => !prev), []);

  return (
    <DrawerContext.Provider
      value={{
        isOpen,
        position,
        mode,
        width,
        open,
        close,
        toggle,
      }}
    >
      {children}
    </DrawerContext.Provider>
  );
};

export const useDrawer = (): DrawerContextType => {
  const context = useContext(DrawerContext);
  if (!context) {
    throw new Error('useDrawer must be used within a DrawerProvider');
  }
  return context;
};
