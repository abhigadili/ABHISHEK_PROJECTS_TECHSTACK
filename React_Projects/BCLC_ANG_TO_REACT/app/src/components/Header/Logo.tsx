import { Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const Logo = () => {
  const navigate = useNavigate();

  return (
    <Box
      component="img"
      src="/assets/bclc-logo.png"
      alt="BCLC Logo"
      sx={{
        width: 100,
        cursor: 'pointer',
      }}
      onClick={() => navigate('/')}
    />
  );
};

export default Logo;