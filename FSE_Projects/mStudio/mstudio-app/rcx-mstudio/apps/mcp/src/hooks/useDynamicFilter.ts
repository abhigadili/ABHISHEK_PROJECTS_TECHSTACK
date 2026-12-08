import { useCallback } from 'react';

export const useDynamicFilter = () => {
  const inFilter = useCallback((values: any[], search: any): boolean => {
    return values.includes(search);
  }, []);

  const nin = useCallback((values: any[], search: any): boolean => {
    return !(values.includes(search));
  }, []);

  const isAllowed = useCallback((data: any, filters: any[]): boolean => {
    for (const filter of filters) {
      const { field, 'filter-type': filterType, values } = filter;
      const result = filterType === 'in' ? inFilter(values, data[field]) : nin(values, data[field]);
      if (!result) {
        return false;
      }
    }
    return true;
  }, [inFilter, nin]);

  return {
    in: inFilter,
    nin,
    isAllowed
  };
};

