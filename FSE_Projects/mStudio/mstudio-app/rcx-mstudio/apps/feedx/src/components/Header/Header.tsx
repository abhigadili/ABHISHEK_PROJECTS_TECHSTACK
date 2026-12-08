import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Header.css';
import { Button, Menu } from '@lm-org/rds';
import { useAuth } from '../../hooks/useAuth';
import { useUtils } from '../../services/utils/useUtils';
import { useSelector } from 'react-redux';
import { Avatar } from '@lm-org/rds';
import { ChevronDown, LogOutIcon, SquareUser } from 'lucide-react';
import { Menu as MenuIcon } from 'lucide-react';
import logo from '../../assets/logo.svg';
import { useAppNavigate } from '@/hooks/useAppNavigate';

interface HeaderProps {
  toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [profileData, setProfileData] = useState({
    orgName: '',
    loggedAs: '',
    profileImgText: '',
  });
  const navigate = useAppNavigate();
  const { logoutUser } = useAuth();
  const { getUserName, getSidebarState, setSidebarState } = useUtils();
  const tokenValue = useSelector((state: any) => state.auth?.token);

  useEffect(() => {
    // Get user profile information
    const result = getUserName(
      sessionStorage.getItem('oktaEnabled') || 'false'
    );
    if (result && Object.keys(result).length) {
      setProfileData({
        orgName: result.orgName,
        loggedAs: result.loggedAs,
        profileImgText: result.profileImgText,
      });
    }
  }, [getUserName, tokenValue]);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    if (!getSidebarState()) {
      toggleSidebar();
      setSidebarState(true);
    }
    logoutUser();
  };

  const handleProfileClick = () => {
    handleMenuClose();
    navigate('/user-profile');
  };

  return (
    <div className="toolbar">
      <Button onClick={toggleSidebar} size="icon" variant="outlined">
        <MenuIcon />
      </Button>
      <img src={logo} className="ml-4" alt="ReactorCX Logo" />
      <div className="flex-1"></div>

      <div
        className="flex items-center cursor-pointer"
        onClick={handleMenuOpen}
      >
        <Avatar
          size="sm"
          sx={{
            height: 36,
            width: 36,
            color: '#1d2939',
            bgcolor: '#f2f4f7',
            fontSize: 14,
            fontWeight: 'bold',
            marginRight: '8px',
          }}
        >
          {profileData.profileImgText}
        </Avatar>
        <div className="profile-name">
          {profileData.orgName}
          <br />
          <span className="profile-order">{profileData.loggedAs}</span>
        </div>
        <ChevronDown />
      </div>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        disableScrollLock={true}
        options={[
          {
            label: 'My Profile',
            value: 'profile',
            onClick: handleProfileClick,
            leftIcon: <SquareUser className="w-5 h-5"/>,
          },
          {
            label: 'Logout',
            value: 'logout',
            onClick: handleLogout,
            leftIcon: <LogOutIcon className="w-5 h-5"/>,
          },
        ]}
      />
    </div>
  );
};

export default Header;
