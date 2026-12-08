export function filterActivities(activities, filter) {
  // First filter for PROCESSED status
  const processedActivities = activities.filter(
    (activity) => activity.status === 'Processed'
  );

  // Then apply type filter
  switch (filter) {
    case 'earn':
      return processedActivities.filter(
        (activity) =>
          activity.type === 'Accrual' ||
          activity.type.toLowerCase().includes('earn')
      );
    case 'spend':
      return processedActivities.filter(
        (activity) =>
          activity.type === 'Redemption' ||
          activity.type.toLowerCase().includes('spend')
      );
    default:
      return processedActivities;
  }
}
