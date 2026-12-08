// SnackbarContext.tsx
import React, { createContext, useState, useContext, useCallback, ReactNode } from 'react';
import { Snackbar } from './Snackbar';

export type SnackbarType = 'success' | 'error' | 'info' | 'warning';
export type VerticalPosition = 'top' | 'bottom';
export type HorizontalPosition = 'left' | 'center' | 'right';

export interface SnackbarPosition {
  vertical: VerticalPosition;
  horizontal: HorizontalPosition;
}

export interface SnackbarOptions {
  type: SnackbarType;
  position?: SnackbarPosition;
  duration?: number;
}

interface SnackbarMessage {
  id: string;
  message: string;
  type: SnackbarType;
  position: SnackbarPosition;
  duration: number;
}

interface SnackbarContextType {
  showSnackbar: (message: string, options: SnackbarOptions) => void;
  successAlert: (message: string, options?: SnackbarOptions) => void;
  errorAlert: (message: string, options?: SnackbarOptions) => void;
  infoAlert: (message: string, options?: SnackbarOptions) => void;
  warningAlert: (message: string, options?: SnackbarOptions) => void;
}

const defaultPosition: SnackbarPosition = {
  vertical: 'bottom',
  horizontal: 'center',
};

const SnackbarContext = createContext<SnackbarContextType | undefined>(undefined);

export const useSnackbar = (): SnackbarContextType => {
  const context = useContext(SnackbarContext);
  if (!context) {
    throw new Error('useSnackbar must be used within a SnackbarProvider');
  }
  return context;
};

interface SnackbarProviderProps {
  children: ReactNode;
  defaultPosition?: SnackbarPosition;
  defaultDuration?: number;
}

export const SnackbarProvider: React.FC<SnackbarProviderProps> = ({
  children,
  defaultPosition = { vertical: 'bottom', horizontal: 'center' },
  defaultDuration = 5000,
}) => {
  const [snackbars, setSnackbars] = useState<SnackbarMessage[]>([]);

  const showSnackbar = useCallback((message: string, options: SnackbarOptions) => {
    const id = Math.random().toString(36).substring(2, 9);
    const position = options?.position || defaultPosition;
    const duration = options?.duration || defaultDuration;
    
    setSnackbars((prev) => [
    //   ...prev,
      { id, message, type: options?.type, position, duration },
    ]);
    
    // Auto-remove snackbar after specified duration
    setTimeout(() => {
      setSnackbars((prev) => prev.filter((snackbar) => snackbar.id !== id));
    }, duration);
  }, [defaultPosition, defaultDuration]);

  const removeSnackbar = useCallback((id: string) => {
    setSnackbars((prev) => prev.filter((snackbar) => snackbar.id !== id));
  }, []);

  // Group snackbars by position
  const groupedSnackbars = snackbars.reduce<Record<string, SnackbarMessage[]>>((acc, snackbar) => {
    const positionKey = `${snackbar.position.vertical}-${snackbar.position.horizontal}`;
    if (!acc[positionKey]) {
      acc[positionKey] = [];
    }
    acc[positionKey].push(snackbar);
    return acc;
  }, {});

  const successAlert = (message: string, options: SnackbarOptions = {type : 'success'}) =>{
    showSnackbar(message, options);
  };
  const errorAlert = (message: string, options: SnackbarOptions = {type : 'error'}) =>{
    showSnackbar(message, options);
  };
  const infoAlert = (message: string, options: SnackbarOptions = {type : 'info'}) =>{
    showSnackbar(message, options);
  };
  const warningAlert = (message: string, options: SnackbarOptions = {type : 'warning'}) =>{
    showSnackbar(message, options);
  };

  return (
    <SnackbarContext.Provider value={{ showSnackbar, successAlert, infoAlert, warningAlert, errorAlert }}>
      {children}
      
      {/* Render snackbars for each position group */}
      {Object.entries(groupedSnackbars).map(([positionKey, snackbarsInPosition]) => {
        const [vertical, horizontal] = positionKey.split('-') as [VerticalPosition, HorizontalPosition];
        
        return (
          <div
            key={positionKey}
            className={`
              fixed z-50 flex flex-col gap-2 p-4 pointer-events-none
              ${vertical === 'top' ? 'top-0' : 'bottom-0'}
              ${horizontal === 'left' ? 'left-0 items-start' : 
                horizontal === 'right' ? 'right-0 items-end' : 
                'left-1/2 -translate-x-1/2 items-center'}
            `}
          >
            {snackbarsInPosition.map((snackbar) => (
              <Snackbar
                key={snackbar.id}
                message={snackbar.message}
                type={snackbar.type}
                onClose={() => removeSnackbar(snackbar.id)}
                duration={snackbar.duration}
              />
            ))}
          </div>
        );
      })}
    </SnackbarContext.Provider>
  );
};


// import React, { createContext, useState, useContext, useCallback, ReactNode } from 'react';
// import { Snackbar } from './Snackbar';

// type SnackbarType = 'success' | 'error' | 'info' | 'warning';

// interface SnackbarMessage {
//   id: string;
//   message: string;
//   type: SnackbarType;
// }

// interface SnackbarContextType {
//   showSnackbar: (message: string, type: SnackbarType) => void;
// }

// const SnackbarContext = createContext<SnackbarContextType | undefined>(undefined);

// export const useSnackbar = (): SnackbarContextType => {
//   const context = useContext(SnackbarContext);
//   if (!context) {
//     throw new Error('useSnackbar must be used within a SnackbarProvider');
//   }
//   return context;
// };

// interface SnackbarProviderProps {
//   children: ReactNode;
// }

// export const SnackbarProvider: React.FC<SnackbarProviderProps> = ({ children }) => {
//   const [snackbars, setSnackbars] = useState<SnackbarMessage[]>([]);

//   const showSnackbar = useCallback((message: string, type: SnackbarType) => {
//     const id = Math.random().toString(36).substring(2, 9);
//     setSnackbars((prev) => [...prev, { id, message, type }]);
    
//     // Auto-remove snackbar after 5 seconds
//     setTimeout(() => {
//       setSnackbars((prev) => prev.filter((snackbar) => snackbar.id !== id));
//     }, 5000);
//   }, []);

//   const removeSnackbar = useCallback((id: string) => {
//     setSnackbars((prev) => prev.filter((snackbar) => snackbar.id !== id));
//   }, []);

//   return (
//     <SnackbarContext.Provider value={{ showSnackbar }}>
//       {children}
//       <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2">
//         {snackbars.map((snackbar) => (
//           <Snackbar
//             key={snackbar.id}
//             message={snackbar.message}
//             type={snackbar.type}
//             onClose={() => removeSnackbar(snackbar.id)}
//           />
//         ))}
//       </div>
//     </SnackbarContext.Provider>
//   );
// };