import { CreditCard, Wallet } from 'lucide-react';
import { useState } from 'react';
import { formatCurrency } from '../utils/calculations';

interface PointsManagerProps {
  totalAmount: number;
  onPointsChange: (points: number) => void;
  availablePoints?: number;
}

export default function PointsManager({ totalAmount, onPointsChange, availablePoints = 1000 }: PointsManagerProps) {
  const [pointsToApply, setPointsToApply] = useState(0);

  const handlePointsChange = (value: number) => {
    const points = Math.min(Math.max(0, value), availablePoints);
    setPointsToApply(points);
    onPointsChange(points);
  };

  const discountAmount = (pointsToApply / 10);
  const finalAmount = Math.max(0, totalAmount - discountAmount);

  return (
    <div className="bg-blue-50 rounded-lg p-4 mt-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center text-blue-700">
          <Wallet className="h-5 w-5 mr-2" />
          <span className="font-medium">Available Points: {availablePoints}</span>
        </div>
        <div className="flex items-center text-green-700">
          <CreditCard className="h-5 w-5 mr-2" />
          <span className="font-medium">Bill Amount: {formatCurrency(totalAmount)}</span>
        </div>
      </div>
      
      <div className="flex items-center space-x-4">
        <input
          type="range"
          min="0"
          max={availablePoints}
          value={pointsToApply}
          onChange={(e) => handlePointsChange(Number(e.target.value))}
          className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer"
        />
        <input
          type="number"
          value={pointsToApply}
          onChange={(e) => handlePointsChange(Number(e.target.value))}
          className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      
      <div className="mt-3 space-y-1">
        <div className="text-blue-600 text-sm">
          Points Discount: {formatCurrency(discountAmount)}
        </div>
        <div className="text-green-700 font-medium">
          Final Amount: {formatCurrency(finalAmount)}
          <span className="text-gray-500 ml-2 text-sm">
            (1 point = $0.10)
          </span>
        </div>
      </div>
    </div>
  );
}
