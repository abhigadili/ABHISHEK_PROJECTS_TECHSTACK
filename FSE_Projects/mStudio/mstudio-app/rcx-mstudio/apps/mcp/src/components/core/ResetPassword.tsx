import React, { useState, useEffect } from 'react'
import { Box, TextField, Button, Typography, Alert } from '@lm-org/rds'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useAlert } from '../../hooks/useAlert'

const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { resetPassword: resetPasswordAPI } = useAuth()
  const { errorAlert } = useAlert()

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [infoMessage, setInfoMessage] = useState<string>('')
  const [token, setToken] = useState<string>('')

  useEffect(() => {
    const tokenParam = searchParams.get('token') || ''
    setToken(tokenParam)
  }, [searchParams])

  useEffect(() => {
    setErrorMessage('')
  }, [newPassword, confirmPassword])

  const onPasswordSubmit = async () => {
    if (!passwordPolicies(newPassword, 3)) {
      setErrorMessage(
        'Invalid password' + '<br>' + 'Your password must be at least nine (9) characters long and ' +
        'contain some combination of at least three (3) of the following classes of characters:' +
        '<ul style="margin-left: 20px;"><li>' + 'lowercase' + '</li><li>' + 'uppercase' + '</li><li>' + 'numeric' + '</li><li>' +
        'special (e.g. $, %, ^, *, [, ], {, }, etc.,)' + '</li></ul>'
      )
      return
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('The two passwords do not match')
      return
    }

    if (!token) {
      setErrorMessage('Invalid token')
      return
    }

    const params = {
      password: newPassword,
      token: token,
      fromMCP: true
    }

    try {
      const response: any = await resetPasswordAPI(params)
      if (response) {
        setInfoMessage(response.message)
      }
    } catch (error: any) {
      const errorMsg = error.errorMessage || 'Failed to Reset Password!'
      setErrorMessage(errorMsg)
      errorAlert(errorMsg)
    }
  }

  const passwordPolicies = (password: string, atLeast: number) => {
    const minLength = 9
    const policies = [/[a-z]/g, /[A-Z]/g, /\d/g, /[@%+'.#^$(-/):-?{}-~!\\^_`\[\]]/g]
    let matchedTimes = 0

    policies.forEach(function (e) {
      if (password.match(e)) {
        matchedTimes++
      }
    })

    if (matchedTimes >= atLeast && password.length >= minLength) {
      return true
    }
    return false
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Box sx={{ flex: '0 0 60%', position: 'relative', background: '#F47B20', opacity: '0.8' }}>
        <Box sx={{ padding: '10%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'flex-start', height: '100%' }}>
          <Typography variant="display-medium" as="h1" className="login-page-title host-medium-font-display">WELCOME TO MEMBER CARE PORTAL</Typography>
        </Box>
      </Box>
      <Box sx={{ flex: '0 0 40%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <Box sx={{ maxWidth: 350, width: '100%', display: 'flex', flexDirection: 'column', gap: 5, padding: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <img src="src/assets/images/reactor_cx_logo.png" alt="ReactorCX Member Portal" style={{ maxWidth: '200px' }} />
          </Box>
          <Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {errorMessage && (
                <Alert variant="filled" sx={{ mb: 2, backgroundColor: 'error.main', color: 'error.contrastText' }}>
                  <small dangerouslySetInnerHTML={{ __html: errorMessage }} />
                </Alert>
              )}
              {infoMessage && (
                <Alert variant="filled" sx={{ mb: 2, backgroundColor: 'info.main', color: 'info.contrastText' }}>
                  <span>{infoMessage}</span>
                </Alert>
              )}
              {!infoMessage && (newPassword || confirmPassword) && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <TextField
                    id="new-password"
                    fullWidth
                    label="New Password"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <TextField
                    id="confirm-password"
                    fullWidth
                    label="Confirm Password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    error={!!errorMessage}
                    helperText={errorMessage ? 'Passwords Do Not Match' : ''}
                  />
                  <Button
                    fullWidth
                    variant="filled"
                    onClick={onPasswordSubmit}
                    disabled={!newPassword || !confirmPassword}
                    sx={{ textTransform: 'uppercase', mt: 2 }}
                  >
                    <span className="mdi mdi-login-variant mdi-18px mr-2"></span>
                    Reset Password
                  </Button>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}

export default ResetPassword

