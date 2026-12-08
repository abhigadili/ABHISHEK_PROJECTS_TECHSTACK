import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { DynamicForm } from '@/components/common';
import { ErrorSidePanel } from '@/components/common';
import { sharedConstants } from '@/constants';
import { DynamicTable } from '@/components/common';
import { useUtils } from '@/services/utils/useUtils';
import { usePartners } from '@/services/partners/usePartners';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useAuth } from '@/hooks/useAuth';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { ArrowLeft, Save } from 'lucide-react';
import { Drawer } from '@mui/material'

const CreateUserComponent = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const drawerRef = useRef(null);
    const { errorAlert, successAlert } = useSnackbar();
    const { resetPassword } = useAuth();

    const { parseError } = useUtils();
    const [data, setData] = useState<any>({});
    const [isEdit, setIsEdit] = useState(false);
    const [isView, setIsView] = useState(false);
    const [permissionsForRole, setPermissionsForRole] = useState<any>(null);
    const [currentRole, setCurrentRole] = useState(null);
    const [formGroup, setFormGroup] = useState({
        controls: {
            login: { value: '' }
        },
        valid: false
    });
    const [requiredData, setRequiredData] = useState({});
    const [partner, setPartner] = useState<any>(null);
    const [config, setConfig] = useState<any>(null);
    const [dbToUIFieldMappings, setDbToUIFieldMappings] = useState({});
    const [errors, setErrors] = useState([]);
    const [permissionListViewConfig, setPermissionListViewConfig] = useState(null);
    const [permissionConfigData, setPermissionConfigData] = useState([]);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const { getUsers, createUpdateUser, revokeRole, addRole, getUserRole, getRoles, getPermissions } = usePartners();
    const { getFormViewConfig, importConfig } = useUiConfig();


    useEffect(() => {
        const initData = async () => {
            const path = location.pathname;
            setIsView(path.includes('/detail/'));
            setIsEdit(path.includes('/edit/'));
            await getCurrentUser();
            const state = location.state || {};
            const partnerData = state.element?.partner || state.partner || {};
            setData((prevData: any) => ({
                ...prevData,
                partner: partnerData
            }));
            setPartner(JSON.parse(JSON.stringify(partnerData)));
            const configData = await getFormViewConfig('users');
            setConfig(configData);
            setDbToUIFieldMappings(configData.dbToUIFieldMappings);
            const fullConfig = await importConfig();
            setPermissionListViewConfig(fullConfig.users.permissionListView);


            let allRoles: any = [];
            try {
                allRoles = await getRoles();
            } catch (err: any) {
                errorAlert((err && err.errorMessage) || sharedConstants.defaultErrorMessage);
            }
            setRequiredData({ selectRoles: allRoles });
        };

        initData();
    }, [id]);

    const getCurrentUser = async () => {
        if (!id) {
            setData({});
            return;
        }

        const query = JSON.stringify({
            _id: id,
        });

        try {
            const userData: any = await getUsers({ query });
            setData(userData[0] || {});
        } catch (err: any) {
            errorAlert((err && err.errorMessage) || sharedConstants.defaultErrorMessage);
        }
    };

    const updateFormGroup = (newFormGroup: any) => {
        setFormGroup(newFormGroup);
    };

    const saveUser = async () => {
        try {
            const updatedData = {
                ...data,
                partner: data.partner?._id || data.partner
            };

            const res: any = await createUpdateUser(
                {
                    body: updatedData,
                    populateQuery: { populate: '[{"path": "org", "select": "name"}]' },
                },
                isEdit,
            );

            if (res && !isEdit) {
                // const params = {
                //     userID: `${res.org?.name}/${res.login}`,
                //     client: 'fxui',
                // };
                // resetPassword({userID:`${res.org?.name}/${res.login}`,client: 'fxui'});
            }

            if (isEdit && currentRole && currentRole !== data.role) {
                await revokeRole(res.login, currentRole);
            }

            if (currentRole !== data.role) {
                await addRole(res.login, { role: data.role });
            }

            successAlert('User saved successfully');
            navigate('/partners');
        } catch (err: any) {
            const errorMessage = err.response.data.message || sharedConstants.defaultErrorMessage;
            if (errorMessage === 'Validation Error') {
                const parsedErrors: any = parseError(err.response.data, dbToUIFieldMappings);
                setErrors(parsedErrors);
                setDrawerOpen(true);
                return;
            }
            errorAlert(errorMessage);
        }
    };

    const getPartnerName = () => {
        return partner?.name;
    };

    const checkCurrentRole = async () => {
        if ((isEdit || isView) && !currentRole) {
            try {
                const res: any = await getUserRole({ user: data.login });

                setData((prevData: any) => ({
                    ...prevData,
                    role: res.roles[0]
                }));

                setCurrentRole(res.roles[0]);
            } catch (err: any) {
                errorAlert(
                    (err && err.errorMessage) || sharedConstants.defaultErrorMessage
                );
            }
        }
        if (data.role) {
            await onRoleChange();
        }
    };

    const onRoleChange = async () => {
        try {
            if (!data.role) {
                return;
            }

            const perms: any = await getPermissions({ role: data.role });
            setPermissionsForRole(perms);

            const permData: any = [];
            perms.forEach((perm: any) => {
                Object.keys(perm).forEach((act) => {
                    const obj = {
                        resource: act,
                        create: perm[act].create,
                        read: perm[act].read,
                        update: perm[act].update,
                        delete: perm[act].delete,
                    };
                    permData.push(obj);
                });
            });
            setPermissionConfigData(permData);
        } catch (err: any) {
            errorAlert(err.errorMessage || sharedConstants.defaultErrorMessage);
        }
    };

    const getRolesUI = async () => {
        try {
            return await getRoles();
        } catch (err: any) {
            errorAlert(err.errorMessage || sharedConstants.defaultErrorMessage);
        }
    };

    const onDrawerClosed = () => {
        setDrawerOpen(false);
    };

    const handlers = {
        onRoleChange,
        checkCurrentRole
    };

    return (
        <div className="bg-white h-full">
            <div className="headerContainer flex justify-between items-center py-4 px-8 border-b border-gray-200">
                <div className="flex">
                    <div className="left-child mr-4">
                        <Link to="/partners" className="circle flex justify-center items-center w-10 h-10 border border-gray-200 rounded-full">
                            <ArrowLeft size={24} className='color-gray' />
                        </Link>
                    </div>
                    <div className="right-child">
                        <div className="bread-crum text-gray-600 font-medium text-sm">User for</div>
                        <div className="template-label text-xl font-semibold">
                            {getPartnerName() || ''}
                        </div>
                        <div className="flex items-center text-xl font-semibold">
                            {formGroup.controls?.login?.value}
                        </div>
                    </div>
                </div>
                <div className="right-elements">
                    {!isView && (
                        <button
                            className={`flex items-center px-4 py-2 rounded-md ${formGroup.valid
                                ? 'bg-[#0b4a87] hover:bg-[#0b4a87] text-white'
                                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                }`}
                            disabled={!formGroup.valid}
                            onClick={saveUser}
                        >
                            <Save className='h-4 w-4 mr-2' />
                            Save
                        </button>
                    )}
                </div>
            </div>

            <div className="relative">
                <div className="px-6 pt-6 pb-0">
                    <div className="border border-b-0 border-gray-200 rounded-t-md px-5 py-6 flex justify-between items-center bg-white">
                        <div className="flex items-center">
                            <div className="flex gap-4">
                                <div className="text-lg font-semibold">User Details</div>
                            </div>
                        </div>
                    </div>

                    <div className="border border-gray-200 rounded-b-md bg-white min-h-[600px]">
                        <div className="w-full py-2.5">
                            {config && (
                                <DynamicForm
                                    data={data}
                                    config={config}
                                    handlers={handlers}
                                    requiredData={requiredData}
                                    title="userdata"
                                    onFormStatusChange={updateFormGroup}
                                />
                            )}

                            <div className="border-b border-gray-200 px-7 py-[15px] flex justify-between items-center">
                                <div>
                                    <div className="text-lg font-semibold">User Permissions</div>
                                </div>
                            </div>

                            {permissionListViewConfig && (
                                <DynamicTable
                                    config={permissionListViewConfig}
                                    data={permissionConfigData}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {drawerOpen && (
                <Drawer
                    anchor="right"
                    open={drawerOpen}
                    onClose={onDrawerClosed}
                    className="w-90"
                >
                    <div className="w-90">
                        <ErrorSidePanel
                            drawer={drawerRef.current}
                            errors={errors}
                            onClose={onDrawerClosed}
                        />
                    </div>
                </Drawer>
            )}
        </div>
    );
};

export default CreateUserComponent;