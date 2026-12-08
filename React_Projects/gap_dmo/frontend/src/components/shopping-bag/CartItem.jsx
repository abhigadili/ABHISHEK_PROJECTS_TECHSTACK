import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Trash2 } from 'lucide-react';
import { Card } from '../shared/Card';
import { formatCurrency } from '../../utils/formatter';
import { usePointsToDollars } from '../../hooks/usePointsToDollars';
import { toggleReturnItem } from '../../store/slices/cartSlice';

export function CartItem({
  item,
  isReturnMode = false,
  onQuantityChange,
  onRemove
}) {
  const dispatch = useDispatch();
  const { selectedLocation } = useSelector(state => state.location);
  const { maxQuantities } = useSelector(state => state.cart);
  const { pointsToCad } = usePointsToDollars();

  const handleToggleReturn = () => {
    dispatch(toggleReturnItem(item.sku));
  };

  // Get the maximum quantity allowed for this item
  const maxQty = isReturnMode ? (maxQuantities[item.sku] || 0) : 10;

  // Generate quantity options array based on maxQty
  const quantityOptions = Array.from(
    { length: Math.min(maxQty, 10) },
    (_, i) => i + 1
  );

  return (
    <Card className="p-4">
      <div className="flex gap-4">
        <img
          src={item.url}
          alt={isReturnMode ? item.itemSKU : item.name}
          className="w-24 h-24 object-cover"
        />
        <div className="flex-1">
          <div className="flex justify-between">
            <h3 className="font-medium">{item.name}</h3>
            {isReturnMode ? (
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={item.isSelectedForReturn}
                  onChange={handleToggleReturn}
                  className="form-checkbox h-5 w-5"
                />
                <span>Return</span>
              </label>
            ) : (
              <button
                onClick={() => onRemove(item)}
                className="text-gray-400 hover:text-gray-600"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            )}
          </div>
          <p className="text-gray-600 mb-4">
            {selectedLocation?.country === 'Canada' && pointsToCad ? (
              <div>
                CA{formatCurrency(item.cost / (pointsToCad / 100))}
                <span className="ml-2 text-sm text-gray-500">
                  (USD {formatCurrency(item.cost)})
                </span>
              </div>
            ) : (
              formatCurrency(item.itemPrice ?? item.cost)
            )}
          </p>
          <div className="flex items-center gap-4">
            <label className="text-sm">Quantity:</label>
            <select
              value={item.quantity}
              onChange={(e) => onQuantityChange(item, Number(e.target.value))}
              className="form-select bg-white w-20 p-2 border border-gray-300 rounded-md"
            >
              {(isReturnMode ? quantityOptions : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).map(num => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
            {isReturnMode && (
              <span className="text-sm text-gray-500">
                Max: {maxQuantities[item.sku]}
              </span>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}