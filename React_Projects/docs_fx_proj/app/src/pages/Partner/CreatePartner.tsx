import React, { useState, useEffect, act, useRef } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { DynamicForm } from '@/components/common';
import { DeleteButton } from '@/components/common';
import { ConfirmationDialog } from '@/components/common';
import { usePartners } from '@/services/partners/usePartners';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { usePrograms } from '@/services/programs/usePrograms';
import { useUtils } from '@/services/utils/useUtils';
import { Save, SquarePen } from 'lucide-react';
import { useMatDialog } from '@/components/common/MatDialog/MatDialogService';
import { Icon } from '@mui/material';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { useCommonUtils } from '@/services/useCommonUtilService';

const CreatePartner = () => {
  const [formGroup, setFormGroup] = useState<any>({});
  const defaultData = {
    isHostingPartner: false,
    timezone: 'UTC'
  };
  const [data, setData] = useState<any>(defaultData);
  const propertiesUseRef = useRef<any>({ ...defaultData });
  const [config, setConfig] = useState({});
  const [enumData, setEnumData] = useState({});
  const [timeZoneOptions, setTimeZoneOptions] = useState([]);
  const [partnerTypeOptions, setPartnerTypeOptions] = useState([]);
  const [deletePermission, setDeletePermission] = useState(false);
  const [partnerAction, setPartnerAction] = useState('create');

  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const { getPartners, deletePartner, updatePartner } = usePartners();
  const { getFormViewConfig } = useUiConfig();
  const { getEnums, getProgramDetails } = usePrograms();
  const { checkPerms, removeEmptyFields } = useUtils();
  const { errorAlert, successAlert } = useSnackbar();
  const matDialog = useMatDialog();
  const { isEqualObjects } = useCommonUtils();

  // Determine the action type from the URL
  useEffect(() => {
    const path = location.pathname.split('/');
    const action = path[2]; // 'create', 'edit', or 'detail'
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
      const response: any = await getPartners({ query: JSON.stringify({ _id: id }) });
      if (response && response.length > 0) {
        setData(response[0]);
        propertiesUseRef.current = { ...response[0] };
      } else {
        errorAlert('Partner not found');
        navigate('/partners');
      }
    } catch (err: any) {
      errorAlert(err?.errorMessage || 'Error fetching partner details');
      console.error(err);
    }
  };

  const updateFormGroup = (formGroupData: any) => {
    setFormGroup(formGroupData);
    if (formGroupData.controls?.partnerFormControl?.valueChanges) {
      formGroupData.controls.partnerFormControl.valueChanges.subscribe((searchTerm: string) => {
        setEnumData(prev => ({
          ...prev,
          PartnerType: filterOptions(searchTerm, partnerTypeOptions)
        }));
      });
    }
    if (formGroupData.controls?.timeZoneFormControl?.valueChanges) {
      formGroupData.controls.timeZoneFormControl.valueChanges.subscribe((searchTerm: string) => {
        setEnumData(prev => ({
          ...prev,
          timeZone: filterOptions(searchTerm, timeZoneOptions)
        }));
      });
    }
  };

  const openDialog = (props: {}) => {
    matDialog.open({
      component: ConfirmationDialog,
      data: props
    });
  };

  const filterOptions = (searchTerm: string, options: any[]) => {
    return options.filter((option) =>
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
          lang: 'en'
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
        program: response
      }));
    } catch (err: any) {
      errorAlert(err?.errorMessage || 'Error loading configuration');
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
      confirmation: () => handleDeleteConfirmation(row)
    });
  };

  const handleDeleteConfirmation = (row: any) => {
    deletePartner(row).then(() => {
      successAlert('Partner deleted successfully');
      navigate('/partners');
    }).catch((err: any) => {
      errorAlert(err?.errorMessage || 'Cannot delete partner');
      console.error(err);
    })
  };

  const savePartner = () => {
    if (!formGroup.valid) {
      errorAlert('Please fill all required fields correctly');
      return;
    }
    updatePartner(data, partnerAction === 'edit')
      .then(() => {
        successAlert('Partner saved successfully');
        navigate('/partners');
      })
      .catch((err: any) => {
        errorAlert(err?.errorMessage || 'Error saving partner');
        console.error(err);
      });
  };

  const checkForSavedChanges = () => {
    if (propertiesUseRef.current) {
      const currentFormroup = JSON.parse(JSON.stringify(propertiesUseRef.current));
      const modifedFormGroup = removeEmptyFields({ ...data ?? {} });
      const previousFormGroup = removeEmptyFields({ ...currentFormroup ?? {} });
      if (!isEqualObjects(JSON.parse(JSON.stringify(modifedFormGroup)), JSON.parse(JSON.stringify(previousFormGroup)))) {
        const confirmed = canDeactivate();
        if (!confirmed) {
          return; // Stop navigation if user cancels
        }
      }
      else {
        navigateTo();
      }
    }
    else {
      navigateTo();
    }
  };

  const navigateTo = () => {
    window.history.back();
  }

  function canDeactivate() {
    const dialogRef = matDialog.open({
      component: ConfirmationDialog,
      data: {
        schema: 'Unsaved Changes',
        content: `There are unsaved changes. Exit without saving?`,
        confirmButton: 'Proceed',
        cancelButton: 'Cancel',
        confirmation: navigateTo
      },
    });
    return dialogRef.isDialogClose();
  }

  return (
    <div className="create-partner bg-white h-full">
      <div className="headerContainer flex justify-between items-center py-4 px-8 border-b border-gray-200">
        <div className="left-elements flex">
          <div className="left-child mr-4">
            <Link onClick={checkForSavedChanges} to="" className="circle flex justify-center items-center w-10 h-10 border border-gray-200 rounded-full">
              <Icon className="text-gray-500">arrow_back</Icon>
            </Link>
          </div>
          <div className="right-child">
            <div className="bread-crum text-gray-600 font-medium text-sm">Partners</div>
            <div className="template-label text-xl font-semibold">
              {data.name || ''}
            </div>
          </div>
        </div>
        <div className="right-elements">
          {(partnerAction === 'edit' || partnerAction === 'create') && (
            <button
              className={`flex items-center py-2 px-4 rounded ${formGroup.valid
                ? 'bg-[#0b4a87] hover:bg-[#0b4a87] text-white'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              disabled={!formGroup.valid}
              onClick={savePartner}
            >
              <Save className="mr-2 h-5 w-5" />Save
            </button>
          )}
          {partnerAction === 'detail' && (
            <button
              className={`flex items-center py-2 px-4 rounded ${checkPerms({ FX_Partner: ['update'] })
                ? 'bg-[#0b4a87] hover:bg-[#0b4a87] text-white'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              disabled={!checkPerms({ FX_Partner: ['update'] })}
              onClick={() => edit(data)}
            >
              <SquarePen className="mr-2 h-5 w-5" />
              Edit
            </button>
          )}
        </div>
      </div>
      <div className="childContainer p-6">
        <div className="bg-white border border-gray-200 rounded-md shadow-sm">
          <div className="flex items-center px-5 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Partner Details</h3>
            {partnerAction !== 'create' && data.status && (
              <span className="ml-2 px-2.5 py-0.5 text-xs font-medium rounded-full bg-amber-100 text-amber-800">
                {data.status}
              </span>
            )}
          </div>
          <div className="p-5">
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
        </div>
        {(partnerAction === 'detail' || partnerAction === 'edit') && params.id && (
          <div className="mt-4">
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
  );
};

export default CreatePartner;