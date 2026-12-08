// Spinner.tsx
import React from 'react';
import { ProgressIndicator } from '@lm-org/rds';
import { useLoaderContext } from './LoaderContext';

const Spinner: React.FC = () => {
  const { isLoading } = useLoaderContext();
  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/10"></div>
      <ProgressIndicator
        type="circular"
        size="md"
        showLabel={false}
        color="primary"
      />
    </div>
  );
};

export default Spinner;
