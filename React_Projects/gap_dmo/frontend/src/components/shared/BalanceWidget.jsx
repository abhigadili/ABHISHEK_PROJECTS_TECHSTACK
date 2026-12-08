import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, Gift, Wallet } from 'lucide-react';
import { Card } from './Card';
import { segregatePurses } from '../../utils/purseSeggregator';
import { formatNumber, formatCurrency } from '../../utils/formatter';
import { usePolicies } from '../../hooks/usePolicies';

export function BalanceWidget({ purses = [] }) {
  const [segregatedData, setSegregatedData] = useState({
    pointPurses: { 'Combined Points': [], Uncategorized: [] },
    spendPurses: []
  });
  const [isPointsExpanded, setIsPointsExpanded] = useState(false);
  const { pursePolicies, isLoading } = usePolicies();

  useEffect(() => {
    if (!isLoading && pursePolicies.length > 0) {
      const allPurses = pursePolicies.map(purse => ({
        ...purse,
        availBalance: purses.find((p) => p.name === purse.name)?.availBalance
      }));
      const segregatedPurses = segregatePurses(allPurses);
      setSegregatedData(segregatedPurses);
    }
  }, [pursePolicies, purses, isLoading]);

  // Calculate total points safely
  const totalPoints = (segregatedData.pointPurses['Combined Points'] || [])
    .reduce((total, purse) => total + (purse.availBalance || 0), 0);

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-6">Balance</h3>

      {/* Points Section */}
      <div className="space-y-4">
        <div className="border-b border-gray-200 pb-4">
          <button
            onClick={() => setIsPointsExpanded(!isPointsExpanded)}
            className="w-full flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary-50 rounded-lg">
                <Gift className="h-5 w-5 text-primary-600" />
              </div>
              <div className='flex flex-col items-start'>
                <p className="font-medium text-gray-900">Points</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatNumber(totalPoints)}
                </p>
              </div>
            </div>
            {isPointsExpanded ? (
              <ChevronUp className="h-5 w-5 text-gray-400" />
            ) : (
              <ChevronDown className="h-5 w-5 text-gray-400" />
            )}
          </button>

          {/* Expanded Points Details */}
          {isPointsExpanded && (
            <div className="mt-4 space-y-3 pl-12">
              {/* Combined Points */}
              {(segregatedData.pointPurses['Combined Points'] || []).map((purse) => (
                <div
                  key={purse.name}
                  className="flex justify-between items-center text-sm text-gray-600"
                >
                  <span>{purse.name}</span>
                  <span className="font-medium">
                    {formatNumber(purse.availBalance || 0)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Spend Section */}
        <div className="pt-4">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-primary-50 rounded-lg">
              <Wallet className="h-5 w-5 text-primary-600" />
            </div>
            <p className="font-medium text-gray-900">Spend</p>
          </div>

          <div className="space-y-3 pl-12">
            {(segregatedData.spendPurses || []).map((purse) => (
              <div
                key={purse.name}
                className="flex justify-between items-center"
              >
                <span className="text-sm text-gray-600">{purse.name}</span>
                <span className="font-medium">
                  {purse.ext.ptsCurrCode === 'USD' ? formatCurrency(purse.availBalance || 0) :
                    formatNumber(purse.availBalance || 0)}
                </span>
              </div>
            ))}
            {(!segregatedData.spendPurses || segregatedData.spendPurses.length === 0) && (
              <p className="text-sm text-gray-500">No spend purses available</p>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}