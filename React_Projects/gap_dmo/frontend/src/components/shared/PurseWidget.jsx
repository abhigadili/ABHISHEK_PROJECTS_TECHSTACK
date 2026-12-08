import React, { useState, useEffect } from 'react';
import { Wallet, Gift, ChevronDown, ChevronUp } from 'lucide-react';
import { fetchPursePolicies } from '../../services/purseService';
import { segregatePurses } from '../../utils/purseSeggregator';
import { formatNumber, formatCurrency } from '../../utils/formatter';
import { Card } from './Card';

export function PurseWidget({ memberPurses = [] }) {
  const [segregatedData, setSegregatedData] = useState({
    pointPurses: { 'Combined Points': [], Uncategorized: [] },
    spendPurses: []
  });
  const [expandedSections, setExpandedSections] = useState({
    spend: true,
    points: true,
    combined: true
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  useEffect(() => {
    const getPurses = async () => {
      try {
        const pursePolicies = await fetchPursePolicies();
        const segregatedData = segregatePurses(pursePolicies);
        setSegregatedData(segregatedData);
      } catch (error) {
        console.error('Error fetching purse policies:', error);
      }
    };

    getPurses();
  }, []);

  const renderPurseItem = (purse) => (
    <div
      key={purse.name}
      className="flex items-center justify-between p-4 hover:bg-secondary-50 transition-colors rounded-lg"
    >
      <div className="flex items-center space-x-3">
        <div className="p-2 bg-primary-50 rounded-lg">
          {purse.ext?.type === 'Points' ? (
            <Gift className="h-5 w-5 text-primary-600" />
          ) : (
            <Wallet className="h-5 w-5 text-primary-600" />
          )}
        </div>
        <div>
          <p className="font-medium text-secondary-900">{purse.name}</p>
          {purse.desc && (
            <p className="text-sm text-secondary-500">{purse.desc}</p>
          )}
        </div>
      </div>
      <div className="text-right">
        <p className="text-lg font-semibold text-secondary-900">
          {purse.ext?.type === 'Points'
            ? formatNumber(purse.availBalance || 0)
            : formatCurrency(purse.availBalance || 0)}
        </p>
      </div>
    </div>
  );

  const renderSection = (title, purses, section, icon) => (
    <div className="space-y-2">
      <button
        onClick={() => toggleSection(section)}
        className="w-full flex items-center justify-between p-4 hover:bg-secondary-50 transition-colors rounded-lg"
      >
        <div className="flex items-center space-x-2">
          {icon}
          <h3 className="font-semibold text-secondary-900">{title}</h3>
        </div>
        {expandedSections[section] ? (
          <ChevronUp className="h-5 w-5 text-secondary-400" />
        ) : (
          <ChevronDown className="h-5 w-5 text-secondary-400" />
        )}
      </button>
      {expandedSections[section] && (
        <div className="space-y-1 pl-4">
          {purses.map(renderPurseItem)}
        </div>
      )}
    </div>
  );

  return (
    <Card>
      <div className="space-y-6">
        {/* Spend Purses */}
        {segregatedData.spendPurses.length > 0 && (
          renderSection(
            'Spend Purses',
            segregatedData.spendPurses,
            'spend',
            <Wallet className="h-5 w-5 text-primary-600" />
          )
        )}

        {/* Point Purses */}
        {segregatedData.pointPurses['Uncategorized'].length > 0 && (
          renderSection(
            'Point Purses',
            segregatedData.pointPurses['Uncategorized'],
            'points',
            <Gift className="h-5 w-5 text-primary-600" />
          )
        )}

        {/* Combined Points */}
        {segregatedData.pointPurses['Combined Points'].length > 0 && (
          renderSection(
            'Combined Points',
            segregatedData.pointPurses['Combined Points'],
            'combined',
            <Gift className="h-5 w-5 text-primary-600" />
          )
        )}
      </div>
    </Card>
  );
}