import { createContext, ReactNode, useContext, useRef, useState } from "react";
import LoadingBar, { LoadingBarRef } from "react-top-loading-bar";
import Toaster from "./Toaster";
import { AppConfig, getAppConfig } from "../services/configService";

interface AppContextProps {
  refresh: boolean;
  setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
  startLoading: () => void;
  completeLoading: () => void;
  showError: (message: string | null) => void;
  appConfig: AppConfig
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [refresh, setRefresh] = useState(false);
  const appConfig = getAppConfig();

  // Progress bar ref and methods
  const loadingBarRef = useRef<LoadingBarRef>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const showError = (message: string | null) => {
    setErrorMessage(message);
    setTimeout(() => setErrorMessage(null), 3000); // Auto-hide after 3 seconds
  };
  const startLoading = () => {
    loadingBarRef.current?.continuousStart();
  };

  const completeLoading = () => {
    loadingBarRef.current?.complete();
  };

  return (
    <AppContext.Provider value={{ refresh, setRefresh, startLoading, completeLoading, showError, appConfig }}>
      <LoadingBar color="#f11946" ref={loadingBarRef} />
      {children}
      {true && <Toaster message={errorMessage} />}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
};
