/**
 * Capitalize the first letter of a string
 *
 * @param str - String to capitalize
 * @returns Capitalized string
 *
 * @example
 * ```typescript
 * capitalize('hello world') // 'Hello world'
 * ```
 */
export const capitalize = (str: string): string => {
  if (!str) {
    return '';
  }
  return str.charAt(0).toUpperCase() + str.slice(1);
};

/**
 * Capitalize all words in a string
 *
 * @param str - String to capitalize
 * @returns String with all words capitalized
 *
 * @example
 * ```typescript
 * capitalizeWords('hello world') // 'Hello World'
 * ```
 */
export const capitalizeWords = (str: string): string => {
  if (!str) {
    return '';
  }
  return str.replace(/\b\w/g, char => char.toUpperCase());
};

/**
 * Truncate a string to a maximum length
 *
 * @param str - String to truncate
 * @param maxLength - Maximum length
 * @param suffix - Suffix to append if truncated (default: '...')
 * @returns Truncated string
 *
 * @example
 * ```typescript
 * truncate('Hello World', 8) // 'Hello...'
 * truncate('Hello World', 8, '…') // 'Hello…'
 * ```
 */
export const truncate = (
  str: string,
  maxLength: number,
  suffix = '...'
): string => {
  if (!str || str.length <= maxLength) {
    return str;
  }
  return str.substring(0, maxLength - suffix.length) + suffix;
};

/**
 * Convert a string to a URL-friendly slug
 *
 * @param str - String to convert
 * @returns Slugified string
 *
 * @example
 * ```typescript
 * slugify('Hello World!') // 'hello-world'
 * slugify('My New Post') // 'my-new-post'
 * ```
 */
export const slugify = (str: string): string => {
  if (!str) {
    return '';
  }
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

/**
 * Convert a string to camelCase
 *
 * @param str - String to convert
 * @returns camelCase string
 *
 * @example
 * ```typescript
 * camelCase('hello world') // 'helloWorld'
 * camelCase('Hello-World') // 'helloWorld'
 * ```
 */
export const camelCase = (str: string): string => {
  if (!str) {
    return '';
  }
  return str
    .toLowerCase()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase());
};

/**
 * Convert a string to snake_case
 *
 * @param str - String to convert
 * @returns snake_case string
 *
 * @example
 * ```typescript
 * snakeCase('helloWorld') // 'hello_world'
 * snakeCase('Hello World') // 'hello_world'
 * ```
 */
export const snakeCase = (str: string): string => {
  if (!str) {
    return '';
  }
  return str
    .replace(/([A-Z])/g, '_$1')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
};

/**
 * Convert a string to kebab-case
 *
 * @param str - String to convert
 * @returns kebab-case string
 *
 * @example
 * ```typescript
 * kebabCase('helloWorld') // 'hello-world'
 * kebabCase('Hello World') // 'hello-world'
 * ```
 */
