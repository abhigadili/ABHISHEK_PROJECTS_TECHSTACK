import { Card, CardContent, Typography, Box, Divider } from '@mui/material';
import { Widget } from '@/types/widget';

interface PointsBalanceWidgetProps {
  data: Widget;
}

const PointsBalanceWidget = ({ data }: PointsBalanceWidgetProps) => {
  if (!data?.data?.rdBalances) return null;

  const balances = Object.entries(data.data.rdBalances)
    .filter(([name]) => !name.includes('Status'))
    .map(([name, balance]) => ({
      provider: name,
      balance,
    }));

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Points Balance
        </Typography>
        <Box sx={{ mt: 2 }}>
          {balances.map((point, index) => (
            <Box key={point.provider}>
              <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  {point.provider}
                </Typography>
                <Typography variant="h6">
                  {point.balance.toLocaleString()} Points
                </Typography>
              </Box>
              {index < balances.length - 1 && <Divider sx={{ my: 2 }} />}
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

export default PointsBalanceWidget;