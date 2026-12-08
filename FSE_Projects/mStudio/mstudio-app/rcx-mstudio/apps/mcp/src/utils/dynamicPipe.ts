import moment from 'moment';
import currencyMap from '../shared/config/currency-map.json';

// Utility functions to replace Angular DynamicPipeService

// Date formatting functions
const formatDate = (value: any, locale: string = 'en-US', format: string = 'short'): string => {
  if (!value) return '';
  return new Intl.DateTimeFormat(locale, {
    dateStyle: format as any
  }).format(new Date(value));
};

const formatNumber = (value: number, locale: string = 'en-US', digitInfo?: string): string => {
  if (value === null || value === undefined) return '';
  
  const options: Intl.NumberFormatOptions = {};
  
  if (digitInfo) {
    // Parse digit info like "1.2-2" (minIntegerDigits.minFractionDigits-maxFractionDigits)
    const parts = digitInfo.split('.');
    if (parts.length > 0) {
      options.minimumIntegerDigits = parseInt(parts[0]) || 1;
    }
    if (parts.length > 1) {
      const fractionParts = parts[1].split('-');
      if (fractionParts.length > 0) {
        options.minimumFractionDigits = parseInt(fractionParts[0]) || 0;
      }
      if (fractionParts.length > 1) {
        options.maximumFractionDigits = parseInt(fractionParts[1]) || 2;
      }
    }
  }
  
  return new Intl.NumberFormat(locale, options).format(value);
};

const formatCurrency = (value: number, locale: string = 'en-US', currency: string = 'USD', currencyCode: string = 'USD', digitInfo?: string): string => {
  if (value === null || value === undefined) return '';
  
  const options: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: currencyCode
  };
  
  if (digitInfo) {
    const parts = digitInfo.split('.');
    if (parts.length > 0) {
      options.minimumIntegerDigits = parseInt(parts[0]) || 1;
    }
    if (parts.length > 1) {
      const fractionParts = parts[1].split('-');
      if (fractionParts.length > 0) {
        options.minimumFractionDigits = parseInt(fractionParts[0]) || 0;
      }
      if (fractionParts.length > 1) {
        options.maximumFractionDigits = parseInt(fractionParts[1]) || 2;
      }
    }
  }
  
  return new Intl.NumberFormat(locale, options).format(value);
};

// Local date pipe equivalent
const localDate = (value: any): string => {
  if (!value) return '';
  const valueStr = String(value);
  const processedValue = valueStr.replace('Z', '');
  return moment(processedValue).format('LLL');
};

// UTC date pipe equivalent
const utcDate = (value: any): string => {
  if (!value) return '';
  return moment(new Date(value)).format('MMM DD, YYYY hh:mm A');
};

// Date only pipe equivalent
const dateOnly = (value: any): string => {
  if (!value) return '';
  return moment(value).format('YYYY-MM-DD');
};

// Date time format pipe equivalent
const dateTimeFormat = (value: any): string => {
  if (!value) return '';
  return moment(value).format('MMM DD, YYYY hh:mm A');
};

// Date only format pipe equivalent
const dateOnlyFormat = (value: any): string => {
  if (!value) return '';
  return moment(value).format('MMM DD, YYYY');
};

// Date time ignore UTC pipe equivalent
const dateTimeIgnoreUTC = (value: any): string => {
  if (!value) return '';
  return moment(value).format('MMM DD, YYYY hh:mm A');
};

export const dynamicPipeUtils = {
  date: formatDate,
  number: (value: number, locale: string = 'en-US', digitInfo?: string, zeroDecConf?: string): string => {
    if (digitInfo === zeroDecConf) {
      value = Math.trunc(value);
    }
    return formatNumber(value, locale, digitInfo);
  },
  currency: (value: number, options: any, data: any, digitInfo?: string, zeroDecConf?: string): string => {
    if (digitInfo === zeroDecConf) {
      value = Math.trunc(value);
    }
    const locale = options.locale || 'en-US';
    const key = options.subType || '';
    const currencyCode = (data[key] || '').toUpperCase();
    const currencyMapJson: any = currencyMap;
    const currency = currencyMapJson[currencyCode] !== undefined
      ? currencyMapJson[currencyCode]
      : currencyMap.DEFAULT;
    return formatCurrency(value, locale, currency, currencyCode, digitInfo);
  },
  localDate,
  utcDate,
  dateOnly,
  dateTimeFormat,
  dateOnlyFormat,
  dateTimeIgnoreUTC
};

// Hook version for React components
export const useDynamicPipe = () => {
  return dynamicPipeUtils;
};
