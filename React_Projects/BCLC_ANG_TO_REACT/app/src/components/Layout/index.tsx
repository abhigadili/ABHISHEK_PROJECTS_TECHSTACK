import { Outlet } from 'react-router-dom';
import Header from '../Header';
import { Box } from '@mui/material';

const Layout = () => {
  return (
    <>
      <Header />
      <Box component="main" sx={{ marginTop: '70px' }}>
        <Outlet />
      </Box>
    </>
  );
};

export default Layout;