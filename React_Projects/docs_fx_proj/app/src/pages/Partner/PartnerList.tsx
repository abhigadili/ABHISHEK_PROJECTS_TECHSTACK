import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { usePartners } from '@/services/partners/usePartners';
import { useUtils } from '@/services/utils/useUtils';
import { DynamicTable } from '@/components/common';
import { Plus } from 'lucide-react';

interface Props {
    config: any;
    data: any;
    handler: any;
}

const PartnerList: React.FC<Props> = ({ config, data, handler }) => {
    const uiConfigService = useUiConfig();
    const { getUsers: fetchUsersFromService } = usePartners();
    const { checkPerms } = useUtils();

    const [childConfig, setChildConfig] = useState({});
    const [childData, setChildData] = useState([]);
    const [requiredData, setRequiredData] = useState<any>({});

    const resetSelection = (data: any) => {
        if (data && data.length > 0) {
            setRequiredData({ selectedRow: data[0] });
            getUsers(data[0]);
        } else {
            setRequiredData({ selectedRow: null });
            setChildData([]);
        }
    };

    const getUsers = async (selectedRow?: any) => {
        if (!checkPerms({ User: ['read'] })) return;
        const rowToUse = selectedRow || requiredData.selectedRow;
        if (rowToUse) {
            const query = {
                query: JSON.stringify({
                    partner: rowToUse._id,
                    active: true,
                }),
                populate: JSON.stringify([
                    { path: 'partner', select: 'name' },
                    { path: 'updatedBy', select: 'login' },
                ]),
            };
            const response: any = await fetchUsersFromService(query);
            setChildData(response);
        } else {
            setChildData([]);
        }
    };
    const handleRowSelection = (row: any) => {
        setRequiredData({ selectedRow: row });
        getUsers(row);
    };

    const [handlers] = useState({
        edit: (row: any) => handler.edit(row),
        delete: (row: any) => handler.delete(row),
        editUser: (row: any) => handler.editUser(row),
        deleteUser: (row: any) => handler.deleteUser(row),
        selectRowHandler: (row: any) => handleRowSelection(row),
        getUsers,
        resetSelection
    });

    const navigate = useNavigate();



    useEffect(() => {
        uiConfigService.getListViewConfig('users').then((config) => setChildConfig(config));
    }, []);

    useEffect(() => {
        if (data?.length) {
            if (!requiredData.selectedRow) {
                setRequiredData({ selectedRow: data[0] });
            }
            getUsers();
        }
    }, [data]);

    const createUser = () => {
        navigate('/users/create', { state: { partner: requiredData.selectedRow } });
    };

    return (
        <div className="responsive-table">
            {config && (
                <DynamicTable
                    config={{ ...config, selectRow: true, selectRowHandler: 'selectRowHandler' }}
                    data={data}
                    requiredData={requiredData}
                    handlers={handlers}
                />
            )}
            {checkPerms({ User: ['read'] }) && (
                <div>
                    <div className="header-title flex justify-between items-center mb-4">
                        <h2 className="title">Partner Admins</h2>
                        {checkPerms({ User: ['create'] }) && (
                            <button
                                className="flex items-center bg-[#0b4a87] hover:bg-[#0b4a87] text-white py-2 px-4 rounded"
                                onClick={createUser}
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                <span>Create Partner Admins</span>
                            </button>
                        )}
                    </div>
                    {childConfig && (
                        <DynamicTable
                            config={childConfig}
                            data={childData}
                            handlers={handlers}
                        />
                    )}
                </div>
            )}
        </div>
    );
};

export default PartnerList;
