import React, { useState, useCallback } from 'react';
import * as Slider from '@radix-ui/react-slider';

export function PointsSlider({
  value,
  onChange,
  onChangeEnd,
  max,
  step,
  formatValue = (v) => v,
  className = ''
}) {
  const [localValue, setLocalValue] = useState(value);

  const handleValueChange = useCallback(([newValue]) => {
    setLocalValue(newValue);
    onChange?.(newValue);
  }, [onChange]);

  const handleValueCommit = useCallback(([newValue]) => {
    onChangeEnd?.(newValue);
  }, [onChangeEnd]);

  return (
    <form className={`space-y-4 ${className}`}>
      <Slider.Root
        className="relative flex items-center select-none touch-none w-full h-5"
        value={[localValue]}
        onValueChange={handleValueChange}
        onValueCommit={handleValueCommit}
        max={max}
        step={step}
        aria-label="Points"
      >
        <Slider.Track className="bg-gray-200 relative grow rounded-full h-2">
          <Slider.Range className="absolute bg-primary-600 rounded-full h-full" />
        </Slider.Track>
        <Slider.Thumb
          className="block w-5 h-5 bg-white border-2 border-primary-600 rounded-full hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </Slider.Root>
      <div className="flex justify-between text-sm text-gray-600">
        <span>0 points</span>
        {/* <span>{formatValue(localValue)} points</span> */}
        <span>{formatValue(max)} points</span>
      </div>
    </form>
  );
}