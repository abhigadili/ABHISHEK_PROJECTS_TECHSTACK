import { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  LinearProgress,
  Button,
} from '@mui/material';
import { format } from 'date-fns';
import { StreakPolicy } from '@/types/streakPolicy';

type StreakCategory = 'Active' | 'Ended';

interface ChallengesWidgetProps {
  streaks: StreakPolicy[];
}

const ChallengesWidget = ({ streaks }: ChallengesWidgetProps) => {
  const [selectedCategory, setSelectedCategory] = useState<StreakCategory>('Active');

  const categories: StreakCategory[] = ['Active', 'Ended'];
  const filteredStreaks = streaks.filter((streak) =>
    selectedCategory === 'Active'
      ? streak.status === 'Active'
      : ['Complete', 'Expired'].includes(streak.status)
  );

  return (
    <Card>
      <CardContent>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 3,
          }}
        >
          <Typography variant="h6">Encore Rewards Challenges</Typography>
          <Box>
            {categories.map((category) => (
              <Chip
                key={category}
                label={category}
                onClick={() => setSelectedCategory(category)}
                color={selectedCategory === category ? 'primary' : 'default'}
                sx={{ mr: 1 }}
              />
            ))}
          </Box>
        </Box>

        {filteredStreaks.length === 0 ? (
          <Box
            sx={{
              textAlign: 'center',
              py: 4,
            }}
          >
            <Typography color="text.secondary" gutterBottom>
              {selectedCategory === 'Active'
                ? 'You are currently not participating in any challenges'
                : "You haven't completed any challenges yet"}
            </Typography>
            {selectedCategory === 'Active' && (
              <Button variant="contained" color="primary" sx={{ mt: 2 }}>
                Get Started
              </Button>
            )}
          </Box>
        ) : (
          filteredStreaks.map((streak) => (
            <Box
              key={streak._id}
              sx={{
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
                p: 2,
                mb: 2,
              }}
            >
              <Typography variant="h6" gutterBottom>
                {streak.name} 🎪
              </Typography>
              <Typography color="text.secondary" gutterBottom>
                {streak.description}
              </Typography>

              {streak.goals.map((goal) => (
                <Box key={goal.name} sx={{ mt: 2 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      mb: 1,
                    }}
                  >
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: 'primary.main',
                      }}
                    />
                    <Typography variant="body2" fontWeight="medium">
                      {goal.name}: {goal.value}/{goal.target}
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={(goal.value / goal.target) * 100}
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </Box>
              ))}

              {streak.startedAt && streak.timeLimit && streak.status === 'Active' && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Started: {format(new Date(streak.startedAt), 'MMM d, yyyy')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Time Remaining: {streak.timeLimit} days
                  </Typography>
                </Box>
              )}
            </Box>
          ))
        )}
      </CardContent>
    </Card>
  );
};

export default ChallengesWidget;