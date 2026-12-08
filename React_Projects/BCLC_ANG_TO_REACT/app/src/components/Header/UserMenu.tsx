import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Box, Typography } from '@mui/material';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { RootState } from '@/store';

const UserMenu = () => {
  const memberInfo = useSelector((state: RootState) => state.member);
  const [totalPoints] = useState(() => {
    return memberInfo.purses?.find(x => x.name === 'Anywhere Points')?.availBalance ?? 0;
  });

  if (!memberInfo?.firstName) {
    return null;
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <AccountCircleIcon sx={{ fontSize: 32 }} />
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <Typography variant="body2">
          {memberInfo.firstName} {memberInfo.lastName}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
            {memberInfo.tiers?.[0]?.level?.name} | {totalPoints.toLocaleString()}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default UserMenu;