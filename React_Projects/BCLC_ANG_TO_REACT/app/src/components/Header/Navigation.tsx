import { Box } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import HistoryIcon from '@mui/icons-material/History';
import HotelIcon from '@mui/icons-material/Hotel';
import CasinoIcon from '@mui/icons-material/Casino';
import { useTokenDetails } from '@/hooks/useTokenDetails';
import NavItem from './NavItem';

const Navigation = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { openExternalLink } = useTokenDetails();

  const navItems = [
    {
      label: 'Dashboard',
      icon: <DashboardIcon />,
      path: '/dashboard',
    },
    {
      label: 'Rewards',
      icon: <CardGiftcardIcon />,
      path: '/rewards',
    },
    {
      label: 'Activity History',
      icon: <HistoryIcon />,
      path: '/purchase-history',
    },
    {
      label: 'Hotel Booking',
      icon: <HotelIcon />,
      onClick: () => openExternalLink('hotel-booking'),
      external: true,
    },
    {
      label: 'Casino',
      icon: <CasinoIcon />,
      onClick: () => openExternalLink('casino'),
      external: true,
    },
  ];

  return (
    <Box sx={{ flexGrow: 1, display: 'flex', ml: 4 }}>
      {navItems.map((item) => (
        <NavItem
          key={item.label}
          {...item}
          active={pathname === item.path}
          onClick={item.onClick || (() => navigate(item.path!))}
        />
      ))}
    </Box>
  );
};

export default Navigation;