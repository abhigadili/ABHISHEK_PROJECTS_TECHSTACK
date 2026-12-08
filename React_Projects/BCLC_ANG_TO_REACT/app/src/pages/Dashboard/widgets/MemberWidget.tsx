import { useSelector } from 'react-redux';
import { Card, CardContent, Box, Typography, Divider } from '@mui/material';
import BadgeIcon from '@mui/icons-material/Badge';
import EmailIcon from '@mui/icons-material/Email';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { RootState } from '@/store';
import { format } from 'date-fns';

const MemberWidget = () => {
  const memberInfo = useSelector((state: RootState) => state.member);

  if (!memberInfo) return null;

  const details = [
    {
      icon: <BadgeIcon />,
      label: 'Loyalty ID',
      value: memberInfo.loyaltyId,
    },
    {
      icon: <EmailIcon />,
      label: 'Email',
      value: memberInfo.email || '-',
    },
    {
      icon: <CalendarTodayIcon />,
      label: 'Member Since',
      value: format(new Date(memberInfo.enrollDate), 'MMM d, yyyy'),
    },
  ];

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">
            Welcome back,
          </Typography>
          <Typography variant="h5">
            {memberInfo.firstName} {memberInfo.lastName}
          </Typography>
        </Box>
        <Divider sx={{ my: 2 }} />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {details.map((detail) => (
            <Box
              key={detail.label}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                p: 1,
                bgcolor: 'grey.50',
                borderRadius: 1,
              }}
            >
              {detail.icon}
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {detail.label}
                </Typography>
                <Typography variant="body2">{detail.value}</Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

export default MemberWidget;