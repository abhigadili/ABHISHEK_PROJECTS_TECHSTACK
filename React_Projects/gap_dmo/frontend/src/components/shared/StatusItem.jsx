import React from 'react';

export function StatusItem({ icon, label, value, valueClass = "" }) {
    return (
        <div className="flex items-center justify-between bg-secondary-200 rounded-xl p-4 border border-secondary-100">
            <div className="flex items-center space-x-2">
                {icon}
                <span className="text-base font-medium text-secondary-700">
                    {label}
                </span>
            </div>
            <span className={`text-base text-secondary-600 ${valueClass}`}>
                {value}
            </span>
        </div>
    );
}
