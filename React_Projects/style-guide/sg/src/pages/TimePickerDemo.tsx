import React, { useState } from "react";

import { DateTimePicker } from "../components/common/DatePicker";
import { FormLabel } from "../components/common/FormLabel";

const TimePickerDemo: React.FC = () => {
  const [selectedDateTime, setSelectedDateTime] = useState<Date | null>(
    new Date()
  );
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [selectedTime, setSelectedTime] = useState<Date | null>(new Date());

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-md mx-auto space-y-8">
        <div className="bg-gray-800 rounded-xl shadow-lg p-6">
          <h1 className="text-2xl font-bold mb-6 text-gray-100">
            Date & Time Picker Demo
          </h1>

          <div className="space-y-6">
            <div>
              <FormLabel htmlFor="date-picker">Date Picker</FormLabel>
              <DateTimePicker
                value={selectedDate}
                onChange={setSelectedDate}
                className="w-full"
              />
              <p className="mt-2 text-body-small text-gray-400">
                Selected Date: {selectedDate?.toLocaleDateString()}
              </p>
            </div>

            <div>
              <FormLabel htmlFor="datetime-picker">Date Time Picker</FormLabel>
              <DateTimePicker
                value={selectedDateTime}
                onChange={setSelectedDateTime}
                className="w-full"
              />
              <p className="mt-2 text-body-small text-gray-400">
                Selected Date & Time: {selectedDateTime?.toLocaleString()}
              </p>
            </div>

            <div>
              <FormLabel htmlFor="disabled-picker">Disabled Picker</FormLabel>
              <DateTimePicker
                value={selectedTime}
                onChange={setSelectedTime}
                className="w-full"
                disabled={true}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimePickerDemo;
