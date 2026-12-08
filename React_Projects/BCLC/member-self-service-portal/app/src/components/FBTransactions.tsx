import React from 'react';
import { ChevronDown, ChevronUp, Coffee } from 'lucide-react';
import { FBTransaction } from '../types';
import { formatCurrency } from '../utils/calculations';
import { formatDate } from '../utils/dateUtils';

interface FBTransactionsProps {
  transactions: FBTransaction[];
}

export default function FBTransactions({ transactions }: FBTransactionsProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);

  if (transactions.length === 0) return null;

  const total = transactions.reduce((sum, t) => sum + t.finalTotal, 0);

  return (
    <div className="mt-4 border-t border-gray-100 pt-4">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between text-sm text-gray-600 hover:text-gray-900"
      >
        <div className="flex items-center">
          <Coffee className="h-4 w-4 mr-2" />
          <span>Food & Beverage Charges</span>
        </div>
        <div className="flex items-center space-x-2">
          <span>{formatCurrency(total)}</span>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="mt-4 space-y-4">
          {transactions.map((transaction) => (
            <div key={transaction.folioId} className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <span className="text-sm text-gray-600">
                  {formatDate(transaction.timestamp)}
                </span>
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency(transaction.finalTotal)}
                </span>
              </div>
              <div className="space-y-2">
                {transaction.items.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {item.quantity}x {item.name}
                    </span>
                    <span className="text-gray-900">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="pt-2 border-t border-gray-200 space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="text-gray-900">{formatCurrency(transaction.total)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax</span>
                    <span className="text-gray-900">{formatCurrency(transaction.tax)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Gratuity</span>
                    <span className="text-gray-900">{formatCurrency(transaction.gratuity)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
