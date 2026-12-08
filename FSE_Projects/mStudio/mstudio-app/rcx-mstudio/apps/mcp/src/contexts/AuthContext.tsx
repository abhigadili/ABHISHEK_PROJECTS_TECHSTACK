import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { getRestUrl } from '@rcx-mstudio/shared-utils'

interface AuthContextType {
  isLoggedIn: () => boolean
  fetchGraphApiUrl: () => void
  user: any | null
  setUser: (user: any) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null)
  const [graphApiUrl, setGraphApiUrl] = useState<string>('')
  const [mode, setMode] = useState<string>('')

  const isLoggedIn = (): boolean => {
    // Check if user is logged in based on session storage or user state
    const token = sessionStorage.getItem('token')
    const accessToken = sessionStorage.getItem('accessToken')
    return !!(token || accessToken || user)
  }

  const fetchGraphApiUrl = async (): Promise<void> => {
    try {
      const url = getRestUrl() + '/streaks-api';
      setGraphApiUrl(url)
      console.log('GraphQL API URL:', url)
    } catch (error) {
      console.error('Failed to fetch GraphQL API URL:', error)
    }
  }

  const logout = (): void => {
    // Clear all session data
    sessionStorage.clear()
    localStorage.removeItem('refreshToken')
    setUser(null)
    setGraphApiUrl('')
    setMode('')
  }

  useEffect(() => {
    // Listen for logout events from httpClient interceptor
    const handleLogoutUser = (event: CustomEvent) => {
      const { message } = event.detail
      if (message) {
        // Show error message if provided
        window.dispatchEvent(new CustomEvent('alert-error', { detail: { message } }))
      }
      logout()
      // Redirect to login
      window.location.href = '/login'
    }

    window.addEventListener('logout-user', handleLogoutUser as EventListener)

    return () => {
      window.removeEventListener('logout-user', handleLogoutUser as EventListener)
    }
  }, [])

  const value: AuthContextType = {
    isLoggedIn,
    fetchGraphApiUrl,
    user,
    setUser,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