export const kebabCase = (str: string): string => {
  if (!str) {
    return '';
  }
  return str
    .replace(/([A-Z])/g, '-$1')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

/**
 * Convert a string to PascalCase
 *
 * @param str - String to convert
 * @returns PascalCase string
 *
 * @example
 * ```typescript
 * pascalCase('hello world') // 'HelloWorld'
 * pascalCase('hello-world') // 'HelloWorld'
 * ```
 */
export const pascalCase = (str: string): string => {
  if (!str) {
    return '';
  }
  return str
    .toLowerCase()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
    .replace(/^./, chr => chr.toUpperCase());
};

/**
 * Remove all whitespace from a string
 *
 * @param str - String to process
 * @returns String without whitespace
 *
 * @example
 * ```typescript
 * removeWhitespace('hello world') // 'helloworld'
 * ```
 */
export const removeWhitespace = (str: string): string => {
  if (!str) {
    return '';
  }
  return str.replace(/\s+/g, '');
};

/**
 * Trim whitespace from both ends and collapse internal whitespace to single spaces
 *
 * @param str - String to normalize
 * @returns Normalized string
 *
 * @example
 * ```typescript
 * normalizeWhitespace('  hello   world  ') // 'hello world'
 * ```
 */
export const normalizeWhitespace = (str: string): string => {
  if (!str) {
    return '';
  }
  return str.trim().replace(/\s+/g, ' ');
};

/**
 * Check if a string contains another string (case-insensitive)
 *
 * @param str - String to search in
 * @param searchStr - String to search for
 * @returns Boolean indicating if search string is found
 */
export const containsIgnoreCase = (str: string, searchStr: string): boolean => {
  if (!str || !searchStr) {
    return false;
  }
  return str.toLowerCase().includes(searchStr.toLowerCase());
};

/**
 * Escape HTML special characters
 *
 * @param str - String to escape
 * @returns Escaped string
 */
export const escapeHtml = (str: string): string => {
  if (!str) {
    return '';
  }
  const htmlEscapes: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return str.replace(/[&<>"']/g, char => htmlEscapes[char]);
};

/**
 * Unescape HTML entities
 *
 * @param str - String to unescape
 * @returns Unescaped string
 */
export const unescapeHtml = (str: string): string => {
  if (!str) {
    return '';
  }
  const htmlUnescapes: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
  };
  return str.replace(/&(?:amp|lt|gt|quot|#39);/g, entity => htmlUnescapes[entity]);
};

/**
 * Reverse a string
 *
 * @param str - String to reverse
 * @returns Reversed string
 */
export const reverse = (str: string): string => {
  if (!str) {
    return '';
  }
  return str.split('').reverse().join('');
};

/**
 * Check if a string is a palindrome
 *
 * @param str - String to check
 * @returns Boolean indicating if string is a palindrome
 */
export const isPalindrome = (str: string): boolean => {
  if (!str) {
    return false;
  }
  const normalized = str.toLowerCase().replace(/[^a-z0-9]/g, '');
  return normalized === normalized.split('').reverse().join('');
};

/**
 * Count the number of words in a string
 *
 * @param str - String to count words in
 * @returns Number of words
 */
export const wordCount = (str: string): number => {
  if (!str) {
    return 0;
  }
  return str.trim().split(/\s+/).filter(word => word.length > 0).length;
};

/**
 * Extract initials from a name
 *
 * @param name - Full name
 * @param maxInitials - Maximum number of initials to return (default: 2)
 * @returns Initials string
 *
 * @example
 * ```typescript
 * getInitials('John Doe') // 'JD'
 * getInitials('John Michael Doe', 3) // 'JMD'
 * ```
 */
export const getInitials = (name: string, maxInitials = 2): string => {
  if (!name) {
    return '';
  }
  return name
    .split(/\s+/)
    .filter(word => word.length > 0)
    .slice(0, maxInitials)
    .map(word => word[0].toUpperCase())
    .join('');
};

/**
 * Mask a string, showing only a certain number of characters
 *
 * @param str - String to mask
 * @param visibleStart - Number of characters to show at start (default: 4)
 * @param visibleEnd - Number of characters to show at end (default: 4)
 * @param maskChar - Character to use for masking (default: '*')
 * @returns Masked string
 *
 * @example
 * ```typescript
 * maskString('1234567890', 2, 2) // '12******90'
 * maskString('secret@example.com', 3, 10) // 'sec***example.com'
 * ```
 */
export const maskString = (
  str: string,
  visibleStart = 4,
  visibleEnd = 4,
  maskChar = '*'
): string => {
  if (!str || str.length <= visibleStart + visibleEnd) {
    return str;
  }
  const start = str.substring(0, visibleStart);
  const end = str.substring(str.length - visibleEnd);
  const maskLength = str.length - visibleStart - visibleEnd;
  return start + maskChar.repeat(maskLength) + end;
};
