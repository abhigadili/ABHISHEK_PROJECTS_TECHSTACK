import React, { useState, useEffect } from 'react';
import { useUiConfig } from '../../../hooks/useUiConfig';
import StreaksSummary from '../streaks-summary/StreaksSummary';
import { MemberStreak } from '../member-streak';

const Streaks: React.FC = () => {
  const [displayConfig, setDisplayConfig] = useState<any>(null);
  const [displayOldStreaks, setDisplayOldStreaks] = useState<boolean>(false);

  const { getConfig } = useUiConfig();

  useEffect(() => {
    const initialize = async () => {
      const config = await getConfig('streaks-summary');
      setDisplayConfig(config);
      if (config && config.showOldStreaks) {
        setDisplayOldStreaks(true);
      }
    };
    initialize();
  }, []);

  return (
    <>
      {displayOldStreaks ? (
        <StreaksSummary />
      ) : (
        <MemberStreak></MemberStreak>
      )}
    </>
  );
};

export default Streaks;

