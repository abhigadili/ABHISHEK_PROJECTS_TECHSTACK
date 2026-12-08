import React from 'react';

export function StreakCardSkeleton() {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 overflow-hidden">
            {/* Header Section */}
            <div className="p-4 bg-gradient-to-r from-primary-50 to-white border-b border-secondary-200">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="h-6 w-6 bg-secondary-100 rounded animate-pulse" />
                        <div className="h-7 w-64 bg-secondary-100 rounded animate-pulse" />
                    </div>
                    <div className="flex items-center space-x-4">
                        {/* Filter buttons skeleton */}
                        <div className="flex rounded-lg border border-secondary-200 overflow-hidden">
                            <div className="px-4 py-2 w-20 bg-secondary-100 animate-pulse" />
                            <div className="px-4 py-2 w-20 bg-secondary-100 animate-pulse" />
                        </div>
                        {/* Refresh button skeleton */}
                        <div className="p-2 rounded-lg bg-secondary-100 animate-pulse">
                            <div className="h-5 w-5" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="p-4 border-b border-secondary-200">
                <div className="grid gap-6">
                    {[1].map((index) => (
                        <div key={index} className="bg-white rounded-lg border border-secondary-200 p-4">
                            <div className="space-y-4">
                                {/* Challenge Header */}
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="h-8 w-8 bg-secondary-100 rounded-full animate-pulse" />
                                        <div className="h-6 w-48 bg-secondary-100 rounded animate-pulse" />
                                    </div>
                                    <div className="h-6 w-24 bg-secondary-100 rounded animate-pulse" />
                                </div>

                                {/* Challenge Details */}
                                <div className="space-y-3">
                                    {/* Progress Bar */}
                                    <div className="h-2 bg-secondary-100 rounded-full animate-pulse" />
                                    
                                    {/* Stats */}
                                    <div className="grid grid-cols-3 gap-4">
                                        {[1, 2, 3].map((i) => (
                                            <div key={i} className="flex items-center space-x-2">
                                                <div className="h-4 w-4 bg-secondary-100 rounded animate-pulse" />
                                                <div className="h-4 w-20 bg-secondary-100 rounded animate-pulse" />
                                            </div>
                                        ))}
                                    </div>

                                    {/* Reward Info */}
                                    <div className="bg-secondary-50 rounded-lg p-3">
                                        <div className="flex items-center space-x-2">
                                            <div className="h-5 w-5 bg-secondary-100 rounded animate-pulse" />
                                            <div className="h-4 w-32 bg-secondary-100 rounded animate-pulse" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default StreakCardSkeleton;