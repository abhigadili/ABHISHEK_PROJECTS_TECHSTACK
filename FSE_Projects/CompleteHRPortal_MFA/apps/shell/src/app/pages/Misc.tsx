import { Link } from 'react-router-dom';
import Button from '@mui/material/Button';
import { Icon, useT } from '@hrp/ui-react';

export const Forbidden = () => {
  const t = useT();
  return (
    <div className="hrp-empty" style={{ minHeight: '60vh' }}>
      <Icon name="lock" size={64} color="var(--hrp-warning)" />
      <h2 style={{ margin: 0 }}>403</h2>
      <strong>{t('auth.unauthorized')}</strong>
      <Button component={Link} to="/" variant="contained">
        {t('auth.goHome')}
      </Button>
    </div>
  );
};
export const NotFound = () => {
  const t = useT();
  return (
    <div className="hrp-empty" style={{ minHeight: '60vh' }}>
      <Icon name="travel_explore" size={64} />
      <h2 style={{ margin: 0 }}>404</h2>
      <strong>{t('auth.notFound')}</strong>
      <Button component={Link} to="/" variant="contained">
        {t('auth.goHome')}
      </Button>
    </div>
  );
};
