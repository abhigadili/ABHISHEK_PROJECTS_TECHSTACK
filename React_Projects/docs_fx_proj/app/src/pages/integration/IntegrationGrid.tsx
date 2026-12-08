import DynamicGrid from '@/components/common/DynamicGrid/DynamicGrid';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import React, { useState, useEffect, useRef } from 'react';

interface IntegrationGridProps {
  data: any[];
  handler: any;
}

const IntegrationGrid: React.FC<IntegrationGridProps> = ({ data, handler }) => {
  // State
  const [config, setConfig] = useState<any>(null);
  
  // Hooks
  const uiConfigService = useUiConfig();
  
  // Refs for potential sort and pagination functionality
  const sortRef = useRef<any>(null);
  const paginatorRef = useRef<any>(null);
  
  // Initialize component
  useEffect(() => {
    const loadConfig = async () => {
      const gridConfig = await uiConfigService.getGridViewConfig('integrations') || {};
      setConfig(gridConfig);
    };
    
    loadConfig();
  }, []);
  
  // Class name helper (unused in this component but included for completeness)
  const getClassName = (statusParam: string) => {
    return `status-${statusParam.toLowerCase()}`;
  };
  
  return (
    <>
      {config && (
        <DynamicGrid
          config={config}
          data={data}
          handler={handler}
        />
      )}
    </>
  );
};

export default IntegrationGrid;