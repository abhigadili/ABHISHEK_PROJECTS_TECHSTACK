// Spinner.tsx
import React from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import './spinner.scss'; // We'll define this below
import { useLoaderContext } from './LoaderContext';

const Spinner: React.FC = () => {
  const { isLoading } = useLoaderContext();
  if (!isLoading) return null;

  return (
    <div className="data-load-backdrop-wrapper position-fixed">
      <div className="data-load-backdrop position-fixed"></div>
      <div className="data-loader">
        <CircularProgress size={30} thickness={2} />
      </div>
    </div>
  );
};

export default Spinner;