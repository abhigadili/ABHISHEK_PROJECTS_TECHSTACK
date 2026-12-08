import moment from 'moment';

/**
 * Format date to display only date (MMM DD, YYYY)
 * @param value - Date value to format
 * @returns Formatted date string or empty string
 */
export const dateOnlyFormatPipe = (value: any): string => {
  if (!value) {
    return '';
  }
  const res = moment(value).format('MMM DD, YYYY');
  return res === 'Invalid date' ? value : res;
};

/**
 * Format date and time (MMM DD, YYYY hh:mm A)
 * @param value - Date value to format
 * @returns Formatted date string or empty string
 */
export const dateTimeFormatPipe = (value: any): string => {
  if (!value) {
    return '';
  }
  return moment(value).format('MMM DD, YYYY hh:mm A');
};

/**
 * Format date and time ignoring UTC (MMM DD, YYYY hh:mm A)
 * @param value - Date value to format
 * @returns Formatted date string or empty string
 */
export const dateTimeIgnoreUTCPipe = (value: any): string => {
  if (!value) {
    return '';
  }
  value = value.replace('Z', '');
  return moment(value).format('MMM DD, YYYY hh:mm A');
};

/**
 * Format date in local format (LLL - full month name, day of month, year and time)
 * @param value - Date value to format
 * @returns Formatted date string or empty string
 */
export const localDatePipe = (value: any): string => {
  if (!value) {
    return '';
  }
  value = value.replace('Z', '');
  return moment(value).format('LLL');
};

/**
 * Generate iterable array for ngFor-like loops
 * @param value - Number of times to repeat
 * @returns Array of numbers
 */
export const timesPipe = (value: number): number[] => {
  return Array.from({ length: value }, (_, index) => index + 1);
};

