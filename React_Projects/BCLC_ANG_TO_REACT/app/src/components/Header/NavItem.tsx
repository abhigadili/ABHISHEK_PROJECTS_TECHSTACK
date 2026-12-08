import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

interface NavItemProps {
  label: string;
  icon: ReactNode;
  active?: boolean;
  external?: boolean;
  onClick: () => void;
}

const NavItem = ({ label, icon, active, external, onClick }: NavItemProps) => {
  return (
    <Box
      onClick={onClick}
      sx={{
        px: 3,
        py: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        cursor: 'pointer',
        borderBottom: (theme) =>
          active ? `3px solid ${theme.palette.primary.main}` : '3px solid transparent',
        bgcolor: active ? 'action.hover' : 'transparent',
        '&:hover': {
          bgcolor: 'action.hover',
          borderBottom: (theme) => `3px solid ${theme.palette.primary.main}`,
          '& .MuiSvgIcon-root, & .MuiTypography-root': {
            color: (theme) => theme.palette.primary.main,
          },
        },
      }}
    >
      {icon}
      <Typography
        variant="body2"
        sx={{
          mt: 0.5,
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
        }}
      >
        {label}
        {external && <OpenInNewIcon sx={{ fontSize: 12 }} />}
      </Typography>
    </Box>
  );
};

export default NavItem;