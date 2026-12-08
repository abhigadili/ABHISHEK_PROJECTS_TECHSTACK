import React, { useEffect } from 'react'
import { Box, Typography, ProgressIndicator } from '@lm-org/rds'
import { useNavigate } from 'react-router-dom'

const StubPage: React.FC = () => {
  const navigate = useNavigate()

  useEffect(() => {
    // Handle URL parameters similar to original stub.html
    const params = new URLSearchParams(window.location.search)
    const error = params.get('error')
    
    if (!error) {
      // Store session data
      sessionStorage.setItem('token', params.get('token') || '')
      sessionStorage.setItem('accessToken', params.get('accessToken') || '')
      sessionStorage.setItem('idtoken', params.get('idtoken') || '')
      sessionStorage.setItem('RCX_username', params.get('username') || '')
      sessionStorage.setItem('version', params.get('version') || '')
      sessionStorage.setItem('build', params.get('build') || '')
      sessionStorage.setItem('uiVersion', params.get('uiVersion') || '')
      sessionStorage.setItem('uiBuild', params.get('uiBuild') || '')
      sessionStorage.setItem('org', params.get('orgName') || '')
      sessionStorage.setItem('oktaEnabled', 'true')
      sessionStorage.setItem('tokenTypeForCrud', params.get('tokenTypeForCrud') || '')
      localStorage.setItem('refreshToken', params.get('refreshToken') || '')
      
      // Redirect to home
      navigate('/')
    } else {
      // Store error and redirect to error page
      localStorage.setItem('oktaError', error)
      navigate('/error')
    }
  }, [navigate])

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        gap: 2,
      }}
    >
      <ProgressIndicator
        type="circular"
        size="md"
        showLabel={false}
        color="primary"
      />
      <Typography variant="title-large" className="host-large-title">
        SSO Login Successful!
      </Typography>
      <Typography variant="body-medium" color="on-surface-variant">
        Processing authentication...
      </Typography>
    </Box>
  )
}

export default StubPage
