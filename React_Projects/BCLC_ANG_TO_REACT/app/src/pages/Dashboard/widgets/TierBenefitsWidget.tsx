import { Card, CardContent, Typography, Grid, Box } from '@mui/material';
import { Widget } from '@/types/widget';

interface TierBenefitsWidgetProps {
  data: Widget;
}

const TierBenefitsWidget = ({ data }: TierBenefitsWidgetProps) => {
  if (!data?.data?.member) return null;

  const benefits = data.data.member.tiers?.[0]?.level?.benefits || [
    {
      title: 'Priority Check-in',
      desc: ['Skip the regular line and enjoy expedited check-in service'],
      thumbnail: 'verified',
    },
    {
      title: 'Bonus Points',
      desc: ['Earn 25% more points on all eligible purchases'],
      thumbnail: 'stars',
    },
    {
      title: 'Room Upgrades',
      desc: ['Complimentary room upgrade when available'],
      thumbnail: 'hotel',
    },
    {
      title: 'Exclusive Offers',
      desc: ['Access to member-only promotions and events'],
      thumbnail: 'local_offer',
    },
  ];

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Tier Benefits
        </Typography>
        <Grid container spacing={2}>
          {benefits.map((benefit) => (
            <Grid item xs={6} key={benefit.title}>
              <Card
                variant="outlined"
                sx={{ bgcolor: 'grey.50', height: '100%' }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                    <Box
                      sx={{
                        bgcolor: 'primary.main',
                        color: 'white',
                        p: 1,
                        borderRadius: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <span className="material-icons">{benefit.thumbnail}</span>
                    </Box>
                    <Typography
                      variant="subtitle1"
                      color="primary"
                      sx={{ fontWeight: 'bold' }}
                    >
                      {benefit.title}
                    </Typography>
                  </Box>
                  {benefit.desc.length === 1 ? (
                    <Typography variant="body2">{benefit.desc[0]}</Typography>
                  ) : (
                    <ul style={{ paddingLeft: '1.5rem', margin: 0 }}>
                      {benefit.desc.map((desc, index) => (
                        <li key={index}>
                          <Typography variant="body2">{desc}</Typography>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
};

export default TierBenefitsWidget;