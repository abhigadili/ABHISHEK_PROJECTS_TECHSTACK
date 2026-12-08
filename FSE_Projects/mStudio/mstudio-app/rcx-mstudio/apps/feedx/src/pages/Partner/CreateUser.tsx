import React, { useState, useEffect, useRef } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { DynamicForm } from '@/components/common';
import { ErrorSidePanel } from '@/components/common';
import { sharedConstants } from '@/constants';
import { useUtils } from '@/services/utils/useUtils';
import { usePartners } from '@/services/partners/usePartners';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useAuth } from '@/hooks/useAuth';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { ArrowLeft, Save } from 'lucide-react';
import { IconButton } from '@mui/material';
import { Breadcrumbs, BreadcrumbItem, Button, Typography, AdvancedSelectableDataTable } from '@lm-org/rds';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import { useCommonUtils } from '@/services/useCommonUtilService';
import { useMatDialog } from '@/components/common/MatDialog/MatDialogService';
import { useNavigationGuard } from '@/contexts/NavigationContext';

const CreateUserComponent = () => {
  const { id } = useParams();
  const propertiesUseRef = useRef<any>({});
  const navigate = useAppNavigate();
  const location = useLocation();
  const drawerRef = useRef(null);
  const { navigateWithConfirmation, clearNavigationGuard, registerNavigationGuard, unregisterNavigationGuard } = useNavigationGuard();
  const { errorAlert, successAlert } = useSnackbar();
  const { resetPassword } = useAuth();

  const { parseError, removeEmptyFields } = useUtils();
  const { isEqualObjects } = useCommonUtils();
  const [data, setData] = useState<any>({});
  const [isEdit, setIsEdit] = useState(false);
  const [isView, setIsView] = useState(false);
  const [currentRole, setCurrentRole] = useState(null);
  const [formGroup, setFormGroup] = useState<any>({
    controls: {
      login: { value: '' },
    },
    valid: false,
  });
  const [requiredData, setRequiredData] = useState({});
  const [partner, setPartner] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);
  const [dbToUIFieldMappings, setDbToUIFieldMappings] = useState({});
  const [errors, setErrors] = useState([]);
  const [permissionListViewConfig, setPermissionListViewConfig] =
    useState(null);
  const matDialog = useMatDialog();
  const [permissionConfigData, setPermissionConfigData] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const {
    getUsers,
    createUpdateUser,
    revokeRole,
    addRole,
    getUserRole,
    getRoles,
    getPermissions,
  } = usePartners();
  const { getFormViewConfig, importConfig } = useUiConfig();

  const [isPanelExpanded, setIsPanelExpanded] = useState(true);
  const [breadcrumbItems, setBreadcrumbItems] = useState<BreadcrumbItem>({ label: isEdit ? 'Edit User' : 'Create User' });

  useEffect(() => {
    const initData = async () => {
      const path = location.pathname;
      const isEditMode = path.includes('/edit/');
      const isViewMode = path.includes('/detail/');
      setIsView(isViewMode);
      setIsEdit(isEditMode);

      // For edit/view mode, get user data first
      let userData: any = null;
      if (id) {
        userData = await getCurrentUser();
      }

      const state = location.state || {};
      // For create mode: get partner from navigation state
      // For edit/view mode: get partner from user data or navigation state
      let partnerData = state.partner || {};
      if ((isEditMode || isViewMode) && userData?.partner) {
        // User data might have partner as object or ID
        partnerData = typeof userData.partner === 'object'
          ? userData.partner
          : { id: userData.partner, name: userData.partnerName };
      }

      setData((prevData: any) => ({
        ...prevData,
        partner: partnerData,
      }));
      if (partnerData && Object.keys(partnerData).length > 0) {
        setPartner(JSON.parse(JSON.stringify(partnerData)));
      }

      const configData = await getFormViewConfig('users');
      setConfig(configData);
      setDbToUIFieldMappings(configData.dbToUIFieldMappings);
      const fullConfig = await importConfig();
      setPermissionListViewConfig(fullConfig.users.permissionListView);
      let allRoles: any = [];
      try {
        allRoles = await getRoles();
      } catch (err: any) {
        errorAlert(
          (err?.errorMessage && err?.response?.data?.message) ||
          sharedConstants.defaultErrorMessage
        );
      }
      setRequiredData({ selectRoles: allRoles });
    };

    initData();
  }, [id]);

  const getCurrentUser = async () => {
    if (!id) {
      setData({});
      return null;
    }

    const query = JSON.stringify({
      _id: id,
    });

    const populate = JSON.stringify([
      { path: 'partner', select: 'name' }
    ]);

    try {
      const userData: any = await getUsers({ query, populate });
      const user = userData[0] || {};
      setData(user);
      return user;
    } catch (err: any) {
      errorAlert(
        (err && err?.response?.data?.message) ||
        sharedConstants.defaultErrorMessage
      );
      return null;
    }
  };

  const updateBreadCrumbItems = () => {
    const name = data?.login || (isEdit ? 'Edit User' : 'Create User');
    breadcrumbItems.label = name;
    setBreadcrumbItems(breadcrumbItems);
  }

  const updateFormGroup = (newFormGroup: any) => {
    setFormGroup(newFormGroup);
    updateBreadCrumbItems();
  };

  const saveUser = async () => {
    try {
      const updatedData = {
        ...data,
        partner: data.partner?._id || data.partner?.id,
      };



      const res: any = await createUpdateUser({
        query: {
          body: updatedData,
          populateQuery: { populate: '[{"path": "org", "select": "name"}]' },
        },
        isEdit
      });

      if (res && !isEdit) {
        // const params = {
        //     userID: `${res.org?.name}/${res.login}`,
        //     client: 'fxui',
        // };
        // resetPassword({userID:`${res.org?.name}/${res.login}`,client: 'fxui'});
      }

      if (isEdit && currentRole && currentRole !== data.role) {
        await revokeRole({ user: res.login, role: currentRole });
      }

      if (currentRole !== data.role) {
        await addRole({ user: res.login, body: { role: data.role } });
      }

      successAlert('User saved successfully');
      if (formGroup.value) {
        propertiesUseRef.current = JSON.parse(JSON.stringify(formGroup.value));
      }
      clearNavigationGuard();
      navigateWithConfirmation('/partners/list', false);
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || sharedConstants.defaultErrorMessage;
      if (errorMessage === 'Validation Error') {
        const parsedErrors: any = parseError(
          err.response.data,
          dbToUIFieldMappings
        );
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

  // Navigation handlers
  const handleBreadcrumbNavigation = () => {
    navigateWithConfirmation('/partners/list', hasUnsavedChanges());
  };

  const navigateTo = () => {
    const state = location.state as { source?: string } | undefined;
    const path = state?.source !== 'partners' ? -1 : '/partners/list';

    if (typeof path === 'string') {
      navigateWithConfirmation(path, false); // Force navigation without confirmation
    } else {
      clearNavigationGuard();
      window.history.back();
    }
  };

  // Helper function to extract only comparable form fields
  const extractComparableFields = (formData: any) => {
    if (!formData || typeof formData !== 'object') {
      return {};
    }

    // Only compare these specific fields that users can modify
    const fieldsToCompare = ['login', 'email', 'role'];
    const extracted: any = {};
    
    fieldsToCompare.forEach(field => {
      if (formData.hasOwnProperty(field)) {
        extracted[field] = formData[field];
      }
    });
    
    return extracted;
  };

  // Function to check if there are unsaved changes
  const hasUnsavedChanges = () => {
    // If no reference data exists yet, consider no changes
    if (!propertiesUseRef.current || Object.keys(propertiesUseRef.current).length === 0) {
      return false;
    }

    // Get current form values from formGroup - it has a value property
    const currentFormValues = formGroup.value || {};

    if (currentFormValues && Object.keys(currentFormValues).length > 0) {
      // Extract only the fields we want to compare
      const currentComparable = extractComparableFields(currentFormValues);
      const referenceComparable = extractComparableFields(propertiesUseRef.current);
      
      const currentData = removeEmptyFields({ ...currentComparable });
      const previousData = removeEmptyFields({ ...referenceComparable });

      return !isEqualObjects(
        JSON.parse(JSON.stringify(currentData)),
        JSON.parse(JSON.stringify(previousData))
      );
    }
    return false;
  };

  // Track if reference has been initialized properly
  const isReferenceInitialized = useRef(false);

  // Initialize reference data immediately when data is loaded (before user makes changes)
  useEffect(() => {
    if (config && typeof data === 'object' && !isReferenceInitialized.current) {
      // Extract comparable fields from initial data
      const initialComparableData = {
        login: data.login || '',
        email: data.email || '',
        role: data.role || ''
      };
      propertiesUseRef.current = initialComparableData;
      isReferenceInitialized.current = true;
    }
  }, [config, data]);

  // Update reference when role is loaded asynchronously in edit/view mode
  useEffect(() => {
    if (isReferenceInitialized.current && (isEdit || isView) && data.role && !propertiesUseRef.current.role) {
      propertiesUseRef.current = {
        ...propertiesUseRef.current,
        role: data.role
      };
    }
  }, [data.role, isEdit, isView]);

  // Register navigation guard
  useEffect(() => {
    registerNavigationGuard('CreateUser', hasUnsavedChanges);

    return () => {
      unregisterNavigationGuard('CreateUser');
      clearNavigationGuard();
    };
  }, [registerNavigationGuard, unregisterNavigationGuard, clearNavigationGuard, data]);


  const checkCurrentRole = async () => {
    if ((isEdit || isView) && !currentRole) {
      try {
        const res: any = await getUserRole({ user: data.login });

        setData((prevData: any) => ({
          ...prevData,
          role: res.roles[0],
        }));

        setCurrentRole(res.roles[0]);
      } catch (err: any) {
        errorAlert(
          (err && err?.response?.data?.message) ||
          sharedConstants.defaultErrorMessage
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

      const permData: any = [];
      perms.forEach((perm: any) => {
        Object.keys(perm).forEach(act => {
          const obj = {
            id: `${act}-${permData.length}`,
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
      errorAlert(
        err?.response?.data?.message || sharedConstants.defaultErrorMessage
      );
    }
  };

  const getRolesUI = async () => {
    try {
      return await getRoles();
    } catch (err: any) {
      errorAlert(
        err?.response?.data?.message || sharedConstants.defaultErrorMessage
      );
    }
  };

  const onDrawerClosed = () => {
    setDrawerOpen(false);
  };

  const handlers = {
    onRoleChange,
    checkCurrentRole,
  };

  // Transform data for AdvancedSelectableDataTable
  const transformPermissionData = (data: any[]) => {
    if (!data || !Array.isArray(data)) return [];

    return data.map((item, index) => ({
      id: item.id || `perm-${index}`,
      ...item,
    }));
  };

  // Create columns for AdvancedSelectableDataTable
  const createPermissionColumns = (config: any) => {
    if (!config?.data) return [];

    return config.data.map((column: any) => {
      let columnConfig = {
        name: column.name,
        label: column.label,
        flex: 0,
        minWidth: 100,
        width: 150,
      };

      switch (column.type) {
        case 'text':
          columnConfig = { ...columnConfig, flex: 1, minWidth: 150, width: 200 };
          // Check if this column should be a routerLink
          if (column.routerLink) {
            return {
              ...columnConfig,
              type: 'routerLink',
              linkPath: column.routerLink,
              clickable: true,
            };
          }
          return {
            ...columnConfig,
            type: 'string',
          };
        case 'fieldSelect':
          return {
            ...columnConfig,
            type: 'fieldLabel',
            flex: 0.5,
            minWidth: 100,
            width: 120,
            disableCheckbox: isView || column.disable || true,
            showCheckboxLabel: false,
          };
        case 'actions':
          return {
            ...columnConfig,
            type: 'actions',
            flex: 0,
            width: 120,
            minWidth: 120,
            actions: config.actions?.map((action: any) => ({
              name: action.clickHandler,
              label: action.toolTip,
              iconname: action.iconname,
              clickHandler: (row: any) => {
                if (handlers[action.clickHandler as keyof typeof handlers]) {
                  (handlers[action.clickHandler as keyof typeof handlers] as Function)(row);
                }
              },
              toolTip: action.toolTip,
              disabled: (row: any) => isView,
            })) || [],
          };
        default:
          return {
            ...columnConfig,
            type: 'string',
          };
      }
    });
  };

  // Handle navigation for routerLink columns
  const handleNavigate = (path: string, row?: any) => {
    // Extract row ID from the row object
    const rowId = row?._id || row?.id || '';
    let finalPath = path;

    // If path contains {id} placeholder, replace it
    if (path.includes('{id}')) {
      finalPath = path.replace('{id}', rowId);
    } else if (path.includes('{name}')) {
      // Handle {name} placeholder for cases where we navigate by name
      finalPath = path.replace('{name}', row?.name || row?.login || '');
    } else {
      // If path doesn't have placeholder but is not a full path, construct it
      if (!path.startsWith('/')) {
        finalPath = `/feedx/users/detail/${rowId}`;
      }
    }

    if (!rowId && !path.includes('{name}')) {
      console.error('No row ID found for navigation:', { path, row });
      return;
    }

    navigate(finalPath, {
      state: {
        element: row,
        source: 'users'
      }
    });
  };

  return (
    <div className="h-full">

      <div className="border-b border-gray-200 flex justify-between items-center bg-[--md-sys-color-surface-container-lowest] min-h-[5.3rem]">
        <div className="p-6 flex items-center gap-3">
          <IconButton
            onClick={() => navigateWithConfirmation('/partners/list', hasUnsavedChanges())}
            size="small"
            aria-label="Go back"
            sx={{ border: '1px solid #d1d5db', padding: '8px' }}
          >
            <ArrowLeft className="w-6 h-6 text-gray-600 stroke-[2.5]" />
          </IconButton>
          <div className="flex flex-col gap-1">
            <span className="text-sm text-gray-800 host-text-font-medium" title={partner?.name ? `User for ${partner.name}` : 'User'}>
              {partner?.name ? `User for ${partner.name.length > 20 ? partner.name.substring(0, 20) + '...' : partner.name}` : 'User'}
            </span>
            <span className="host-headline-small text-gray-800" title={data?.login || ''}>
              {data?.login && data.login.length > 30 ? data.login.substring(0, 30) + '...' : (data?.login || '')}
            </span>
          </div>
        </div>
        <div className="p-6 flex gap-2">
          {!isView && (
            <Button
              leftIcon={<Save  className="w-5 h-5" />}
              disabled={!formGroup.valid}
              onClick={saveUser}
            >
              Save
            </Button>
          )}
        </div>
      </div>

      <div className="flex">
        <div className={`flex-1 transition-all duration-300  px-6 py-8 overflow-hidden`} >
          <div className="bg-[--md-sys-color-surface-container-lowest] border border-gray-200 rounded-[4px] max-w-[100%]">
            <div className="flex items-center pl-8 pr-5 py-6 border-b border-gray-200">
              <Typography variant="title-medium" as="h4" className="typography-title-text">User Details</Typography>
            </div>

            <div className="min-h-[600px]">
              <div className="w-full">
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

                <div className="flex items-center pl-8 pr-5 py-6">
                  <Typography variant="title-medium" as="h4" className="typography-title-text host-text-font-semibold">User Permissions</Typography>
                </div>

                {permissionListViewConfig && (
                  <AdvancedSelectableDataTable
                    title="Permissions"
                    description="View user permissions based on role"
                    rows={transformPermissionData(permissionConfigData)}
                    columns={createPermissionColumns(permissionListViewConfig)}
                    checkboxSelection={false}
                    selectedRow={null}
                    getRowClassName={() => ''}
                    showColumnFilters={false}
                    showFilters={false}
                    showPagination={false}
                    rowHeight={64}
                    className="advanced-selectable-datatable"
                    autoHeight={true}
                    iconSize="large"
                    hideRowSelectionCSS={false}
                    onNavigate={handleNavigate}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Fixed Right Sidebar for Errors */}
        {drawerOpen && (
          <div
            className={`top-[16%] right-0 ${drawerOpen ? (isPanelExpanded ? 'w-80' : 'w-20') : ''
              } bg-white border-l border-gray-200 shadow-lg z-40 transition-all duration-300 ease-in-out transform ${drawerOpen
                ? 'translate-x-0 opacity-100'
                : 'translate-x-full opacity-0'
              }`}
          >
            <ErrorSidePanel
              drawer={drawerRef.current}
              errors={errors}
              onClose={onDrawerClosed}
              onPanelStateChange={e => setIsPanelExpanded(e)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateUserComponent;
