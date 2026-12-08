import { useNavigate as useReactNavigate } from 'react-router-dom';
import { useAppSelector } from '@rcx-mstudio/shared-components';

/**
 * Custom navigation hook that handles path prefixing based on the current host environment.
 * This ensures that navigation paths work correctly when the app runs at a base path based on the selected app.
 */
export function useAppNavigate() {
  const navigate = useReactNavigate();
  
  // Safely access selectedApp with fallback for standalone mode
  let selectedApp = '';
  try {
    selectedApp = useAppSelector((state: any) => state.app?.selectedApp || '');
  } catch (error) {
    // If the app slice is not available (standalone mode), default to 'earn'
    selectedApp = 'feedx';
  }
  
  const BASE_PATH = `/${selectedApp}`;

  return (path: string | number, options?: any) => {
    // If no app is selected yet, fallback to '/earn'
    const currentBasePath = selectedApp ? BASE_PATH : '/earn';
    // If path is a number (like -1), just pass it through
    if (typeof path === 'number') {
      navigate(path);
      return;
    }

    // Check if running inside the selected app path
    const isInFeedxApp = window.location.pathname.startsWith(currentBasePath);

    let finalPath = path;

    // Normalize relative paths to absolute
    if (!finalPath.startsWith('/')) {
      finalPath = '/' + finalPath;
    }

    if (isInFeedxApp && !finalPath.startsWith(currentBasePath)) {
      finalPath = currentBasePath + finalPath;
    }

    navigate(finalPath, options);
  };
}
