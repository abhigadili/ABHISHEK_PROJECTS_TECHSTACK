/**
 * Format a number as currency with 2 decimal places
 * @param {number} value - The number to format
 * @param {string} [currency='USD'] - The currency code (default: 'USD')
 * @returns {string} - Formatted currency string
 */
export function formatCurrency(value, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Format a number with commas and optional decimal places
 * @param {number} value - The number to format
 * @param {number} [decimals] - Number of decimal places (optional)
 * @returns {string} - Formatted number string
 */
export function formatNumber(value, decimals) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format a date string into a readable format
 * @param {string} dateString - The date string to format
 * @returns {string} - Formatted date string
 */
export function formatDate(dateString) {
  if (!dateString) return 'N/A';
  
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date);
}