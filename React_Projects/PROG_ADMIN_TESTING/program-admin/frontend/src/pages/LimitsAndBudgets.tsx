
import { useState } from 'react';

function LimitsAndBudgetsPage({ onChangeEvent }: any) {
    const [perDay, setPerDay] = useState('');
    const [perWeek, setPerWeek] = useState('');
    const [perOffer, setPerOffer] = useState('');
    const [totalBudget, setTotalBudget] = useState('');
    const [totalRedemption, setTotalRedemption] = useState('');

    const onChangeInputFields = (key: string, value: string) => {
        onChangeEvent(key, value);
    }

    return (
        <div className="bg-white rounded-lg shadow-md border border-[1px] border-gray-300 border-solid">
            <div className="border-b border-b-[1px] border-gray-300 border-solid">
                <h2 className="text-xl font-bold p-6">Limits & Budgets</h2>
            </div>
            <form className="space-y-4 p-6">
                <div className="mb-4">
                    <h3 className="text-lg font-semibold text-orange-500 mb-4">Usage Limits</h3>
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Per Day</label>
                            <input 
                                type="number" 
                                value={perDay}
                                onChange={(e) => {setPerDay(e.target.value);onChangeInputFields("perDayLimit", e.target.value)}}
                                placeholder="0"
                                className="mt-1 block w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Per Week</label>
                            <input 
                                type="number" 
                                value={perWeek}
                                onChange={(e) => {setPerWeek(e.target.value);onChangeInputFields("perWeekLimit", e.target.value)}}
                                placeholder="0"
                                className="mt-1 block w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Per Offer</label>
                            <input 
                                type="number" 
                                value={perOffer}
                                onChange={(e) => {setPerOffer(e.target.value);onChangeInputFields("perOfferLimit", e.target.value)}}
                                placeholder="0"
                                className="mt-1 block w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                </div>
                
                <div className="mt-6">
                    <h3 className="text-lg font-semibold text-orange-500 mb-4">Budget Controls</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Total Budget</label>
                            <input 
                                type="number" 
                                value={totalBudget}
                                onChange={(e) => setTotalBudget(e.target.value)}
                                placeholder="0"
                                className="mt-1 block w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Total Redemption</label>
                            <input 
                                type="number" 
                                value={totalRedemption}
                                onChange={(e) => setTotalRedemption(e.target.value)}
                                placeholder="0"
                                className="mt-1 block w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
}

export default LimitsAndBudgetsPage;