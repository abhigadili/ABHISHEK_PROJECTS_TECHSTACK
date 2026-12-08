import { AppBar, Box, Container, Toolbar } from '@mui/material';
import Navigation from './Navigation';
import Logo from './Logo';
import UserMenu from './UserMenu';
import LocationSelect from './LocationSelect';

const Header = () => {
  return (
    <AppBar position="fixed" color="default" elevation={1}>
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          <Logo />
          <Navigation />
          <Box sx={{ flexGrow: 0, display: 'flex', alignItems: 'center', gap: 2 }}>
            <LocationSelect />
            <UserMenu />
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Header;