import React from 'react'
import { Box, Typography } from '@lm-org/rds'

const Logout: React.FC = () => {
  return (
    <Box sx={{ textAlign: 'center', padding: 4 }}>
      <Typography {...({ variant: "body1", gutterBottom: true } as any)}>
        Successfully Logged Out from the Application
      </Typography>
      <Typography {...({ variant: "body1" } as any)}>
        click <a href="/int-login">here</a> to re-login
      </Typography>
    </Box>
  )
}

export default Logout

