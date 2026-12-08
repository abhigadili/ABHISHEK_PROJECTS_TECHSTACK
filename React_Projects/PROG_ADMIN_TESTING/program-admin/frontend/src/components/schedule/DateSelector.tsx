import { Calendar } from 'lucide-react';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";

interface DateSelectorProps {
  label: string;
  selected: Date | null;
  onChange: (date: Date | null) => void;
}

export function DateSelector({ label, selected, onChange }: DateSelectorProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-on-surface mb-2">{label}</label>
      <div className="relative">
        <Calendar className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant pointer-events-none z-10" />
        <DatePicker
          selected={selected}
          onChange={onChange}
          dateFormat="MMMM d, yyyy"
          className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
          calendarClassName="bg-white shadow-elevation-2 rounded-lg border border-outline-variant"
          popperClassName="z-50"
          wrapperClassName="w-full"
        />
      </div>
    </div>
  );
}