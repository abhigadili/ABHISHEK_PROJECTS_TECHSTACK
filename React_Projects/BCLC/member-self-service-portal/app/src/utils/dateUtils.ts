import { format, parseISO, differenceInDays } from 'date-fns';

export const formatDate = (date: string): string => {
  try {
    return format(parseISO(date), 'MMM d, yyyy');
  } catch (error) {
    return 'Invalid date';
  }
};

export const formatDateForInput = (date?: string): string => {
  if(!date){
    return '';
  }
  try {
    return format(parseISO(date), 'yyyy-MM-dd');
  } catch (error) {
    return '';
  }
};

export const calculateNights = (checkIn: string, checkOut: string): number => {
  try {
    const startDate = parseISO(checkIn);
    const endDate = parseISO(checkOut);
    return Math.max(0, differenceInDays(endDate, startDate));
  } catch (error) {
    return 0;
  }
};
