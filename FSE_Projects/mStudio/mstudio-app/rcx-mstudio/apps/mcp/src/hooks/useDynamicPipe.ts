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

  // Check if currencyCode is a valid ISO 4217 currency code (3 uppercase letters, common currency codes)
  const isValidCurrencyCode = /^[A-Z]{3}$/.test(currencyCode);
  
  // Parse digitInfo for number formatting options
  const options: Intl.NumberFormatOptions = {};
  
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

  // Try to format as currency if it's a valid code
  if (isValidCurrencyCode) {
    try {
      return new Intl.NumberFormat(locale, {
        ...options,
        style: 'currency',
        currency: currencyCode
      }).format(value);
    } catch (error) {
      // If it fails, fall through to number formatting
      console.warn(`Invalid currency code: ${currencyCode}`, error);
    }
  }
  
  // For non-standard currency codes (like "POINTS"), just format as a number without the currency code suffix
  return new Intl.NumberFormat(locale, options).format(value);
};

// Local date pipe equivalent
const localDate = (value: any): string => {
  if (!value) return '';
  value = value.replace('Z', '');
  //return moment(value).format('MMM DD, YYYY');
  return moment(value).format('LLL');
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

// Date only ignoring UTC pipe equivalent
const dateOnlyIgnoringUtc = (value: any): string => {
  if (!value) return '';
  const dateValue = value.replace('Z', '');
  return moment(dateValue).format('LL');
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
    const currencyMapJson: any = currencyMap;
    const currencyCode: any = (data[key] || '').toUpperCase();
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
  dateTimeIgnoreUTC,
  dateOnlyIgnoringUtc
};

// Hook version for React components
export const useDynamicPipe = () => {
  return dynamicPipeUtils;
};
