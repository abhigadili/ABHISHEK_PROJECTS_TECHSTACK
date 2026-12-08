// frontend/src/components/purchase-history/LineItemsTable.jsx
import React from 'react';
import { formatCurrency } from '../../utils/formatter';

export function LineItemsTable({ items, isReturn, onToggleReturn }) {
  if (!items?.length) return null;

  return (
    <div className="mt-4">
      <table className="w-full">
        <thead>
          <tr className="text-left border-b border-secondary-200">
            <th className="py-2">Item</th>
            <th className="py-2">Quantity</th>
            <th className="py-2">Price</th>
            <th className="py-2">Total</th>
            {isReturn && <th className="py-2">Return</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={index} className="border-b border-secondary-100">
              <td className="py-2">{item.itemSKU}</td>
              <td className="py-2">{item.quantity}</td>
              <td className="py-2">{formatCurrency(item.itemPrice)}</td>
              <td className="py-2">{formatCurrency(item.itemAmount)}</td>
              {isReturn && (
                <td className="py-2">
                  <input
                    type="checkbox"
                    checked={item.isSelectedForReturn ?? true}
                    onChange={() => onToggleReturn(item.itemSKU)}
                    className="form-checkbox h-5 w-5"
                  />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}