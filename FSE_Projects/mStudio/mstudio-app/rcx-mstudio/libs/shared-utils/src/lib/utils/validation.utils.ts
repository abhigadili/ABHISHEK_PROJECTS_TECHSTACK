/**
 * Check if a value is empty (null, undefined, empty string, empty array, empty object)
 *
 * @param value - Value to check
 * @returns Boolean indicating if value is empty
 *
 * @example
 * ```typescript
 * isEmpty(null) // true
 * isEmpty('') // true
 * isEmpty([]) // true
 * isEmpty({}) // true
 * isEmpty('hello') // false
 * ```
 */
export const isEmpty = (value: any): boolean => {
  if (value === null || value === undefined) {
    return true;
  }
  if (typeof value === 'string') {
    return value.trim().length === 0;
  }
  if (Array.isArray(value)) {
    return value.length === 0;
  }
  if (typeof value === 'object') {
    return Object.keys(value).length === 0;
  }
  return false;
};

/**
 * Check if a value is not empty
 *
 * @param value - Value to check
 * @returns Boolean indicating if value is not empty
 */
export const isNotEmpty = (value: any): boolean => {
  return !isEmpty(value);
};

/**
 * Validate email address
 *
 * @param email - Email address to validate
 * @returns Boolean indicating if email is valid
 *
 * @example
 * ```typescript
 * isEmail('user@example.com') // true
 * isEmail('invalid.email') // false
 * ```
 */
export const isEmail = (email: string): boolean => {
  if (!email) {
    return false;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate URL
 *
 * @param url - URL to validate
 * @returns Boolean indicating if URL is valid
 *
 * @example
 * ```typescript
 * isURL('https://example.com') // true
 * isURL('not a url') // false
 * ```
 */
export const isURL = (url: string): boolean => {
  if (!url) {
    return false;
  }
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validate phone number (basic validation)
 *
 * @param phone - Phone number to validate
 * @returns Boolean indicating if phone is valid
 *
 * @example
 * ```typescript
 * isPhone('+1234567890') // true
 * isPhone('123-456-7890') // true
 * isPhone('abc') // false
 * ```
 */
export const isPhone = (phone: string): boolean => {
  if (!phone) {
    return false;
  }
  // Basic phone validation: allows digits, spaces, dashes, parentheses, and plus sign
  const phoneRegex = /^[\d\s\-+()]+$/;
  const digitsOnly = phone.replace(/\D/g, '');
  return phoneRegex.test(phone) && digitsOnly.length >= 10 && digitsOnly.length <= 15;
};

/**
 * Validate if a string contains only numbers
 *
 * @param value - Value to check
 * @returns Boolean indicating if value is numeric
 */
export const isNumeric = (value: string): boolean => {
  if (!value) {
    return false;
  }
  return /^\d+$/.test(value);
};

/**
 * Validate if a string contains only letters
 *
 * @param value - Value to check
 * @returns Boolean indicating if value contains only letters
 */
export const isAlpha = (value: string): boolean => {
  if (!value) {
    return false;
  }
  return /^[a-zA-Z]+$/.test(value);
};

/**
 * Validate if a string contains only letters and numbers
 *
 * @param value - Value to check
 * @returns Boolean indicating if value is alphanumeric
 */
export const isAlphanumeric = (value: string): boolean => {
  if (!value) {
    return false;
  }
  return /^[a-zA-Z0-9]+$/.test(value);
};

/**
 * Validate credit card number using Luhn algorithm
 *
 * @param cardNumber - Credit card number to validate
 * @returns Boolean indicating if card number is valid
 */
export const isCreditCard = (cardNumber: string): boolean => {
  if (!cardNumber) {
    return false;
  }
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) {
    return false;
  }

  let sum = 0;
  let isEven = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i], 10);

    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    isEven = !isEven;
  }

  return sum % 10 === 0;
};

/**
 * Validate IP address (v4)
 *
 * @param ip - IP address to validate
 * @returns Boolean indicating if IP is valid
 */
export const isIPv4 = (ip: string): boolean => {
  if (!ip) {
    return false;
  }
  const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (!ipRegex.test(ip)) {
    return false;
  }
  const parts = ip.split('.');
  return parts.every(part => {
    const num = parseInt(part, 10);
    return num >= 0 && num <= 255;
  });
};

/**
 * Validate hex color code
 *
 * @param color - Color code to validate
 * @returns Boolean indicating if color is valid hex
 */
export const isHexColor = (color: string): boolean => {
  if (!color) {
    return false;
  }
  return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
};

/**
 * Validate if a string matches a pattern
 *
 * @param value - Value to check
 * @param pattern - Regular expression pattern
 * @returns Boolean indicating if value matches pattern
 */
