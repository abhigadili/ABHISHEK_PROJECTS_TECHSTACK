import { Card, CardContent, Box, Typography, LinearProgress } from '@mui/material';
import DiamondIcon from '@mui/icons-material/Diamond';
import { Widget } from '@/types/widget';

interface TierStatusWidgetProps {
  type: 'encore' | 'gcgc';
  data: Widget;
}

const TierStatusWidget = ({ type, data }: TierStatusWidgetProps) => {
  if (!data?.data) return null;

  const isEncore = type === 'encore';
  const tierData = data.data.member?.tiers?.find(
    (tier) => tier.level.name === (isEncore ? 'Gold' : 'Ruby')
  );

  if (!tierData) return null;

  const currentTier = tierData.level.name;
  const nextTier = isEncore ? 'Platinum' : 'Diamond';
  const totalSpends = data.data.member?.purses?.find(
    (purse) => purse.name === (isEncore ? 'Status Points' : 'GCGC Status Points')
  )?.availBalance ?? 0;
  const nextMilestone = 10000; // This should come from the API
  const progress = Math.min((totalSpends / nextMilestone) * 100, 100);

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {isEncore ? 'Encore Tier Status' : 'GCGC Tier Status'}
        </Typography>
        <Box
          sx={{
            bgcolor: isEncore ? 'secondary.main' : 'error.main',
            color: 'white',
            p: 3,
            borderRadius: 1,
            textAlign: 'center',
            mb: 2,
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background:
                'linear-gradient(45deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0) 100%)',
              zIndex: 1,
            },
          }}
        >
          <Box sx={{ position: 'relative', zIndex: 2 }}>
            <DiamondIcon sx={{ fontSize: 40, mb: 1 }} />
            <Typography variant="h6">{currentTier}</Typography>
          </Box>
        </Box>

        {currentTier !== nextTier && (
          <Box sx={{ px: 1 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                mb: 1,
              }}
            >
              <Typography variant="body2">Progress to {nextTier}</Typography>
              <Typography variant="body2">{Math.round(progress)}%</Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={progress}
              sx={{
                height: 8,
                borderRadius: 4,
                mb: 1,
                bgcolor: 'grey.200',
                '& .MuiLinearProgress-bar': {
                  bgcolor: isEncore ? 'secondary.main' : 'error.main',
                },
              }}
            />
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                mt: 1,
              }}
            >
              <Typography
                variant="body2"
                color={isEncore ? 'secondary.main' : 'error.main'}
              >
                {totalSpends.toLocaleString()} points
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {(nextMilestone - totalSpends).toLocaleString()} to next tier
              </Typography>
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default TierStatusWidget;