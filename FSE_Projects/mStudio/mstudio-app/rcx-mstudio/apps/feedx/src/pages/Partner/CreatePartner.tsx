import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { DynamicForm } from '@/components/common';
import { DeleteButton } from '@/components/common';
import { ConfirmationDialog } from '@/components/common';
import { usePartners } from '@/services/partners/usePartners';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { usePrograms } from '@/services/programs/usePrograms';
import { useUtils } from '@/services/utils/useUtils';
import { ArrowLeft, Save, SquarePen } from 'lucide-react';
import { IconButton } from '@mui/material';
import { useMatDialog } from '@/components/common/MatDialog/MatDialogService';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { useCommonUtils } from '@/services/useCommonUtilService';
import { BreadcrumbItem, Breadcrumbs, Button, Typography } from '@lm-org/rds';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import { useNavigationGuard } from '@/contexts/NavigationContext';

const CreatePartner = () => {
  const [formGroup, setFormGroup] = useState<any>({});
  const defaultData = {
    isHostingPartner: false,
    timezone: 'UTC',
  };
  const [data, setData] = useState<any>(defaultData);
  const propertiesUseRef = useRef<any>({ ...defaultData });
  const [config, setConfig] = useState({});
  const [enumData, setEnumData] = useState({});
  const [timeZoneOptions, setTimeZoneOptions] = useState([]);
  const [partnerTypeOptions, setPartnerTypeOptions] = useState([]);
  const [deletePermission, setDeletePermission] = useState(false);
  const [partnerAction, setPartnerAction] = useState('create');

  const navigate = useAppNavigate();
  const location = useLocation();
  const params = useParams();
  const { navigateWithConfirmation, clearNavigationGuard, registerNavigationGuard, unregisterNavigationGuard } = useNavigationGuard();
  const { getPartners, deletePartner, updatePartner } = usePartners();
  const { getFormViewConfig } = useUiConfig();
  const { getEnums, getProgramDetails } = usePrograms();
  const { checkPerms, removeEmptyFields } = useUtils();
  const { errorAlert, successAlert } = useSnackbar();
  const matDialog = useMatDialog();
  const { isEqualObjects } = useCommonUtils();
  const [breadcrumbItems, setBreadcrumbItems] = useState<BreadcrumbItem>({ label: partnerAction === 'edit' ? 'Edit Partner' : 'Create Partner', href:'#' });

  // Determine the action type from the URL
  useEffect(() => {
    const path = location.pathname.match(/\/(create|edit|detail)(?=\/|$)/);
    const action = path ? path[1] : 'create';
    setPartnerAction(action);
    if (params.id && (action === 'edit' || action === 'detail')) {
      getCurrentPartner(params.id);
    }
    const checkDeletePermission = async () => {
      const hasPermission = await checkPerms({ FX_Partner: ['delete'] });
      setDeletePermission(hasPermission);
    };
    checkDeletePermission();
    // Get configuration data
    getConfig();
  }, [location.pathname, params.id]);

  const getCurrentPartner = async (id: any) => {
    if (!id) return;
    try {
      const response: any = await getPartners({
        query: JSON.stringify({ _id: id }),
      });
      if (response && response.length > 0) {
        setData(response[0]);
        propertiesUseRef.current = { ...response[0] };
      } else {
        errorAlert('Partner not found');
        navigate('/partners/list');
      }
    } catch (err: any) {
      errorAlert(
        err?.errorMessage ||
        err?.response.data.message ||
        'Error fetching partner details'
      );
      console.error(err);
    }
  };

  const updateBreadCrumbItems = () =>{
    const name = data?.name || (partnerAction === 'edit' ? 'Edit Partner' : 'Create Partner');
    breadcrumbItems.label = name;
    setBreadcrumbItems(breadcrumbItems);
  }

  const updateFormGroup = (formGroupData: any) => {
    setFormGroup(formGroupData);
    updateBreadCrumbItems();
    if (formGroupData.controls?.partnerFormControl?.valueChanges) {
      formGroupData.controls.partnerFormControl.valueChanges.subscribe(
        (searchTerm: string) => {
          setEnumData(prev => ({
            ...prev,
            PartnerType: filterOptions(searchTerm, partnerTypeOptions),
          }));
        }
      );
    }
    if (formGroupData.controls?.timeZoneFormControl?.valueChanges) {
      formGroupData.controls.timeZoneFormControl.valueChanges.subscribe(
        (searchTerm: string) => {
          setEnumData(prev => ({
            ...prev,
            timeZone: filterOptions(searchTerm, timeZoneOptions),
          }));
        }
      );
    }
  };

  const openDialog = (props: {}) => {
    matDialog.open({
      component: ConfirmationDialog,
      data: props,
    });
  };

  const filterOptions = (searchTerm: string, options: any[]) => {
    return options.filter(option =>
      option.label.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const getConfig = async () => {
    try {
      const configResponse = await getFormViewConfig('partners');
      setConfig(configResponse || {});
      const enumsResponse: any = await getEnums({
        query: JSON.stringify({
          type: { $in: ['PartnerType', 'timeZone', 'PartnerStat'] },
          lang: 'en',
        }),
        select: 'label,type,value',
      });
      const enumDataTemp: any = {};
      enumsResponse.forEach((x: any) => {
        if (!enumDataTemp[x.type]) {
          enumDataTemp[x.type] = [];
        }
        enumDataTemp[x.type].push(x);
      });

      setEnumData(enumDataTemp);
      setTimeZoneOptions(enumDataTemp.timeZone || []);
      setPartnerTypeOptions(enumDataTemp.PartnerType || []);
      const response: any = await getProgramDetails();
      setEnumData(prev => ({
        ...prev,
        program: response,
      }));
    } catch (err: any) {
      errorAlert(
        err?.errorMessage ||
        err?.response.data.message ||
        'Error loading configuration'
      );
      console.error(err);
    }
  };

  const edit = (row: any) => {
    navigate(`/partners/edit/${row._id}`);
  };

  const deletePartnerUI = (row: any) => {
    if (!deletePermission) {
      return;
    }

    openDialog({
      data: row,
      schema: 'Delete Partner',
      content: `Are you sure that you want to delete <strong>${row.name}</strong>?`,
      confirmButton: 'Yes, Delete',
      cancelButton: 'No',
      confirmation: () => handleDeleteConfirmation(row),
    });
  };

  const handleDeleteConfirmation = (row: any) => {
    deletePartner(row)
      .then(() => {
        successAlert('Partner deleted successfully');
        clearNavigationGuard();
        navigateWithConfirmation('/partners/list', false);
      })
      .catch((err: any) => {
        errorAlert(
          err?.errorMessage ||
          err?.response.data.message ||
          'Cannot delete partner'
        );
        console.error(err);
      });
  };

  const savePartner = () => {
    if (!formGroup.valid) {
      errorAlert('Please fill all required fields correctly');
      return;
    }
    updatePartner({ params: data, isEdit: partnerAction === 'edit' })
      .then(() => {
        successAlert('Partner saved successfully');
        clearNavigationGuard();
        navigateWithConfirmation('/partners/list', false);
      })
      .catch((err: any) => {
        errorAlert(
          err?.errorMessage ||
          err?.response.data.message ||
          'Error saving partner'
        );
        console.error(err);
      });
  };

  // Function to check if there are unsaved changes
  const hasUnsavedChanges = () => {
    if (propertiesUseRef.current && data) {
      const currentFormGroup = JSON.parse(JSON.stringify(propertiesUseRef.current));
      const modifiedFormGroup = removeEmptyFields({ ...(data ?? {}) });
      const previousFormGroup = removeEmptyFields({ ...(currentFormGroup ?? {}) });

      return !isEqualObjects(
        JSON.parse(JSON.stringify(modifiedFormGroup)),
        JSON.parse(JSON.stringify(previousFormGroup))
      );
    }
    return false;
  };

  // Register navigation guard
  useEffect(() => {
    registerNavigationGuard('CreatePartner', hasUnsavedChanges);

    return () => {
      unregisterNavigationGuard('CreatePartner');
      clearNavigationGuard();
    };
  }, [registerNavigationGuard, unregisterNavigationGuard, clearNavigationGuard, data]);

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


  return (
    <div className="create-partner h-full">

      <div className="border-b border-gray-200 flex justify-between items-center bg-[--md-sys-color-surface-container-lowest] min-h-[5.3rem]">
        <div className="p-6 flex items-center gap-3">
          <IconButton
            onClick={handleBreadcrumbNavigation}
            size="small"
            aria-label="Go back"
            sx={{ border: '1px solid #d1d5db', padding: '8px' }}
          >
            <ArrowLeft className="w-6 h-6 text-gray-600 stroke-[2.5]" />
          </IconButton>
          <div className="flex flex-col gap-1">
            <span className="text-sm text-gray-800 host-text-font-medium">Partners</span>
            <span className="host-headline-small font-semibold text-gray-800" title={data?.name || ''}>
              {data?.name && data.name.length > 30 ? data.name.substring(0, 30) + '...' : (data?.name || '')}
            </span>
          </div>
        </div>
        <div className="p-6 flex gap-2">
          {(partnerAction === 'edit' || partnerAction === 'create') && (
            <Button
              leftIcon={<Save  className="w-5 h-5" />}
              disabled={!formGroup.valid || !hasUnsavedChanges()}
              onClick={savePartner}
            >
              Save
            </Button>
          )}
          {partnerAction === 'detail' && (
            <Button
              leftIcon={<SquarePen  className="w-5 h-5" />}
              disabled={!checkPerms({ FX_Partner: ['update'] })}
              onClick={() => edit(data)}
            >
              Edit
            </Button>
          )}
        </div>
      </div>

      <div className="childContainer px-6 py-8">
        <div className="bg-[--md-sys-color-surface-container-lowest] border border-gray-200 rounded-[4px]">
          <div className="flex items-center pl-8 pr-5 py-6 border-b border-gray-200">
            <Typography variant="title-medium" as="h4" className="typography-title-text host-text-font-semibold">Partner Details</Typography>
          </div>
          <div className="min-h-[600px]">
            {Object.keys(enumData).length > 0 && (
              <DynamicForm
                config={config}
                data={data}
                title="Partnerdata"
                requiredData={enumData}
                onFormStatusChange={updateFormGroup}
              />
            )}
          </div>
          {(partnerAction === 'detail' || partnerAction === 'edit') &&
            params.id && (
              <div className="mt-4 border border-gray-200 p-5">
                <DeleteButton
                  disabled={!deletePermission}
                  onClick={() => deletePartnerUI(data)}
                >
                  Delete Partner
                </DeleteButton>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default CreatePartner;
