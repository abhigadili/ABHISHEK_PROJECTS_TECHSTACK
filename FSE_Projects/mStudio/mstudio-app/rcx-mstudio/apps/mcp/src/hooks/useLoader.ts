import { useState, useCallback, useRef } from 'react';

export const useLoader = () => {
  const isLoading = useRef<boolean>(false);
  const isLoadingListeners = useRef<((value: boolean) => void)[]>([]);

  const setIsLoading = useCallback((bool: boolean): void => {
    isLoading.current = bool;
    isLoadingListeners.current.forEach(listener => listener(bool));
  }, []);

  const getIsLoading = useCallback(() => {
    return {
      subscribe: (callback: (value: boolean) => void) => {
        // Immediately call with current value
        callback(isLoading.current);

        isLoadingListeners.current.push(callback);

        return {
          unsubscribe: () => {
            const index = isLoadingListeners.current.indexOf(callback);
            if (index > -1) {
              isLoadingListeners.current.splice(index, 1);
            }
          }
        };
      }
    };
  }, []);

  return {
    setIsLoading,
    getIsLoading
  };
};

