import { Container, Grid } from '@mui/material';
import { useDashboard } from '@/hooks/useDashboard';
import { useStreaks } from '@/hooks/useStreaks';
import Loader from '@/components/common/Loader';
import MemberWidget from './widgets/MemberWidget';
import TierStatusWidget from './widgets/TierStatusWidget';
import PointsBalanceWidget from './widgets/PointsBalanceWidget';
import TierBenefitsWidget from './widgets/TierBenefitsWidget';
import ChallengesWidget from './widgets/ChallengesWidget';

const Dashboard = () => {
  const { widgetData, isLoading: isWidgetLoading } = useDashboard();
  const { streaks, isLoading: isStreaksLoading } = useStreaks();

  if (isWidgetLoading || isStreaksLoading) {
    return (
      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Loader />
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Grid container spacing={2}>
        <Grid item xs={12} container spacing={2}>
          <Grid item xs={3}>
            <MemberWidget />
          </Grid>
          <Grid item xs={3}>
            <TierStatusWidget type="encore" data={widgetData[0]} />
          </Grid>
          <Grid item xs={3}>
            <TierStatusWidget type="gcgc" data={widgetData[0]} />
          </Grid>
          <Grid item xs={3}>
            <PointsBalanceWidget data={widgetData[1]} />
          </Grid>
        </Grid>
        <Grid item xs={12} container spacing={2}>
          <Grid item xs={6}>
            <TierBenefitsWidget data={widgetData[0]} />
          </Grid>
          <Grid item xs={6}>
            <ChallengesWidget streaks={streaks} />
          </Grid>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;