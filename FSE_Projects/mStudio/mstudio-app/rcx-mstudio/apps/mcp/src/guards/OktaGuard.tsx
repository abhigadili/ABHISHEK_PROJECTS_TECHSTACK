import { useAuth } from '@/hooks'
import React, { ReactNode, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'

interface OktaGuardProps {
  children: ReactNode
}

const OktaGuard: React.FC<OktaGuardProps> = ({ children }) => {
  const [isOktaEnabled, setIsOktaEnabled] = useState<boolean | null>(null)
  const [serverInfo, setServerInfo] = useState<any>(null)
  const { fetchServerInfo } = useAuth()

  // Fetch server info only once on mount
  useEffect(() => {
    const checkOktaStatus = async () => {
      try {
        const info = await fetchServerInfo()
        setServerInfo(info)
        
        if (info && info.OKTA_ENABLED === false) {
          setIsOktaEnabled(false)
        } else {
          setIsOktaEnabled(true)
        }
      } catch (error) {
        console.error('Error fetching server info:', error)
        setIsOktaEnabled(true) // Default to enabled on error
      }
    }

    checkOktaStatus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Empty dependency array - only run once on mount

  // Handle Okta redirect only once when enabled
  useEffect(() => {
    if (isOktaEnabled === true && serverInfo) {
      if (serverInfo.OKTA_AUTH_URL && serverInfo.OKTA_CLIENT_ID && serverInfo.OKTA_REDIRECT_URI) {
        window.location.href = 
          `${serverInfo.OKTA_AUTH_URL}?response_type=code&repsonse_mode=query&scope=openid%20profile%20offline_access` +
          `&client_id=${serverInfo.OKTA_CLIENT_ID}&redirect_uri=${serverInfo.OKTA_REDIRECT_URI}&state=test`
      }
    }
  }, [isOktaEnabled, serverInfo]) // Only run when these values change

  // Show loading while checking Okta status
  if (isOktaEnabled === null) {
    return <div>Loading...</div>
  }

  // If Okta is disabled, allow access
  if (isOktaEnabled === false) {
    return <>{children}</>
  }

  // If Okta is enabled, the useEffect above will handle the redirect
  return <div>Redirecting to Okta...</div>
}

export { OktaGuard }
