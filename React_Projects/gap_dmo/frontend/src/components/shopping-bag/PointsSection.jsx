import React, { useCallback } from 'react';
import { formatCurrency } from '../../utils/formatter';
import { PointsSlider } from '../shared/PointsSlider';

export function PointsSection({
  pointsToUse,
  onPointsChange,
  onPointsChangeEnd,
  maxPoints,
  pointsValue,
  conversionRate
}) {
  const getStepSize = useCallback(() => {
    if (!conversionRate) return 100;
    // Calculate step size as reciprocal of conversion rate, rounded to nearest whole number
    return Math.max(1, Math.round(1 / (1 / conversionRate)));
  }, [conversionRate]);

  return (
    <div className="mt-6 pt-6 border-t border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <span className="font-medium">Use Points</span>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={pointsToUse > 0}
            onChange={(e) => {
              const newValue = e.target.checked ? maxPoints : 0;
              onPointsChange(newValue);
              setTimeout(() => onPointsChangeEnd(newValue), 0);
            }}
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>

      {pointsToUse > 0 && (
        <div className="space-y-4">
          <PointsSlider
            value={pointsToUse}
            onChange={onPointsChange}
            onChangeEnd={onPointsChangeEnd}
            max={maxPoints}
            step={getStepSize()}
            formatValue={(v) => v.toLocaleString()}
          />
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-green-700 text-sm flex items-center justify-between">
              <span>Using {pointsToUse.toLocaleString()} Points</span>
              <span>Value: {conversionRate ? `CA${formatCurrency(pointsValue / (conversionRate / 100))}` : formatCurrency(pointsValue)}</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}