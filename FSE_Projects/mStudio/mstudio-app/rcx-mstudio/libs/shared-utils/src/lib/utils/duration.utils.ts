/**
 * Calculate duration in seconds between two timestamps
 *
 * @param startTime - Start time string or Date
 * @param endTime - End time string or Date
 * @returns Duration in seconds
 *
 * @example
 * ```typescript
 * calculateDurationInSeconds('2024-01-15T10:00:00', '2024-01-15T10:05:00') // 300
 * ```
 */
export const calculateDurationInSeconds = (
  startTime: string | Date,
  endTime: string | Date
): number => {
  const durationInSeconds =
    (new Date(endTime).getTime() - new Date(startTime).getTime()) / 1000;
  return durationInSeconds;
};

/**
 * Calculate and format duration between two timestamps as a human-readable string
 *
 * @param startTime - Start time string or Date
 * @param endTime - End time string or Date
 * @returns Formatted duration string (e.g., "2h 30m 15s")
 *
 * @example
 * ```typescript
 * calculateDuration('2024-01-15T10:00:00', '2024-01-15T12:30:15')
 * // Returns: "2h 30m 15s"
 * ```
 */
export const calculateDuration = (
  startTime: string | Date,
  endTime: string | Date
): string => {
  let duration =
    (new Date(endTime).getTime() - new Date(startTime).getTime()) / 1000;
  let result = '';

  if (duration > 3600) {
    result = Math.floor(duration / 3600) + 'h ';
    duration = duration % 3600;
  }
  if (duration > 60) {
    result += Math.floor(duration / 60) + 'm ';
    duration = duration % 60;
  }
  if (duration) {
    result += duration + 's';
  }

  return result;
};

/**
 * Format seconds into a human-readable string
 *
 * @param seconds - Duration in seconds
 * @returns Formatted duration string
 *
 * @example
 * ```typescript
 * formatDuration(3665) // "1h 1m 5s"
 * formatDuration(90) // "1m 30s"
 * ```
 */
export const formatDuration = (seconds: number): string => {
  if (!seconds || seconds < 0) {
    return '0s';
  }

  let remaining = seconds;
  let result = '';

  if (remaining >= 3600) {
    const hours = Math.floor(remaining / 3600);
    result += `${hours}h `;
    remaining = remaining % 3600;
  }

  if (remaining >= 60) {
    const minutes = Math.floor(remaining / 60);
    result += `${minutes}m `;
    remaining = remaining % 60;
  }

  if (remaining > 0 || result === '') {
    result += `${Math.floor(remaining)}s`;
  }

  return result.trim();
};

/**
 * Convert milliseconds to seconds
 *
 * @param milliseconds - Duration in milliseconds
 * @returns Duration in seconds
 */
export const msToSeconds = (milliseconds: number): number => {
  return milliseconds / 1000;
};

/**
 * Convert seconds to milliseconds
 *
 * @param seconds - Duration in seconds
 * @returns Duration in milliseconds
 */
export const secondsToMs = (seconds: number): number => {
  return seconds * 1000;
};

/**
 * Convert minutes to seconds
 *
 * @param minutes - Duration in minutes
 * @returns Duration in seconds
 */
export const minutesToSeconds = (minutes: number): number => {
  return minutes * 60;
};

/**
 * Convert hours to seconds
 *
 * @param hours - Duration in hours
 * @returns Duration in seconds
 */
export const hoursToSeconds = (hours: number): number => {
  return hours * 3600;
};

/**
 * Parse a duration string (e.g., "2h 30m 15s") into seconds
 *
 * @param durationStr - Duration string
 * @returns Duration in seconds
 *
 * @example
 * ```typescript
 * parseDuration("2h 30m 15s") // 9015
 * parseDuration("1h") // 3600
 * ```
 */
export const parseDuration = (durationStr: string): number => {
  if (!durationStr) {
    return 0;
  }

  let totalSeconds = 0;
  const hourMatch = durationStr.match(/(\d+)h/);
  const minuteMatch = durationStr.match(/(\d+)m/);
  const secondMatch = durationStr.match(/(\d+)s/);

  if (hourMatch) {
    totalSeconds += parseInt(hourMatch[1], 10) * 3600;
  }
  if (minuteMatch) {
    totalSeconds += parseInt(minuteMatch[1], 10) * 60;
  }
  if (secondMatch) {
    totalSeconds += parseInt(secondMatch[1], 10);
  }

  return totalSeconds;
};
