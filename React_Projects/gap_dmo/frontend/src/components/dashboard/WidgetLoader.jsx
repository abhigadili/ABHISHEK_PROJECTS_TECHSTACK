import React from 'react';
export function WidgetLoader() {
    return (<div className="bg-white border border-gray-200 rounded-md overflow-hidden h-full animate-pulse">
        {/* Loading Header */}
        <div className="p-4 bg-primary-700/50">
            <div className="flex justify-between items-center">
                <div className="h-6 w-48 bg-gray-300 rounded"></div>
                <div className="h-6 w-20 bg-gray-300 rounded-2xl"></div>
            </div>
        </div>

        {/* Loading Content */}
        <div className="flex flex-col">
            {/* Loading Points Summary */}
            <div className="p-4 border-b border-gray-200 bg-gray-50">
                <div className="h-4 w-28 bg-gray-300 rounded mb-3"></div>

                <div className="flex flex-col md:flex-row md:justify-between">
                    {/* Loading Total Points */}
                    <div className="mb-4 md:mb-0">
                        <div className="h-4 w-24 bg-gray-300 rounded mb-2"></div>
                        <div className="h-6 w-20 bg-gray-300 rounded"></div>
                    </div>

                    {/* Loading Total Spend */}
                    <div className="mb-4 md:mb-0">
                        <div className="h-4 w-24 bg-gray-300 rounded mb-2"></div>
                        <div className="h-6 w-20 bg-gray-300 rounded"></div>
                    </div>
                </div>

                {/* Loading Line Items */}
                <div className="mt-6">
                    {[1, 2].map((item) => (
                        <div key={item} className="flex justify-between items-center mb-2">
                            <div className="h-4 w-32 bg-gray-300 rounded"></div>
                            <div className="h-4 w-16 bg-gray-300 rounded"></div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Loading Progress Tracking */}
            <div className="p-4">
                {/* Loading Spend Progress */}
                <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                        <div className="h-2 w-24 bg-gray-300 rounded"></div>
                        <div className="h-2 w-24 bg-gray-300 rounded"></div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
                        <div className="h-2 w-2/3 bg-gray-300 rounded-full"></div>
                    </div>
                </div>

                {/* Loading Points Progress */}
                <div className="mb-2">
                    <div className="flex justify-between items-center mb-2">
                        <div className="h-2 w-24 bg-gray-300 rounded"></div>
                        <div className="h-2 w-24 bg-gray-300 rounded"></div>
                    </div>

                </div>
            </div>
        </div>
    </div>)
}