/**
 * Deep equality check for objects and arrays
 *
 * @param obj1 - First object to compare
 * @param obj2 - Second object to compare
 * @returns Boolean indicating if objects are deeply equal
 *
 * @example
 * ```typescript
 * isEqualObjects({ a: 1, b: 2 }, { a: 1, b: 2 }) // true
 * isEqualObjects([1, 2, 3], [1, 2, 3]) // true
 * isEqualObjects({ a: 1 }, { a: 2 }) // false
 * ```
 */
export const isEqualObjects = (obj1: any, obj2: any): boolean => {
  // Handle direct equality, null and undefined
  if (obj1 === obj2) return true;
  if (
    obj1 === null ||
    obj2 === null ||
    obj1 === undefined ||
    obj2 === undefined
  )
    return false;

  // Handle different types
  if (typeof obj1 !== typeof obj2) return false;

  // Handle arrays
  if (Array.isArray(obj1) && Array.isArray(obj2)) {
    if (obj1.length !== obj2.length) return false;
    for (let i = 0; i < obj1.length; i++) {
      if (!isEqualObjects(obj1[i], obj2[i])) return false;
    }
    return true;
  }

  // Handle regular objects
  if (typeof obj1 === 'object' && typeof obj2 === 'object') {
    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);
    if (keys1.length !== keys2.length) return false;
    return keys1.every(
      key => keys2.includes(key) && isEqualObjects(obj1[key], obj2[key])
    );
  }

  // Handle primitives
  return obj1 === obj2;
};

/**
 * Deep clone an object or array
 *
 * @param obj - Object to clone
 * @returns Deep cloned object
 */
export const deepClone = <T>(obj: T): T => {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(item => deepClone(item)) as any;
  }
  const cloned = {} as T;
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      cloned[key] = deepClone(obj[key]);
    }
  }
  return cloned;
};

/**
 * Remove empty fields from an object
 *
 * @param obj - Object to clean
 * @returns Object with empty fields removed
 *
 * @example
 * ```typescript
 * removeEmptyFields({ a: 1, b: undefined, c: '' }) // { a: 1 }
 * ```
 */
export const removeEmptyFields = <T extends Record<string, any>>(obj: T): Partial<T> => {
  const result: any = {};
  for (const key in obj) {
    if (obj[key] !== undefined && obj[key] !== null && obj[key] !== '') {
      result[key] = obj[key];
    }
  }
  return result;
};

/**
 * Get a nested property value from an object using a path string
 *
 * @param obj - Object to search in
 * @param path - Path to property (e.g., 'user.address.city')
 * @param defaultValue - Default value if path not found
 * @returns Value at path or default value
 *
 * @example
 * ```typescript
 * const obj = { user: { address: { city: 'NYC' } } };
 * getNestedValue(obj, 'user.address.city') // 'NYC'
 * getNestedValue(obj, 'user.phone', 'N/A') // 'N/A'
 * ```
 */
export const getNestedValue = (
  obj: any,
  path: string,
  defaultValue: any = undefined
): any => {
  if (!obj || !path) {
    return defaultValue;
  }
  const value = path.split('.').reduce((acc, part) => {
    return acc && acc[part] !== undefined ? acc[part] : undefined;
  }, obj);
  return value !== undefined ? value : defaultValue;
};

/**
 * Set a nested property value in an object using a path string
 *
 * @param obj - Object to modify
 * @param path - Path to property (e.g., 'user.address.city')
 * @param value - Value to set
 * @returns Modified object
 */
export const setNestedValue = (obj: any, path: string, value: any): any => {
  if (!obj || !path) {
    return obj;
  }
  const keys = path.split('.');
  const lastKey = keys.pop()!;
  const target = keys.reduce((acc, key) => {
    if (!acc[key]) {
      acc[key] = {};
    }
    return acc[key];
  }, obj);
  target[lastKey] = value;
  return obj;
};

