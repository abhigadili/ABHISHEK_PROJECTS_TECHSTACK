import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface LoaderContextType {
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
  showLoader: () => void
  hideLoader: () => void
}

const LoaderContext = createContext<LoaderContextType | undefined>(undefined)

interface LoaderProviderProps {
  children: ReactNode
}

export const LoaderProvider: React.FC<LoaderProviderProps> = ({ children }) => {
  const [isLoading, setIsLoading] = useState<boolean>(false)

  const showLoader = (): void => {
    setIsLoading(true)
  }

  const hideLoader = (): void => {
    setIsLoading(false)
  }

  useEffect(() => {
    // Listen for loader events from httpClient
    const handleShowLoader = () => {
      showLoader()
    }

    const handleHideLoader = () => {
      hideLoader()
    }

    window.addEventListener('show-loader', handleShowLoader)
    window.addEventListener('hide-loader', handleHideLoader)

    return () => {
      window.removeEventListener('show-loader', handleShowLoader)
      window.removeEventListener('hide-loader', handleHideLoader)
    }
  }, [])

  const value: LoaderContextType = {
    isLoading,
    setIsLoading,
    showLoader,
    hideLoader,
  }

  return (
    <LoaderContext.Provider value={value}>
      {children}
    </LoaderContext.Provider>
  )
}

export const useLoader = (): LoaderContextType => {
  const context = useContext(LoaderContext)
  if (context === undefined) {
    throw new Error('useLoader must be used within a LoaderProvider')
  }
  return context
}
