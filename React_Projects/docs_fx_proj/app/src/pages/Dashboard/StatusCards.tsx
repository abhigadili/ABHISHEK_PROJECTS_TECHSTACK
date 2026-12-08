import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useUtils } from '@/services/utils/useUtils';
import { ArrowRight, TrendingDown, TrendingUp } from 'lucide-react';

interface StatusCardsProps {
  runsCount: {
    failed: {
      prev: number;
      curr: number;
    };
    succeeded: {
      prev: number;
      curr: number;
    };
  };
  integrationsCount: {
    failed: {
      prev: number;
      curr: number;
    };
    succeeded: {
      prev: number;
      curr: number;
    };
  };
  dateRange: any;
  filterDuration: string;
}

interface StatusCardConfig {
  cards: Array<{
    label: string;
    name: string;
    diffField: string;
  }>;
}

const StatusCardsComponent: React.FC<StatusCardsProps> = ({ runsCount, integrationsCount, dateRange, filterDuration }) => {
  const [statusData, setStatusData] = useState<any>({});
  const [config, setConfig] = useState<StatusCardConfig>({ cards: [] });
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const { getStatusCardCfg } = useUiConfig();
  const { resetPageFilters } = useUtils();
  
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        setLoading(true);
        const fetchedConfig = await getStatusCardCfg('dashboard');
        setConfig(fetchedConfig || { cards: [] });
      } catch (error) {
        console.error('Error fetching status card configuration:', error);
        setConfig({ cards: [] });
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);
  
  useEffect(() => {
    if (runsCount && integrationsCount) {
      formatData();
    }
  }, [runsCount, integrationsCount]);
  
  const formatData = () => {
    setStatusData({
      failedRunsCount: runsCount?.failed?.curr || 0,
      failedRunsDiff: (runsCount?.failed?.curr || 0) - (runsCount?.failed?.prev || 0),
      succeededRunsCount: runsCount?.succeeded?.curr || 0,
      succeededRunsDiff: (runsCount?.succeeded?.curr || 0) - (runsCount?.succeeded?.prev || 0),
      failedIntsCount: integrationsCount?.failed?.curr || 0,
      failedIntsDiff: (integrationsCount?.failed?.curr || 0) - (integrationsCount?.failed?.prev || 0),
      succeededIntsCount: integrationsCount?.succeeded?.curr || 0,
      succeededIntsDiff: (integrationsCount?.succeeded?.curr || 0) - (integrationsCount?.succeeded?.prev || 0),
    });
  };
  
  const redirectToRunHistory = (card: any) => {
    const state = {
      statusFilter: card.name.indexOf('failed') > -1 ? 'Failed' : 'Succeeded',
      filterDuration,
      dateRange,
    };
    resetPageFilters('run-history');
    navigate('/run-history', { state });
  };
  
  if (loading) {
    return <div className="p-4 text-center">Loading status cards...</div>;
  }
  
  return (
    <div className="grid grid-cols-4 gap-4 p-6 border-t border-gray-200">
      {config.cards.map((card: any, index: number) => (
        <div key={index} className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-gray-600 text-sm font-medium">{card.label}</h3>
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center">
              <span className="text-4xl font-semibold">{statusData[card.name]}</span>
              <div 
                className={`ml-2 px-2 py-1 rounded-full flex items-center ${
                  statusData[card.diffField] >= 0 
                    ? 'bg-green-50 text-green-600 font-semibold' 
                    : 'bg-red-50 text-red-600 font-semibold'
                }`}
              >
                {statusData[card.diffField] >= 0 ? 
                  <TrendingUp className="h-4 w-4" /> : 
                  <TrendingDown className="h-4 w-4" />
                }
                <span className="ml-1">{Math.abs(statusData[card.diffField] || 0)}</span>
              </div>
            </div>
            <button
              onClick={() => redirectToRunHistory(card)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatusCardsComponent;