import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';

interface NoDataProps {
  children: ReactNode;
}

const NoData = ({ children }: NoDataProps) => {
  return (
    <Box sx={{ textAlign: 'center', py: 4 }}>
      <Typography variant="body1">{children}</Typography>
    </Box>
  );
};

export default NoData;