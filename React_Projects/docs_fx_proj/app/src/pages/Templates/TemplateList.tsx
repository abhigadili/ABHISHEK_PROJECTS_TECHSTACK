import React, { useEffect, useState, useCallback } from 'react';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useForm } from 'react-hook-form';
import { useIntegrations } from '@/services/integrations/useIntegrations';
import { useAlert } from '@/services/alert/useAlert';
import { DynamicForm, DynamicTable } from '@/components/common';
import IntegrationList from '../integration/IntegrationList';

import './index.css';
import { useIntegrationUtils } from '@/services/IntegrationUtilsService/IntegrationUtilsService';

interface TemplateListProps {
    config: any;
    data: any[];
    handler: any;
    requiredData: any;
}

const TemplateList: React.FC<TemplateListProps> = ({ config, data, handler, requiredData }) => {
    const uiConfig = useUiConfig();
    const { register, watch, setValue, handleSubmit } = useForm();
    const [secondaryData, setSecondaryData] = useState<any[]>([]);
    const [selectedRow, setSelectedRow] = useState<any>({});

    const { getIntegrations, getIntegrationsBKP, deleteIntegration, resumeIntegration, pauseIntegration, runOnceIntegration, publishIntegration } = useIntegrations();
    const { copyIntegration, editIntegration, unpublishIntegration, integrationConfirm } = useIntegrationUtils();

    const { successAlert, errorAlert, infoAlert } = useAlert();

    const populateIntegrations = useCallback(async () => {
        try {
            if (data.length && requiredData.selectedRow && requiredData.selectedRow._id) {
                const query = { template: requiredData.selectedRow._id };
                const params: Record<string, string> = { query: JSON.stringify(query) };

                if (config?.queryOptions?.sort) {
                    try {
                        params.sort = JSON.stringify(config.queryOptions.sort);
                    } catch (error) {
                        console.error("Failed to stringify sort object:", error);
                    }
                }
                const response: any = await getIntegrationsBKP(params);
                setSecondaryData(response);
            } else {
                setSecondaryData([]);
            }
        } catch (err: any) {
            errorAlert((err && err.errorMessage) || 'An error occurred');
        }
    }, [requiredData, data, config]);

    const handlers = {
        edit: (row: any) => handler.edit(row),
        copy: (row: any) => handler.copy(row),
        delete: (row: any) => handler.delete(row),
        export: (row: any) => handler.export(row),
        getSelectedElements: (row: any) => handler.getSelectedElements(row),
        populateIntegrations,
        resetSelection: (data: any[]) => setSelectedRow(data[0] || {}),
        copyIntegration: (row: any) => copyIntegration(row),
        deleteIntegration: (row: any) => deleteIntegration(row),
        editIntegration: (row: any) => editIntegration(row),
        resumeIntegration: (row: any) => resumeIntegration(row),
        pauseIntegration: (row: any) => pauseIntegration(row),
        runOnceIntegration: (row: any) => runOnceIntegration(row),
        publishIntegration: (row: any) => publishIntegration(row),
        unpublishIntegration: (row: any) => unpublishIntegration(row)
    };

    const getClassName = (statusParam: string) => `status-${statusParam.toLowerCase()}`;

    const announceSortChange = (sortState: any) => {
        if (sortState.direction) {
            infoAlert(`Sorted ${sortState.direction}ending`);
        } else {
            infoAlert('Sorting cleared');
        }
    };

    // const confirmationWithData = async (...args: any[]) => {
    //     await integrationConfirm(...args);
    //     await populateIntegrations();
    // };

    useEffect(() => {
        if (data.length) {
            setSelectedRow(data[0]);
        }
    }, [data]);

    useEffect(() => {
        populateIntegrations();
    }, [requiredData]);

    return (
        <div>
            <div className="responsive-table">
                <DynamicTable
                    config={config}
                    data={data}
                    requiredData={requiredData}
                    handlers={handlers}
                // title=''
                />
            </div>
            <div className="flex flex-col">
                {/* <div className="header-title">
                <div className="row">
                    <div className="title header-title-templates">Integrations</div>
                </div>
            </div> */}
                <div className="border border-[#EAECF0] bg-white">
                    <div className="px-6 py-7">
                        <h1 className="text-2xl font-semibold text-gray-900">Integrations</h1>
                    </div>
                </div>
                <IntegrationList
                    config={config.integrations}
                    // parentData={requiredData.selectedRow}
                    data={secondaryData}
                    handler={handlers}
                />
            </div>
        </div>
    );
};

export default TemplateList;