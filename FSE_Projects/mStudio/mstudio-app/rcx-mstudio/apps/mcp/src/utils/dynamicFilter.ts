import { FilterConfig } from '../types/models';

// Utility functions to replace Angular DynamicFilterService

export const dynamicFilterUtils = {
  // Check if value is in array
  in: (values: any[], search: any): boolean => {
    return values.includes(search);
  },

  // Check if value is not in array
  nin: (values: any[], search: any): boolean => {
    return !values.includes(search);
  },

  // Check if data passes all filters
  isAllowed: (data: any, filters: FilterConfig[]): boolean => {
    for (const filter of filters) {
      const { field, 'filter-type': filterType, values } = filter;
      const result = dynamicFilterUtils[filterType as keyof typeof dynamicFilterUtils](values, data[field]);
      if (!result) {
        return false;
      }
    }
    return true;
  }
};

// Hook version for React components
export const useDynamicFilter = () => {
  return dynamicFilterUtils;
};
