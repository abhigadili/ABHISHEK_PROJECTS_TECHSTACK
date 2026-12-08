import { useState } from 'react';
import { IoIosArrowForward, IoIosArrowDown } from "react-icons/io";

function SchedulePromoPage({ onChangeEvent }: any) {
    const [isOpen, setIsOpen] = useState(false);
    const [isWeekOpen, setIsWeekOpen] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [coolOffPeriod, setCoolOffPeriod] = useState('');

    const onChangeInputFields = (key: string, value: string) => {
        onChangeEvent(key, value);
    }

    return (
        <div className="bg-white rounded-lg shadow-md border border-[1px] border-gray-300 border-solid">
            <div className="border-b border-b-[1px] border-gray-300 border-solid">
                <h2 className="text-xl font-bold p-6">Schedule</h2>
            </div>
            <form className="space-y-4 p-6">
                <div className="mb-4">
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                            <input 
                                type="date" 
                                value={startDate}
                                onChange={(e) => {setStartDate(e.target.value);onChangeInputFields("effectiveFrom", e.target.value)}}
                                className="mt-1 block w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                            <input 
                                type="date" 
                                value={endDate}
                                onChange={(e) => {setEndDate(e.target.value);onChangeInputFields("effectiveTo", e.target.value)}}
                                className="mt-1 block w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Cool Off Period (mins)</label>
                            <input 
                                type="number" 
                                value={coolOffPeriod}
                                onChange={(e) => {setCoolOffPeriod(e.target.value);onChangeInputFields("coolOffPeriod", e.target.value)}}
                                placeholder="Enter cool off period"
                                className="mt-1 block w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                </div>

                <div className="w-full mt-4">
                    <div
                        className="flex items-center gap-2 p-4 bg-gray-50 border rounded-lg cursor-pointer"
                        onClick={() => setIsWeekOpen(!isWeekOpen)}
                    >
                        {!isWeekOpen && <IoIosArrowForward size={22}></IoIosArrowForward>}
                        {isWeekOpen && <IoIosArrowDown size={22}></IoIosArrowDown>}
                        <span className="text-sm font-medium text-gray-700">Weekly Schedule</span>
                        
                    </div>
                    {isWeekOpen && (
                        <div className="p-4 bg-white border-t rounded-b-lg">
                            <p className="text-sm text-gray-600">Weekly Schedule WIP.....</p>
                        </div>
                    )}
                </div>

                <div className="w-full mt-4">
                    <div
                        className="flex items-center gap-2 p-4 bg-gray-50 border rounded-lg cursor-pointer"
                        onClick={() => setIsOpen(!isOpen)}
                    >
                        {!isOpen && <IoIosArrowForward size={22}></IoIosArrowForward>}
                        {isOpen && <IoIosArrowDown size={22}></IoIosArrowDown>}
                        <span className="text-sm font-medium text-gray-700">Advanced Options</span>
                        
                    </div>
                    {isOpen && (
                        <div className="p-4 bg-white border-t rounded-b-lg">
                            <p className="text-sm text-gray-600">PROMO POLICIES - Advance Options Here</p>
                        </div>
                    )}
                </div>

            </form>
            
        </div>
    );
}

export default SchedulePromoPage;