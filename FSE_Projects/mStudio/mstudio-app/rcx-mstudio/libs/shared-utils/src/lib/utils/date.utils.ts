import moment from 'moment';

/**
 * Format a date/time value into a readable string
 *
 * @param value - Date string or Date object
 * @param format - Moment.js format string (default: 'MMM DD, YYYY hh:mm A')
 * @returns Formatted date string
 *
 * @example
 * ```typescript
 * formatDateTime('2024-01-15T10:30:00') // 'Jan 15, 2024 10:30 AM'
 * formatDateTime(new Date(), 'YYYY-MM-DD') // '2024-01-15'
 * ```
 */
export const formatDateTime = (
  value: string | Date,
  format = 'MMM DD, YYYY hh:mm A'
): string => {
  if (!value) {
    return '';
  }
  return moment(value).format(format);
};

/**
 * Format date only (without time)
 *
 * @param value - Date string or Date object
 * @param format - Moment.js format string (default: 'MMM DD, YYYY')
 * @returns Formatted date string
 */
export const formatDate = (
  value: string | Date,
  format = 'MMM DD, YYYY'
): string => {
  if (!value) {
    return '';
  }
  return moment(value).format(format);
};

/**
 * Format time only (without date)
 *
 * @param value - Date string or Date object
 * @param format - Moment.js format string (default: 'hh:mm A')
 * @returns Formatted time string
 */
export const formatTime = (
  value: string | Date,
  format = 'hh:mm A'
): string => {
  if (!value) {
    return '';
  }
  return moment(value).format(format);
};

/**
 * Parse a date string into a Date object
 *
 * @param value - Date string
 * @param format - Optional format string for parsing
 * @returns Date object or null if invalid
 */
export const parseDate = (value: string, format?: string): Date | null => {
  if (!value) {
    return null;
  }
  const parsed = format ? moment(value, format) : moment(value);
  return parsed.isValid() ? parsed.toDate() : null;
};

/**
 * Get relative time from now (e.g., "2 hours ago", "in 3 days")
 *
 * @param value - Date string or Date object
 * @returns Relative time string
 */
export const getRelativeTime = (value: string | Date): string => {
  if (!value) {
    return '';
  }
  return moment(value).fromNow();
};

/**
 * Check if a date is valid
 *
 * @param value - Date string or Date object
 * @returns Boolean indicating if date is valid
 */
export const isValidDate = (value: string | Date): boolean => {
  if (!value) {
    return false;
  }
  return moment(value).isValid();
};

/**
 * Get the difference between two dates in milliseconds
 *
 * @param startDate - Start date
 * @param endDate - End date
 * @returns Difference in milliseconds
 */
export const getDateDifferenceMs = (
  startDate: string | Date,
  endDate: string | Date
): number => {
  return moment(endDate).diff(moment(startDate));
};

/**
 * Get the difference between two dates in a specific unit
 *
 * @param startDate - Start date
 * @param endDate - End date
 * @param unit - Unit for difference ('days', 'hours', 'minutes', 'seconds')
 * @returns Difference in specified unit
 */
export const getDateDifference = (
  startDate: string | Date,
  endDate: string | Date,
  unit: 'years' | 'months' | 'weeks' | 'days' | 'hours' | 'minutes' | 'seconds' = 'days'
): number => {
  return moment(endDate).diff(moment(startDate), unit);
};

/**
 * Add time to a date
 *
 * @param value - Date string or Date object
 * @param amount - Amount to add
 * @param unit - Unit to add ('days', 'hours', 'minutes', etc.)
 * @returns New date
 */
export const addTime = (
  value: string | Date,
  amount: number,
  unit: moment.unitOfTime.DurationConstructor = 'days'
): Date => {
  return moment(value).add(amount, unit).toDate();
};

/**
 * Subtract time from a date
 *
 * @param value - Date string or Date object
 * @param amount - Amount to subtract
 * @param unit - Unit to subtract ('days', 'hours', 'minutes', etc.)
 * @returns New date
 */
export const subtractTime = (
  value: string | Date,
  amount: number,
  unit: moment.unitOfTime.DurationConstructor = 'days'
): Date => {
  return moment(value).subtract(amount, unit).toDate();
};

/**
 * Check if a date is between two other dates
 *
 * @param date - Date to check
 * @param startDate - Start of range
 * @param endDate - End of range
 * @param inclusivity - Include boundaries ('[]', '()', '[)', '(]')
 * @returns Boolean indicating if date is in range
 */
export const isBetween = (
  date: string | Date,
  startDate: string | Date,
  endDate: string | Date,
  inclusivity: '()' | '[]' | '[)' | '(]' = '[]'
): boolean => {
  return moment(date).isBetween(startDate, endDate, undefined, inclusivity);
};

/**
 * Get the start of a time period
 *
 * @param value - Date string or Date object
 * @param unit - Unit ('day', 'week', 'month', 'year')
 * @returns Start of period
 */
export const startOf = (
  value: string | Date,
  unit: moment.unitOfTime.StartOf = 'day'
): Date => {
  return moment(value).startOf(unit).toDate();
};

/**
 * Get the end of a time period
 *
 * @param value - Date string or Date object
 * @param unit - Unit ('day', 'week', 'month', 'year')
 * @returns End of period
 */
export const endOf = (
  value: string | Date,
  unit: moment.unitOfTime.StartOf = 'day'
): Date => {
  return moment(value).endOf(unit).toDate();
};
