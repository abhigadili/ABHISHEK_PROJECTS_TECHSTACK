import React, { useState, useEffect, useMemo } from 'react'
import { Box, TextField, Button, Typography } from '@lm-org/rds'
import { useAuth } from '../../hooks/useAuth'
import { useAlert } from '../../hooks/useAlert'

interface ChangePasswordProps {
  onClose?: () => void
}

interface ChangePasswordParams {
  email: string | null
  id: string | null
  login: string | null
  oldPassword: string
  password: string
  password2: string
}

const ChangePassword: React.FC<ChangePasswordProps> = ({ onClose }) => {
  const [passwordReset, setPasswordReset] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{
    currentPassword?: string
    newPassword?: string
    confirmPassword?: string
  }>({})
  const [touchedFields, setTouchedFields] = useState<{
    currentPassword?: boolean
    newPassword?: boolean
    confirmPassword?: boolean
  }>({})
  const [isSubmitted, setIsSubmitted] = useState(false)
  const { getUser, changePassword, logoutUser } = useAuth()
  const { errorAlert } = useAlert()

  const handleClose = () => {
    if (onClose) {
      onClose()
    }
  }

  const isNewPasswordSameAsCurrent = (current: string, next: string): boolean => {
    return current === next;
  };

  const passwordsDoNotMatch = (next: string, confirm: string): boolean => {
    return next !== confirm;
  };

  // newMatchesConfirm: sets error on confirmPassword when it doesn't match newPassword
  const newMatchesConfirm = (newPW: string, confirm: string): boolean =>
    newPW !== confirm && newPW !== '' && confirm !== ''

  const validateField = (
    fieldName: 'currentPassword' | 'newPassword' | 'confirmPassword',
    value: string,
    allFieldValues: { currentPassword: string; newPassword: string; confirmPassword: string }
  ) => {
    setFieldErrors(prev => {
      const updated = { ...prev }
      let error: string | undefined

      if (fieldName === 'currentPassword') {
        if (!value) error = 'Password is required'
      } else if (fieldName === 'newPassword') {
        if (!value || isNewPasswordSameAsCurrent(allFieldValues.currentPassword, value)) {
          error = "New Password Can't Be Current Password"
        }
      } else if (fieldName === 'confirmPassword') {
        if (!value || newMatchesConfirm(allFieldValues.newPassword, value)) {
          error = 'Password Do Not Match'
        }
      }

      if (error) {
        updated[fieldName] = error
      } else {
        delete updated[fieldName]
      }

      return updated
    })
  }

  const validateAllFields = () => {
    const errors: typeof fieldErrors = {};

    if (!currentPassword) {
      errors.currentPassword = 'Password is required';
    }

    if (isNewPasswordSameAsCurrent(currentPassword, newPassword)) {
      errors.newPassword = "New Password Can't Be Current Password";
    }

    if (passwordsDoNotMatch(newPassword, confirmPassword)) {
      errors.confirmPassword = 'Password Do Not Match';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };


  const handleChangePassword = async () => {
    // Mark form as submitted and all fields as touched
    setIsSubmitted(true)
    setTouchedFields({
      currentPassword: true,
      newPassword: true,
      confirmPassword: true
    })

    if (!validateAllFields()) {
      return
    }

    const params : ChangePasswordParams= {
      email: getUser('email'),
      id: getUser('_id'),
      login: getUser('login'),
      oldPassword: currentPassword,
      password: newPassword,
      password2: confirmPassword,
    }

    try {
      const response: any = await changePassword(params)
      if (response) {
        setPasswordReset(true)
        setTimeout(() => {
          handleClose()
          logoutUser(true)
        }, 2000)
      }
    } catch (error: any) {
      const errorMsg = error.response.data.message || 'Failed to Change Password!'
      errorAlert(errorMsg)
    }
  }

  const isFormValid = useMemo(() => {
    return (
      currentPassword &&
      newPassword &&
      confirmPassword &&
      !fieldErrors.currentPassword &&
      !fieldErrors.newPassword &&
      !fieldErrors.confirmPassword
    )
  }, [currentPassword, newPassword, confirmPassword, fieldErrors])

  return (
    <Box>
      <Box className="p-6">
        {!passwordReset ? (
          <Box className="flex flex-col gap-4">
            <TextField
              id="current-password-input"
              autoComplete='new-password'
              fullWidth
              label="Enter Current Password"
              type="password"
              value={currentPassword}
              onChange={(e) => {
                const value = e.target.value
                setCurrentPassword(value)
                if (touchedFields.currentPassword || isSubmitted) {
                  validateField('currentPassword', value, {
                    currentPassword: value,
                    newPassword,
                    confirmPassword
                  })
                }
              }}
              onBlur={() => {
                setTouchedFields(prev => ({ ...prev, currentPassword: true }))
                // Validate immediately on blur
                validateField('currentPassword', currentPassword, {
                  currentPassword,
                  newPassword,
                  confirmPassword
                })
              }}
              error={!!fieldErrors.currentPassword}
              errorMessage={fieldErrors.currentPassword || ''}
              required
            />

            <TextField
              id="new-password"
              fullWidth
              label="Enter New Password"
              type="password"
              value={newPassword}
              onChange={(e) => {
                const value = e.target.value
                setNewPassword(value)
                if (touchedFields.newPassword || isSubmitted) {
                  validateField('newPassword', value, {
                    currentPassword,
                    newPassword: value,
                    confirmPassword
                  })
                }
                if (touchedFields.confirmPassword || isSubmitted) {
                  validateField('confirmPassword', confirmPassword, {
                    currentPassword,
                    newPassword: value,
                    confirmPassword
                  })
                }
              }}
              onBlur={() => {
                setTouchedFields(prev => ({ ...prev, newPassword: true }))
                validateField('newPassword', newPassword, {
                  currentPassword,
                  newPassword,
                  confirmPassword
                })
                if (touchedFields.confirmPassword || isSubmitted) {
                  validateField('confirmPassword', confirmPassword, {
                    currentPassword,
                    newPassword,
                    confirmPassword
                  })
                }
              }}
              error={!!fieldErrors.newPassword}
              errorMessage={fieldErrors.newPassword || ''}
              required
            />

            <TextField
              id="confirm-password"
              fullWidth
              label="Confirm New Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                const value = e.target.value
                setConfirmPassword(value)
                if (touchedFields.confirmPassword || isSubmitted) {
                  validateField('confirmPassword', value, {
                    currentPassword,
                    newPassword,
                    confirmPassword: value
                  })
                }
              }}
              onBlur={() => {
                setTouchedFields(prev => ({ ...prev, confirmPassword: true }))
                validateField('confirmPassword', confirmPassword, {
                  currentPassword,
                  newPassword,
                  confirmPassword
                })
              }}
              error={!!fieldErrors.confirmPassword}
              errorMessage={fieldErrors.confirmPassword || ''}
              required
            />

            <Box className="flex justify-end gap-2 mt-4">
              <Button variant="text" onClick={handleClose}>Cancel</Button>
              <Button
                variant="filled"
                onClick={handleChangePassword}
                disabled={!isFormValid}
              >
                <span className="mdi mdi-lock-reset mdi-18px mr-2"></span>
                Change Password
              </Button>
            </Box>
          </Box>
        ) : (
          <Box className="flex flex-col items-center mt-7">
            <span className="mdi mdi-check-circle-outline mdi-48px text-green-600" />
            <Typography variant="title-large" className="m-0 text-green-600 host-large-title">Password Reset Successful</Typography>
            <Typography variant="body-large" className="mt-1">
              You will be logged out automatically, please login again.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default ChangePassword