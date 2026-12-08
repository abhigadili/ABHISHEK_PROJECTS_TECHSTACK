import moment from 'moment';
import { useMemo } from 'react';

export const useDynamicPipe = () => {
  const pipes = useMemo(
    () => ({
      date: (
        value: string | number | Date,
        format = 'MMM d, y',
        locale = 'en-US'
      ) => {
        if (!value) return '';
        return formatDate(new Date(value), format, locale);
      },

      number: (value: number, locale = 'en-US', digitInfo?: string) => {
        if (value === undefined || value === null) return '';
        return formatNumber(value, locale, digitInfo);
      },

      utcDate: (value: string | number | Date) => {
        if (!value) return '';
        return moment(new Date(value)).format('MMM D, YYYY h:mm A');
      },

      dateOnly: (value: string | number | Date) => {
        if (!value) return '';
        return moment(value).format('YYYY-MM-DD');
      },

      dateTimeFormat: (value: string | number | Date) => {
        if (!value) return '';
        return moment(value).format('MMM D, YYYY h:mm A');
      },

      longDateTimeFormat: (value: string | number | Date) => {
        if (!value) return '';
        return moment(value).format('LLL');
      },

      radix: (value: number) => {
        if (value === undefined || value === null) return '';
        const formatter = new Intl.NumberFormat('en-US', {
          style: 'decimal',
          maximumFractionDigits: 2,
          minimumFractionDigits: 0,
        });
        return formatter.format(value);
      },

      duration: (value: number) => {
        if (!value) return '';

        let result = '';
        let remainingValue = value;

        if (remainingValue >= 3600) {
          const hours = Math.floor(remainingValue / 3600);
          result = hours + 'h ';
          remainingValue %= 3600;
        }

        if (remainingValue >= 60) {
          const minutes = Math.floor(remainingValue / 60);
          result += minutes + 'm ';
          remainingValue %= 60;
        }

        if (remainingValue) {
          result += Math.floor(remainingValue) + 's';
        }

        return result.trim();
      },
    }),
    []
  );

  return { pipes };
};

// Helper functions for date and number formatting
function formatDate(date: Date, format: string, locale: string): string {
  try {
    // Use Intl API for basic date formatting
    const options: Intl.DateTimeFormatOptions = {
      year: format.includes('y') ? 'numeric' : undefined,
      month: format.includes('MMM')
        ? 'short'
        : format.includes('MM')
        ? '2-digit'
        : undefined,
      day: format.includes('d') ? 'numeric' : undefined,
      hour:
        format.includes('h') || format.includes('H') ? 'numeric' : undefined,
      minute: format.includes('m') ? 'numeric' : undefined,
      second: format.includes('s') ? 'numeric' : undefined,
    };

    return new Intl.DateTimeFormat(locale, options).format(date);
  } catch (error) {
    console.error('Error formatting date:', error);
    return date.toString();
  }
}

function formatNumber(
  value: number,
  locale: string,
  digitInfo?: string
): string {
  try {
    const options: Intl.NumberFormatOptions = {};

    if (digitInfo) {
      const parts = digitInfo.split('.');
      if (parts.length === 2) {
        if (parts[0]) options.minimumIntegerDigits = parseInt(parts[0], 10);

        if (parts[1]) {
          const fractionPart = parts[1].split('-');
          if (fractionPart.length === 2) {
            options.minimumFractionDigits = parseInt(fractionPart[0], 10);
            options.maximumFractionDigits = parseInt(fractionPart[1], 10);
          } else {
            options.minimumFractionDigits = parseInt(fractionPart[0], 10);
            options.maximumFractionDigits = parseInt(fractionPart[0], 10);
          }
        }
      }
    }

    return new Intl.NumberFormat(locale, options).format(value);
  } catch (error) {
    console.error('Error formatting number:', error);
    return value.toString();
  }
}