export const matchesPattern = (value: string, pattern: RegExp): boolean => {
  if (!value) {
    return false;
  }
  return pattern.test(value);
};

/**
 * Validate string length
 *
 * @param value - Value to check
 * @param min - Minimum length (optional)
 * @param max - Maximum length (optional)
 * @returns Boolean indicating if length is valid
 */
export const isValidLength = (
  value: string,
  min?: number,
  max?: number
): boolean => {
  if (!value) {
    return false;
  }
  const length = value.length;
  if (min !== undefined && length < min) {
    return false;
  }
  if (max !== undefined && length > max) {
    return false;
  }
  return true;
};

/**
 * Validate number range
 *
 * @param value - Number to check
 * @param min - Minimum value (optional)
 * @param max - Maximum value (optional)
 * @returns Boolean indicating if number is in range
 */
export const isInRange = (
  value: number,
  min?: number,
  max?: number
): boolean => {
  if (typeof value !== 'number' || isNaN(value)) {
    return false;
  }
  if (min !== undefined && value < min) {
    return false;
  }
  if (max !== undefined && value > max) {
    return false;
  }
  return true;
};

/**
 * Validate if a value is a valid JSON string
 *
 * @param value - String to validate
 * @returns Boolean indicating if value is valid JSON
 */
export const isJSON = (value: string): boolean => {
  if (!value) {
    return false;
  }
  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validate the url contains frontend-gateway or not
 * @returns string indicating rest url based on url if it contains frontend-gateway or not
 */

export const getRestUrl = (isLoginUrl: boolean = false): string => {
  //const locationUrl = window.location.origin; //https://rcx-mstudio.qa.rcx-dev7.lmvi.net;
  const locationUrl = 'https://rcx-mstudio.qa.rcx-dev7.lmvi.net';
  if (isLoginUrl) {
    return locationUrl;
  }
  const baseConfigUrl = locationUrl.includes('green')
    ? locationUrl.replace('mstudio', 'frontend-gateway')
    : locationUrl.replace('mstudio', 'frontendgateway');
  return baseConfigUrl;
};

/**
 * Validate if a value is a valid date
 *
 * @param value - Value to check
 * @returns Boolean indicating if value is a valid date
 */
export const isDate = (value: any): boolean => {
  if (!value) {
    return false;
  }
  const date = new Date(value);
  return !isNaN(date.getTime());
};

/**
 * Validate password strength
 *
 * @param password - Password to validate
 * @param options - Validation options
 * @returns Object with validation result and strength score
 */
export const validatePassword = (
  password: string,
  options: {
    minLength?: number;
    requireUppercase?: boolean;
    requireLowercase?: boolean;
    requireNumbers?: boolean;
    requireSpecialChars?: boolean;
  } = {}
): { isValid: boolean; strength: number; errors: string[] } => {
  const {
    minLength = 8,
    requireUppercase = true,
    requireLowercase = true,
    requireNumbers = true,
    requireSpecialChars = true,
  } = options;

  const errors: string[] = [];
  let strength = 0;

  if (!password) {
    return { isValid: false, strength: 0, errors: ['Password is required'] };
  }

  // Check length
  if (password.length < minLength) {
    errors.push(`Password must be at least ${minLength} characters`);
  } else {
    strength += 20;
  }

  // Check uppercase
  if (requireUppercase && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  } else if (/[A-Z]/.test(password)) {
    strength += 20;
  }

  // Check lowercase
  if (requireLowercase && !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  } else if (/[a-z]/.test(password)) {
    strength += 20;
  }

  // Check numbers
  if (requireNumbers && !/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  } else if (/\d/.test(password)) {
    strength += 20;
  }

  // Check special characters
  if (requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  } else if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    strength += 20;
  }

  return {
    isValid: errors.length === 0,
    strength,
    errors,
  };
};

/**
 * Create a validator function that checks for duplicate names
 *
 * @param originalName - Original name to exclude from duplicate check
 * @param existingItems - Array of items with name property
 * @returns Validator function
 */
export const createDuplicateNameValidator = (
  originalName: string,
  existingItems: Array<{ name: string }>
) => {
  return (name: string): { isValid: boolean; error?: string } => {
    const trimmedName = name?.trim();
    if (!trimmedName || trimmedName === originalName) {
      return { isValid: true };
    }

    const isDuplicate = existingItems?.some(
      item => item?.name?.toLowerCase() === trimmedName.toLowerCase()
    );

    return isDuplicate
      ? { isValid: false, error: 'This name already exists' }
      : { isValid: true };
  };
};
