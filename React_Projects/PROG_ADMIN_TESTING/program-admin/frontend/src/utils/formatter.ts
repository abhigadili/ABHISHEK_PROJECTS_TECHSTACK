export const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount ?? 0);
  };
  
  export const formatNumber = (value: number, locale = 'en-US', options = {}) => {
    return new Intl.NumberFormat(locale, {
      ...options,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  }
