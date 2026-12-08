import React, { useState, useEffect } from 'react';
import { announce } from '@react-aria/live-announcer';
import Card from '@mui/material/Card';

import IntegrationList from '../integration/IntegrationList';
import { DynamicTable } from '@/components/common';
import { sharedConstants } from '@/constants/shared-constants';
import { useConnectionUtils } from '@/services/connection-utils/useConnectionUtils';
import { useAlert } from '@/services/alert/useAlert';
import { useUtils } from '@/services/utils/useUtils';
import { useIntegrations } from '@/services/integrations/useIntegrations';
import { useIntegrationUtils } from '@/services/IntegrationUtilsService/IntegrationUtilsService';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';

interface ConnectionListProps {
  config: any;
  data: any[];
  handler: any;
  requiredData?: any;
}

const ConnectionList: React.FC<ConnectionListProps> = ({
  config,
  data,
  handler,
  requiredData = {}
}) => {
  // Hook calls must be at the top level and in the same order
  const [secondaryData, setSecondaryData] = useState<any[]>([]);
  const [localRequiredData, setLocalRequiredData] = useState(requiredData);
  
  // Service hooks - keep them together and in the same order every time
  const integrationUtils = useIntegrationUtils();
  const utilService = useUtils();
  const integrationsService = useIntegrations();
  const alertService = useSnackbar();
  const connectionUtils = useConnectionUtils();

  // Update local required data when prop changes
  useEffect(() => {
    setLocalRequiredData(requiredData);
  }, [requiredData]);
  
  // Handle data changes
  useEffect(() => {
    const processData = async () => {
      if (data && data.length) {
        // Sort by creation date
        const sortedData = [...data].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        
        // Update selected row if data has items with IDs
        if (sortedData.length && sortedData[0]._id) {
          setLocalRequiredData((prev: any) => ({
            ...prev,
            selectedRow: sortedData[0]
          }));
        }
        
        // Populate integrations
        await populateIntegrations();
      }
    };
    
    processData();
  }, [data]);

  // Function definitions below - keep them consistent
  
  // Announce sort changes for accessibility
  const announceSortChange = (sortState: any) => {
    if (sortState.direction) {
      announce(`Sorted ${sortState.direction}ending`);
    } else {
      announce('Sorting cleared');
    }
  };
  
  // Reset selection based on data
  function resetSelection(newData: any) {
    setLocalRequiredData((prev: any) => ({
      ...prev,
      selectedRow: (newData && newData[0]) || {}
    }));
  }
  
  // Edit handler
  function edit(row: any) {
    connectionUtils.edit(row);
  }
  
  // Delete handler
  function deleteHandler(row: any): void {
    handler.delete(row);
  }
  
  // Test handler
  function test(row: any): void {
    handler.test(row);
  }
  
  // Populate integrations
  async function populateIntegrations() {
    if (!utilService.checkPerms({ FX_Integration: ['read'] })) {
      return;
    }
    
    if (
      data &&
      data.length &&
      localRequiredData &&
      localRequiredData.selectedRow &&
      localRequiredData.selectedRow._id
    ) {
      const query = {
        $or: [
          { 'inputProperties.connection': localRequiredData.selectedRow._id },
          { 'responseProperties.connection': localRequiredData.selectedRow._id }
        ]
      };
      
      try {
        const result: any = await integrationsService.getIntegrations({
          query: JSON.stringify(query),
          populate: JSON.stringify({
            path: 'template',
            select: 'name'
          }),
          sort: JSON.stringify(config?.integrations?.queryOptions?.sort)
        });
        
        setSecondaryData(result);
        return;
      } catch (err: any) {
        alertService.errorAlert(
          (err && err.errorMessage) || sharedConstants.defaultErrorMessage
        );
      }
    }
    
    setSecondaryData([]);
  }
  
  // Confirmation with data
  async function confirmationWithData(...args: any) {
    await integrationUtils.confirmationWithData.apply(null, args);
    await populateIntegrations();
  }
  
  // Integration actions
  async function publishIntegration(row: any) {
    await integrationUtils.publishIntegrationConfirm(row, { 
      confirmation: integrationConfirm
    });
  }
  
  async function deleteIntegration(row: any) {
    integrationUtils.deleteIntegrationConfirm(row, { 
      confirmation: integrationConfirm
    });
  }
  
  async function unpublishIntegration(row: any) {
    await integrationUtils.unpublishIntegrationConfirm(row, { 
      confirmation: integrationConfirm
    });
  }
  
  async function resumeIntegration(row: any) {
    await integrationUtils.resumeIntegrationConfirm(row, { 
      confirmation: integrationConfirm
    });
  }
  
  async function pauseIntegration(row: any) {
    await integrationUtils.pauseIntegrationConfirm(row, { 
      confirmation: integrationConfirm
    });
  }
  
  // Integration confirmation
  async function integrationConfirm(type: string, row: any) {
    await integrationUtils.integrationConfirm(type, row);
    await populateIntegrations();
  }
  
  // Initialize handlers - AFTER all function definitions
  const handlers = {
    edit: edit,
    delete: deleteHandler,
    test: test,
    populateIntegrations: populateIntegrations,
    resetSelection: resetSelection,
    deleteIntegration: deleteIntegration,
    copyIntegration: (row: any) => integrationUtils.copyIntegration(row, populateIntegrations),
    editIntegration: integrationUtils.editIntegration,
    runOnceIntegration: integrationUtils.runOnceIntegration,
    resumeIntegration: resumeIntegration,
    pauseIntegration: pauseIntegration,
    publishIntegration: publishIntegration,
    unpublishIntegration: unpublishIntegration
  };
  
  return (
    <div className="w-full overflow-x-auto">
      {/* Main connection table */}
      {config && (
        <DynamicTable
          config={config}
          data={data}
          requiredData={localRequiredData}
          handlers={handlers}
        />
      )}
      
      {/* Integrations section */}
      {utilService.checkPerms({'FX_Integration': ['read']}) && (
        <div>
          <Card className="mb-4">
            <div className="flex p-4">
              <div className="text-lg font-semibold">Integrations</div>
            </div>
          </Card>
          
          {config && (
            <IntegrationList
              config={config.integrations}
              data={secondaryData}
              handler={handlers}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default ConnectionList;