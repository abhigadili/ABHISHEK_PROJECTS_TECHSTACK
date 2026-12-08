import React, { useEffect, useState } from 'react'
import { Box, Typography, Paper } from '@lm-org/rds'

const ErrorPage: React.FC = () => {
  const [error, setError] = useState<string>('Unknown error')

  useEffect(() => {
    // Get error from localStorage (similar to original error.html)
    const oktaError = localStorage.getItem('oktaError')
    if (oktaError) {
      setError(oktaError)
      localStorage.removeItem('oktaError')
    }
  }, [])

  return (
    <Box className="flex justify-center items-center min-h-screen p-4">
      <Paper className="p-8 text-center max-w-[500px] w-full shadow-lg">
        <Typography
          variant="title-large"
          className="text-red-600 mb-4 host-large-title"
        >
          Error
        </Typography>
        <Typography
          variant="body-medium"
          className="break-words whitespace-pre-wrap"
        >
          {error}
        </Typography>
      </Paper>
    </Box>
  )
}

export default ErrorPage