/**
 * Omit specified keys from an object
 *
 * @param obj - Source object
 * @param keys - Keys to omit
 * @returns New object without specified keys
 */
export const omit = <T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[]
): Omit<T, K> => {
  const result = { ...obj };
  keys.forEach(key => delete result[key]);
  return result;
};

/**
 * Pick specified keys from an object
 *
 * @param obj - Source object
 * @param keys - Keys to pick
 * @returns New object with only specified keys
 */
export const pick = <T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[]
): Pick<T, K> => {
  const result = {} as Pick<T, K>;
  keys.forEach(key => {
    if (key in obj) {
      result[key] = obj[key];
    }
  });
  return result;
};

/**
 * Merge multiple objects deeply
 *
 * @param objects - Objects to merge
 * @returns Merged object
 */
export const deepMerge = <T extends Record<string, any>>(...objects: Partial<T>[]): T => {
  const result: any = {};
  for (const obj of objects) {
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        if (
          typeof obj[key] === 'object' &&
          obj[key] !== null &&
          !Array.isArray(obj[key])
        ) {
          result[key] = deepMerge(result[key] || {}, obj[key]);
        } else {
          result[key] = obj[key];
        }
      }
    }
  }
  return result;
};

/**
 * Group array items by a key
 *
 * @param array - Array to group
 * @param key - Key to group by (string or function)
 * @returns Grouped object
 *
 * @example
 * ```typescript
 * const users = [
 *   { name: 'John', role: 'admin' },
 *   { name: 'Jane', role: 'user' },
 *   { name: 'Bob', role: 'admin' }
 * ];
 * groupBy(users, 'role')
 * // { admin: [{ name: 'John', ... }, { name: 'Bob', ... }], user: [{ name: 'Jane', ... }] }
 * ```
 */
export const groupBy = <T>(
  array: T[],
  key: keyof T | ((item: T) => string | number)
): Record<string, T[]> => {
  if (!array || !Array.isArray(array)) {
    return {};
  }
  return array.reduce((result, item) => {
    const groupKey = typeof key === 'function' ? key(item) : String(item[key]);
    if (!result[groupKey]) {
      result[groupKey] = [];
    }
    result[groupKey].push(item);
    return result;
  }, {} as Record<string, T[]>);
};

/**
 * Sort array by a key or compare function
 *
 * @param array - Array to sort
 * @param key - Key to sort by or compare function
 * @param order - Sort order ('asc' or 'desc')
 * @returns Sorted array
 */
export const sortBy = <T>(
  array: T[],
  key: keyof T | ((item: T) => any),
  order: 'asc' | 'desc' = 'asc'
): T[] => {
  if (!array || !Array.isArray(array)) {
    return [];
  }
  const sorted = [...array].sort((a, b) => {
    const aVal = typeof key === 'function' ? key(a) : a[key];
    const bVal = typeof key === 'function' ? key(b) : b[key];
    if (aVal < bVal) return order === 'asc' ? -1 : 1;
    if (aVal > bVal) return order === 'asc' ? 1 : -1;
    return 0;
  });
  return sorted;
};

/**
 * Get unique items from an array
 *
 * @param array - Array to filter
 * @param key - Optional key to determine uniqueness
 * @returns Array with unique items
 */
export const unique = <T>(array: T[], key?: keyof T): T[] => {
  if (!array || !Array.isArray(array)) {
    return [];
  }
  if (!key) {
    return [...new Set(array)];
  }
  const seen = new Set();
  return array.filter(item => {
    const value = item[key];
    if (seen.has(value)) {
      return false;
    }
    seen.add(value);
    return true;
  });
};

/**
 * Flatten a nested array
 *
 * @param array - Array to flatten
 * @param depth - Maximum depth to flatten (default: Infinity)
 * @returns Flattened array
 */
