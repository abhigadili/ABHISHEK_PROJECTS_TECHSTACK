import { X } from 'lucide-react';
import React from 'react';

interface DateFormatInfoProps {
  onClose: () => void;
}

const DateFormatInfo: React.FC<DateFormatInfoProps> = ({ onClose }) => {
  return (
    <div className="p-0 px-6">
      <div className="flex justify-between items-center">
        <div className="text-lg font-medium">Date Format Information</div>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="text-base font-normal text-gray-800 py-1">
        Below you will find what each variable represents:
      </div>
      <div className="py-5 text-sm text-gray-800">
        <p className="py-0.5"><strong>DD</strong> - Numeric month (ex. 01,02,03,04)</p>
        <p className="py-0.5"><strong>dd</strong> - Abbreviated day of the week (ex. Mon, Tue, Wed)</p>
        <p className="py-0.5"><strong>HH</strong> - Hour, 2 digits in 24 hour clock (ex. 01, 02, 03)</p>
        <p className="py-0.5"><strong>hh</strong> - Hour, 2 digits in 12 hour clock (ex. 01, 02, 03)</p>
        <p className="py-0.5"><strong>MMM</strong> - Abbreviated month (ex. Jan, Feb, Mar)</p>
        <p className="py-0.5"><strong>MM</strong> - Numeric month(ex. 01,02,03,04)</p>
        <p className="py-0.5"><strong>mm</strong> - Abbreviated minutes (ex. 01, 02, 03)</p>
        <p className="py-0.5"><strong>SS</strong> - Second, 2 digits in 24 hours (ex. 01, 02, 03)</p>
        <p className="py-0.5"><strong>ss</strong> - Second, 2 digits in 12 hours (ex. 01, 02, 03)</p>
        <p className="py-0.5"><strong>YYYY</strong> - Week year, or the year the week falls into (ex. 2023,2024,2025)</p>
        <p className="py-0.5"><strong>yyyy</strong> - Calendar year (ex. 2023, 2024, 2025)</p>
      </div>
      <div className="flex justify-end pb-6">
        <button 
          onClick={onClose}
          className="px-3 py-2 bg-blue-800 text-white rounded text-sm font-medium"
        >
          Ok
        </button>
      </div>
    </div>
  );
};

export default DateFormatInfo;
