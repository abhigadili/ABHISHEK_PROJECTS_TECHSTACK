import { Button } from '@lm-org/rds';
import { X } from 'lucide-react';
import React from 'react';

interface DateFormatInfoProps {
  onClose: () => void;
}

const DateFormatInfo: React.FC<DateFormatInfoProps> = ({ onClose }) => {
  return (
    <div className="p-0 px-4 max-h-[calc(100vh/1.5-6rem)] overflow-hidden flex flex-col">
      <div className="flex justify-between items-center mb-2 flex-shrink-0">
        <div className="text-sm font-medium pr-2">Date Format Information</div>
        <Button onClick={onClose} size="icon" className="flex-shrink-0">
          <X className="h-4 w-4" />
        </Button>
      </div>
      <div className="text-xs font-normal text-gray-800 py-1 flex-shrink-0">
        Below you will find what each variable represents:
      </div>
      <div className="py-2 text-xs text-gray-800 flex-1 min-h-0 overflow-auto">
        <p className="py-0.5 break-words">
          <strong className="font-semibold">DD</strong> - Numeric day of the month (ex. 01,02,03,04)
        </p>
        <p className="py-0.5 break-words">
          <strong className="font-semibold">dd</strong> - Abbreviated day of the week (ex. Mon, Tue, Wed)
        </p>
        <p className="py-0.5 break-words">
          <strong className="font-semibold">EEEEE</strong> - Day of the week (ex. Monday, Tuesday,
          Wednesday)
        </p>
        <p className="py-0.5 break-words">
          <strong className="font-semibold">HH</strong> - Hour, 2 digits in 24 hour clock (ex. 01, 02, 03)
        </p>
        <p className="py-0.5 break-words">
          <strong className="font-semibold">hh</strong> - Hour, 2 digits in 12 hour clock (ex. 01, 02, 03)
        </p>
        <p className="py-0.5 break-words">
          <strong className="font-semibold">MMM</strong> - Abbreviated month (ex. Jan, Feb, Mar)
        </p>
        <p className="py-0.5 break-words">
          <strong className="font-semibold">MMMMM</strong> - Month (ex. January, February, March ) (ex.
          Jan, Feb, Mar)
        </p>
        <p className="py-0.5 break-words">
          <strong className="font-semibold">MM</strong> - Numeric month(ex. 01,02,03,04)
        </p>
        <p className="py-0.5 break-words">
          <strong className="font-semibold">mm</strong> - Abbreviated minutes (ex. 01, 02, 03)
        </p>
        <p className="py-0.5 break-words">
          <strong className="font-semibold">SS</strong> - Second, 2 digits in 24 hours (ex. 01, 02, 03)
        </p>
        <p className="py-0.5 break-words">
          <strong className="font-semibold">ss</strong> - Second, 2 digits in 12 hours (ex. 01, 02, 03)
        </p>
        <p className="py-0.5 break-words">
          <strong className="font-semibold">a</strong> - Meridiem indicator (ex. AM, PM)
        </p>
        <p className="py-0.5 break-words">
          <strong className="font-semibold">YYYY</strong> - Week year, or the year the week falls into
          (ex. 2023,2024,2025)
        </p>
        <p className="py-0.5 break-words">
          <strong className="font-semibold">yyyy</strong> - Calendar year (ex. 2023, 2024, 2025)
        </p>
      </div>
      <div className="flex justify-end pt-2 pb-4 flex-shrink-0">
        <Button variant="filled" onClick={onClose} className="min-h-[2.25rem]">
          Ok
        </Button>
      </div>
    </div>
  );
};

export default DateFormatInfo;