export const flatten = <T>(array: any[], depth = Infinity): T[] => {
  if (!array || !Array.isArray(array)) {
    return [];
  }
  if (depth === 0) {
    return array;
  }
  return array.reduce((acc, item) => {
    if (Array.isArray(item)) {
      acc.push(...flatten(item, depth - 1));
    } else {
      acc.push(item);
    }
    return acc;
  }, []);
};

/**
 * Split array into chunks
 *
 * @param array - Array to chunk
 * @param size - Chunk size
 * @returns Array of chunks
 *
 * @example
 * ```typescript
 * chunk([1, 2, 3, 4, 5], 2) // [[1, 2], [3, 4], [5]]
 * ```
 */
export const chunk = <T>(array: T[], size: number): T[][] => {
  if (!array || !Array.isArray(array) || size <= 0) {
    return [];
  }
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

/**
 * Find the difference between two arrays
 *
 * @param array1 - First array
 * @param array2 - Second array
 * @returns Items in array1 that are not in array2
 */
export const difference = <T>(array1: T[], array2: T[]): T[] => {
  if (!array1 || !Array.isArray(array1)) {
    return [];
  }
  if (!array2 || !Array.isArray(array2)) {
    return array1;
  }
  const set2 = new Set(array2);
  return array1.filter(item => !set2.has(item));
};

/**
 * Find the intersection of two arrays
 *
 * @param array1 - First array
 * @param array2 - Second array
 * @returns Items present in both arrays
 */
export const intersection = <T>(array1: T[], array2: T[]): T[] => {
  if (!array1 || !Array.isArray(array1) || !array2 || !Array.isArray(array2)) {
    return [];
  }
  const set2 = new Set(array2);
  return array1.filter(item => set2.has(item));
};

/**
 * Sum numeric values in an array
 *
 * @param array - Array of numbers
 * @param key - Optional key to sum by for array of objects
 * @returns Sum of values
 */
export const sum = <T>(array: T[], key?: keyof T): number => {
  if (!array || !Array.isArray(array)) {
    return 0;
  }
  return array.reduce((total, item) => {
    const value = key ? Number(item[key]) : Number(item);
    return total + (isNaN(value) ? 0 : value);
  }, 0);
};

/**
 * Calculate average of numeric values in an array
 *
 * @param array - Array of numbers
 * @param key - Optional key to average by for array of objects
 * @returns Average of values
 */
export const average = <T>(array: T[], key?: keyof T): number => {
  if (!array || !Array.isArray(array) || array.length === 0) {
    return 0;
  }
  return sum(array, key) / array.length;
};

/**
 * Get minimum value from an array
 *
 * @param array - Array of numbers
 * @param key - Optional key to compare by for array of objects
 * @returns Minimum value
 */
export const min = <T>(array: T[], key?: keyof T): number | undefined => {
  if (!array || !Array.isArray(array) || array.length === 0) {
    return undefined;
  }
  const values = key ? array.map(item => Number(item[key])) : array.map(Number);
  return Math.min(...values.filter(v => !isNaN(v)));
};

/**
 * Get maximum value from an array
 *
 * @param array - Array of numbers
 * @param key - Optional key to compare by for array of objects
 * @returns Maximum value
 */
export const max = <T>(array: T[], key?: keyof T): number | undefined => {
  if (!array || !Array.isArray(array) || array.length === 0) {
    return undefined;
  }
  const values = key ? array.map(item => Number(item[key])) : array.map(Number);
  return Math.max(...values.filter(v => !isNaN(v)));
};

/**
 * Shuffle an array randomly
 *
 * @param array - Array to shuffle
 * @returns Shuffled array
 */
export const shuffle = <T>(array: T[]): T[] => {
  if (!array || !Array.isArray(array)) {
    return [];
  }
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/**
 * Get a random item from an array
 *
 * @param array - Array to sample from
 * @returns Random item
 */
export const sample = <T>(array: T[]): T | undefined => {
  if (!array || !Array.isArray(array) || array.length === 0) {
    return undefined;
  }
  return array[Math.floor(Math.random() * array.length)];
};
