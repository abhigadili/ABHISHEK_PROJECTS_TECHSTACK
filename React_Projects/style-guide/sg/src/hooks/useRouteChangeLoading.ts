import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export const useRouteChangeLoading = () => {
  const [isLoading, setIsLoading] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 100);

    return () => clearTimeout(timer);
  }, [location]);

  return isLoading;
}; 