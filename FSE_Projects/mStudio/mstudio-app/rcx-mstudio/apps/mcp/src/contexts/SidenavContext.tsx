import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface SidenavContextType {
  isOpen: boolean;  
  openSidenav: () => void;
  closeSidenav: () => void;
  toggleSidenav: () => void;
  sidenavContent: React.ReactNode;
  setSidenavContent: (content: React.ReactNode) => void;
  titleOfDrawer: string;
  setTitleOfDrawer: (title: string) => void;
}

const SidenavContext = createContext<SidenavContextType | undefined>(undefined)

interface SidenavProviderProps {
  children: ReactNode
}

export const SidenavProvider: React.FC<SidenavProviderProps> = ({ children }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [sidenavContent, setSidenavContent] = useState<React.ReactNode>(null);
  const [titleOfDrawer, setTitleOfDrawer] = useState<string>('');

  const openSidenav = (): void => {
    setIsOpen(true);
  }

  const closeSidenav = (): void => {
    setIsOpen(false);
    setTitleOfDrawer('');
  }

  const toggleSidenav = (): void => {
    setIsOpen(prev => !prev);
  }

  useEffect(() => {
    // Listen for logout events to close sidenav
    const handleLogoutUser = () => {
      closeSidenav();
    }
    window.addEventListener('logout-user', handleLogoutUser);

    return () => {
      window.removeEventListener('logout-user', handleLogoutUser)
    }
  }, [])

  const value: SidenavContextType = {
    isOpen,
    openSidenav,
    closeSidenav,
    toggleSidenav,
    sidenavContent,
    setSidenavContent,
    titleOfDrawer,
    setTitleOfDrawer
  }

  return (
    <SidenavContext.Provider value={value}>
      {children}
    </SidenavContext.Provider>
  )
}

export const useSidenav = (): SidenavContextType => {
  const context = useContext(SidenavContext)
  if (context === undefined) {
    throw new Error('useSidenav must be used within a SidenavProvider')
  }
  return context
}
