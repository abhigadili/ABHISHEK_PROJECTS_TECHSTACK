import React, { useState, useEffect, useRef } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Button,
  Icon,
  Card,
  Tooltip
} from '@mui/material';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useAlert } from '@/services/alert/useAlert';
import { useDrawer } from '@/services/drawer/useDrawer';
import { useUtils } from '@/services/utils/useUtils';
import { usePartners } from '@/services/partners/usePartners';
import { usePrograms } from '@/services/programs/usePrograms';
import { useConnections } from '@/services/connections/useConnections';
import { useConnectionUtils } from '@/services/connection-utils/useConnectionUtils';
import { useMatDialog } from '@/components/common/MatDialog/MatDialogService';
import { ConfirmationDialog } from '@/components/common';
import { sharedConstants } from '@/constants/shared-constants';
import DynamicForm from '@/components/common/DynamicForm/DynamicForm';
import DeleteButton from '@/components/common/DeleteButton/DeleteButton';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { useCommonUtils } from '@/services/useCommonUtilService';

const ConnectionCreateTemplate = () => {
  // State variables
  const [formGroup, setFormGroup] = useState<any>({});
  const [data, setData] = useState<any>({ ...{} });
  const propertiesUseRef = useRef<any>(null);
  const [isEdit, setIsEdit] = useState(false);
  const [isView, setIsView] = useState(false);
  const [partners, setPartners] = useState<any[]>([]);
  const [enumData, setEnumData] = useState<any>({});
  const [testedData, setTestedData] = useState<any>({});
  const [selectedData, setSelectedData] = useState<any[]>([]);
  const [config, setConfig] = useState<any>({});
  const [dbToUIFieldMappings, setDbToUIFieldMappings] = useState<any>({});
  const [isModified, setIsModified] = useState(false);
  const [keyFile, setKeyFile] = useState<File | null>(null);
  const [encryptionKey, setEncryptionKey] = useState<File | null>(null);
  const [deletePermission, setDeletePermission] = useState(false);
  const [errors, setErrors] = useState<any[]>([]);
  const [filteredPartners, setFilteredPartners] = useState<any[]>([]);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const drawerRef = useRef<any>(null);

  // Hooks
  const navigate = useNavigate();
  const location = useLocation();
  const { id: connectionId } = useParams<{ id: string }>();

  const uiConfigService = useUiConfig();
  const alertService = useSnackbar();
  const drawerService = useDrawer();
  const utilsService = useUtils();
  const partnersService = usePartners();
  const programsService = usePrograms();
  const connectionsService = useConnections();
  const connectionUtils = useConnectionUtils();
  const matDialog = useMatDialog();

  const [formValid, setFormValid] = useState(false);
  const [formGroupValid, setFormGroupValid] = useState(false);
  const { isEqualObjects } = useCommonUtils();

  // Handlers
  const handlers = {
    onFileSelected: onFileSelected,
    handleChange: toggle,
    handlePartnerSelect: handlePartnerSelection
  };

  function handlePartnerSelection(option: any) {
    // console.log("Partner selected:", option);
    if (option && option.input) {
      const partnerId = option.input.id;
      const partnerName = option.input.name;

      // Create updated data with all necessary fields
      const updatedData = {
        ...data,
        partner: partnerId,
        // Make sure we have the partner name for display purposes
        partnerName: partnerName
      };

      // Update the data state with all values including partner
      setData(updatedData);

      // Mark the form as modified
      setIsModified(true);

      // Update form validity
      validateForm(updatedData);

      // console.log("Partner updated:", partnerId, partnerName, "Data:", updatedData);
    }
  }

  useEffect(() => {
    if (config && config.data && config.data.Connectiondata) {
      // Only update if we haven't modified the configuration yet
      const isConfigAlreadyModified = config.data.Connectiondata.dataFields.some(
        (dataField: any) => dataField.fields?.some((field: any) => field.field === 'description' && field.class === 'w-2/3 px-2')
      );

      if (!isConfigAlreadyModified) {
        // Create a deep copy of the configuration
        const configCopy = JSON.parse(JSON.stringify(config));

        // Find the description field and set it to full width
        configCopy.data.Connectiondata.dataFields.forEach((dataField: any) => {
          if (dataField.fields) {
            dataField.fields.forEach((field: any) => {
              // Set description field to full width
              if (field.field === 'description') {
                field.class = 'w-2/3 px-2';
              }
              // Ensure all fields have consistent left alignment
              else if (!field.class || !field.class.includes('px-')) {
                field.class = 'w-full md:w-1/3 px-2';
              }
            });
          }
        });

        // Update the config with our modifications
        setConfig(configCopy);
      }
    }
  }, [config?.data?.Connectiondata]); // Only depend on the specific part of config we're checking

  // Initialize component
  useEffect(() => {
    const initialize = async () => {
      try {
        // Determine if we're in edit or view mode based on URL
        const pathSegments = location.pathname.split('/');
        const mode = pathSegments[pathSegments.length - 2];
        setIsEdit(mode === 'edit');
        setIsView(mode === 'detail');

        // Get configuration first
        const connectionsConfig = await uiConfigService.getFormViewConfig('connections');
        setConfig(connectionsConfig);
        setDbToUIFieldMappings(connectionsConfig.dbToUIFieldMappings || {});

        // Get connection data if we're editing or viewing
        if (connectionId) {
          const currentConnection = await getCurrentConnection(connectionId);
          if (currentConnection && Object.keys(currentConnection).length > 0) {
            setData(currentConnection);
            propertiesUseRef.current = { ...currentConnection };
            setTestedData(JSON.parse(JSON.stringify(currentConnection)));
          }
        }

        // Get other data
        await getData();

        // Check delete permission
        const hasDeletePermission = await utilsService.checkPerms({ FX_Connection: ['delete'] });
        setDeletePermission(hasDeletePermission);
      } catch (error) {
        console.error("Error initializing component:", error);
        alertService.errorAlert(sharedConstants.defaultErrorMessage);
      }
    };

    initialize();
  }, [connectionId, location.pathname]); // Only re-run if these dependencies change

  // Subscribe to partner search field changes - modify to prevent infinite loop
  useEffect(() => {
    if (formGroup.values?.partnerFormControl !== undefined) {
      // Only update filtered partners if the search term has changed
      const partnerSearchTerm = formGroup.values.partnerFormControl || '';
      const filtered = filterPartners(partnerSearchTerm);

      // Only update state if the filtered results are different
      if (JSON.stringify(filtered) !== JSON.stringify(filteredPartners)) {
        setFilteredPartners(filtered);
      }
    }
  }, [formGroup.values?.partnerFormControl]); // Only depend on partnerFormControl


  function validateForm(formData: any) {
    // Define required fields based on connection type
    const requiredFields = ['name', 'description', 'partner', 'connectionType'];

    // Add connection type specific required fields
    if (formData.connectionType === 'S3') {
      requiredFields.push('url', 'accessKeyId', 'secretAccessKey', 'region');
    } else if (formData.connectionType === 'SFTP') {
      requiredFields.push('url', 'userName');
      // Either password or keyFile is required
      if (!formData.password && !formData.keyFile) {
        setFormValid(false);
        return false;
      }
    }

    // Check if all required fields are filled
    const isValid = requiredFields.every(field => {
      const value = formData[field];
      // More thorough validation - empty strings and objects without required properties are invalid
      if (value === undefined || value === null) return false;
      if (typeof value === 'string' && value.trim() === '') return false;
      return true;
    });

    // console.log("Manual form validation:", isValid, "for data:", formData);

    // Update form validity state
    setFormValid(isValid);
    return isValid;
  }

  // Update form group reference - modify to prevent unnecessary state updates
  const updateFormGroup = (formGroupData: any) => {
    // console.log("Form group updated:", formGroupData);

    // Store form group reference
    setFormGroup(formGroupData);

    // Update data state from formGroupData values
    if (formGroupData.value) {
      const updatedData = {
        ...data,
        ...formGroupData.values
      };
      setData(updatedData);

      // Run validation with complete set of data
      validateForm(updatedData);
    }
  }

  // File selection handler
  function onFileSelected(event: React.ChangeEvent<HTMLInputElement>, key: string) {
    const file = event.target.files?.[0];
    if (file) {
      if (key === 'keyFile') {
        setKeyFile(file);
      } else if (key === 'encryptionKey') {
        setEncryptionKey(file);
      }

      readFileContent(file, key);
    }
  }

  // Read file content
  function readFileContent(file: File, key: string) {
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const fileContent: string = e.target.result;
      if (formGroup.setFieldValue) {
        formGroup.setFieldValue(key, fileContent);
      }
    };
    reader.readAsText(file);
  }

  // Get current connection data
  async function getCurrentConnection(id: string | undefined) {
    if (!id) {
      return {};
    }

    let connectionData: any = [];
    try {
      let query = JSON.stringify({ _id: id });

      // Try to get S3 connection
      connectionData = await connectionsService.getConnections('s3', { query });

      // If not found, try SFTP
      if (!connectionData.length) {
        connectionData = await connectionsService.getConnections('sftp', { query });
      }
    } catch (err: any) {
      alertService.errorAlert(
        (err && err.errorMessage) || sharedConstants.defaultErrorMessage
      );
    }

    return connectionData[0] || {};
  }

  // Handle form modified state
  function handleIsModifiedChange(modified: boolean) {
    if (isModified !== modified) {
      setIsModified(modified);
    }
  }

  const checkForSavedChanges = () => {
    if (propertiesUseRef.current) {
      const currentFormroup = JSON.parse(JSON.stringify(propertiesUseRef.current));
      const modifedFormGroup = utilsService.removeEmptyFields({ ...data ?? {} });
      const previousFormGroup = utilsService.removeEmptyFields({ ...currentFormroup ?? {} });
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

  // Check if we can leave the page (prompt if there are unsaved changes)
  function canDeactivate(): boolean | Promise<boolean> {

    return new Promise<boolean>((resolve) => {
      matDialog.open({
        component: ConfirmationDialog,
        data: {
          schema: 'Unsaved Changes',
          content: `There are unsaved changes. Exit without saving?`,
          confirmButton: 'Proceed',
          cancelButton: 'Cancel',
          confirmation: navigateTo
        },
        width: '600px'
      });
    });
  }

  // Edit handler
  function edit(row: any) {
    connectionUtils.edit(row);
  }

  // Delete handler
  function deleteConnection(row: any): void {
    if (!deletePermission) {
      return;
    }

    matDialog.open({
      component: ConfirmationDialog,
      data: {
        data: row,
        schema: 'Delete Connection',
        content: `Are you sure that you want to delete <strong>${row.name}</strong>?`,
        confirmButton: 'Yes, Delete',
        cancelButton: 'No',
        confirmation: () => confirmation()
      },
      width: '600px'
    });
  }

  // Delete confirmation handler
  async function confirmation() {
    try {
      await connectionsService.deleteConnections(data);
      alertService.successAlert('Connection deleted successfully');
      setIsModified(false);
      navigate('/connections');
    } catch (err: any) {
      alertService.errorAlert(
        err.errorMessage || 'Cannot delete connection'
      );
    }
  }

  // Navigation handler
  function navigateToList() {
    navigate('/connections');
  }

  // Get related data (partners and enums)
  async function getData() {
    const query = {
      query: JSON.stringify({
        type: {
          $in: [
            'ConnectionType',
            'AuthenticationType',
            'CompressionAlgorithmType',
            'EncryptionAlgorithmType',
            'AWSRegion',
          ],
        },
        lang: 'en',
      }),
      select: 'label,type,value',
    };

    try {
      // Get partners
      const partnersResponse: any = await partnersService.getPartners({});

      // Format partners for dropdown - ensure all fields needed for display
      const formattedPartners = partnersResponse.map((partner: any) => ({
        _id: partner._id,
        id: partner._id,
        value: partner._id,
        name: partner.name,
        label: partner.name,
        // Additional fields that might be needed
        selected: data.partner === partner._id,
        display: partner.name
      }));

      // If we have a selected partner already, mark it
      if (data.partner) {
        const partnerIndex = formattedPartners.findIndex((p: any) => p._id === data.partner);
        if (partnerIndex >= 0) {
          formattedPartners[partnerIndex].selected = true;

          // Also update the display name in data
          setData((prev: any) => ({
            ...prev,
            partnerName: formattedPartners[partnerIndex].name
          }));
        }
      }

      const sortedPartners = formattedPartners.sort((a: any, b: any) =>
        a.name.localeCompare(b.name)
      );

      setPartners(sortedPartners);

      // Get enums
      const enumsResponse: any = await programsService.getEnums(query);

      // Process enums
      const enumsDict: any = {};
      enumsResponse.forEach((item: any) => {
        if (!enumsDict[item.type]) {
          enumsDict[item.type] = [];
        }
        enumsDict[item.type].push(item);
      });

      // Make sure boolean values are properly initialized
      if (data.encryptionEnabled === undefined) {
        setData((prev: any) => ({ ...prev, encryptionEnabled: false }));
        data['encryptionEnabled'] = false;
      }

      if (data.compressionEnabled === undefined) {
        setData((prev: any) => ({ ...prev, compressionEnabled: false }));
        data['compressionEnabled'] = false;
      }
      if (!propertiesUseRef.current) {
        propertiesUseRef.current = { ...data };
      }

      // Set enum data with partners included in all possible formats
      const completeEnumData = {
        ...enumsDict,
        partner: sortedPartners,
        partners: sortedPartners,
        Partners: sortedPartners,
        selectedData: sortedPartners.filter((p: any) => p.selected)
      };

      setEnumData(completeEnumData);

    } catch (err: any) {
      console.error("Error fetching required data:", err);
      alertService.errorAlert(
        (err && err.errorMessage) || sharedConstants.defaultErrorMessage
      );
    }
  }

  // Filter partners based on search term
  function filterPartners(searchTerm: string) {
    return partners.filter((partner) =>
      partner.name.toLowerCase().includes((searchTerm || '').toLowerCase())
    );
  }

  // Compare current data with tested data to see if connection needs to be tested again
  function compareTestedData() {
    let checkArr = [];
    if (data.connectionType === 'S3') {
      checkArr = ['url', 'accessKeyId', 'secretAccessKey', 'region'];
    } else {
      checkArr = ['url', 'userName', 'password'];
    }

    return checkArr.every((key) => data[key] === testedData[key])
      ? data.tested
      : false;
  }

  function toggle(item: any) {
    if (item.field === 'encryptionEnabled') {
      // Update the data directly to ensure it's included in the payload
      setData((prev: any) => {
        const isEnabled = !prev.encryptionEnabled;
        const updatedData = {
          ...prev,
          encryptionEnabled: isEnabled,
          // If disabled, clear related fields
          ...(isEnabled ? {} : {
            encryptionAlgorithm: null,
            encryptPassphrase: null
          })
        };

        // Validate the updated data immediately
        setTimeout(() => validateForm(updatedData), 0);

        return updatedData;
      });

      setIsModified(true);
    }

    if (item.field === 'compressionEnabled') {
      // Update the data directly to ensure it's included in the payload
      setData((prev: any) => {
        const isEnabled = !prev.compressionEnabled;
        const updatedData = {
          ...prev,
          compressionEnabled: isEnabled,
          // If disabled, clear related fields
          ...(isEnabled ? {} : {
            compressionAlgorithm: null
          })
        };

        // Validate the updated data immediately
        setTimeout(() => validateForm(updatedData), 0);

        return updatedData;
      });

      setIsModified(true);
    }
  }

  // Add an effect to revalidate when data changes
  useEffect(() => {
    validateForm(data);
  }, [data]);

  // Save connection
  async function save() {
    // Ensure toggle values are explicitly set (even if false)
    const dataToSave = {
      ...data,
      encryptionEnabled: !!data.encryptionEnabled,
      compressionEnabled: !!data.compressionEnabled,
      tested: compareTestedData(),
      lastTestedAt: new Date()
    };

    if (!validateForm(dataToSave)) {
      alertService.errorAlert("Please fill all required fields before saving");
      return;
    }

    setIsModified(false);
    try {
      let dataCopy: any = JSON.stringify(dataToSave);
      const formData = new FormData();

      if (keyFile) {
        formData.append('keyFile', keyFile, keyFile.name);
      }

      if (encryptionKey) {
        formData.append('encryptionKey', encryptionKey, encryptionKey.name);
      }

      formData.append('data', dataCopy);


      await connectionsService.postConnections(formData, isEdit, dataToSave);

      navigate('/connections');
      alertService.successAlert('Connection successfully saved.');
    } catch (err: any) {
      alertService.errorAlert(err.errorMessage || sharedConstants.defaultErrorMessage);
    }
  }

  // Test connection
  async function test() {
    try {
      const connections = utilsService.prepareConnectionsForTest(
        JSON.parse(JSON.stringify([data]))
      );

      const formData = new FormData();

      if (keyFile) {
        formData.append('keyFile', keyFile, keyFile.name);
      }

      let dataCopy: any = JSON.stringify(data);
      formData.append('data', dataCopy);

      let responseData = await connectionsService.connectionsValidate(formData);

      if (responseData) {
        matDialog.open({
          component: ConfirmationDialog,
          data: {
            type: 'successDialog',
            schema: 'Connection Established',
            message: 'Test Successful',
            disableCancelButton: true,
            confirmButton: 'Ok'
          },
          width: '600px'
        });

        // Update connection status
        setData((prev: any) => ({
          ...prev,
          tested: true
        }));

        setTestedData(JSON.parse(JSON.stringify(data)));
      }
    } catch (err: any) {
      let error: any = '';
      const errorMessage = err.errorMessage || sharedConstants.defaultErrorMessage;

      if (err.errorCode === 1508) {
        const errKeys = Object.keys(err.errors || {});
        error = errKeys.map((key) => {
          return { key: key, value: err.errors[key] };
        });
      }

      matDialog.open({
        component: ConfirmationDialog,
        data: {
          schema: 'Connection Failed',
          disableCancelButton: true,
          confirmButton: 'Ok',
          type: error ? 'errorDialog' : '',
          content: error || errorMessage
        },
        width: '600px'
      });
    }
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-gray-200 h-[52px] px-7 py-4 bg-white">
        <div className="flex items-center">
          <div className="mr-4">
            <Link onClick={checkForSavedChanges} to="" className="flex items-center justify-center w-10 h-10 rounded-full border border-gray-200 hover:bg-gray-50">
              <Icon className="text-gray-500">arrow_back</Icon>
            </Link>
          </div>
          <div>
            <div className="text-sm font-medium text-gray-900">Connections</div>
            <Tooltip title={data.name || ''} placement="bottom">
              <div className="text-xl font-semibold truncate max-w-[300px]">
                {data.name || ''}
              </div>
            </Tooltip>
          </div>
        </div>

        <div className="flex gap-2">
          {!isView && (
            <Button
              variant="contained"
              color="warning"
              disabled={!formValid}
              onClick={test}
              startIcon={<Icon>build</Icon>}
              className="bg-orange-500 hover:bg-orange-600"
            >
              Test
            </Button>
          )}

          {!isView && (
            <Button
              variant="contained"
              color="primary"
              disabled={!formValid}
              onClick={save}
              startIcon={<Icon>save</Icon>}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Save
            </Button>
          )}

          {isView && (
            <Button
              variant="contained"
              color="primary"
              disabled={!utilsService.checkPerms({ FX_Connection: ['update'] })}
              onClick={() => edit(data)}
              startIcon={<Icon>edit</Icon>}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Edit
            </Button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-grow overflow-auto">
        <div className="px-6 py-6">
          {/* Connection Details Section */}
          <div className="mb-6">
            <Card className="shadow-none">
              <div className="border-b border-gray-200 px-5 py-6 flex items-center">
                <div className="text-lg font-semibold text-gray-800">Connection Details</div>
              </div>

              <div className="min-h-[600px]">
                {config && Object.keys(config).length > 0 && (
                  <DynamicForm
                    handlers={handlers}
                    data={data}
                    config={config}
                    requiredData={enumData}
                    title="Connectiondata"
                    onFormStatusChange={updateFormGroup}
                    onIsModifiedChanged={handleIsModifiedChange}
                  />
                )}
              </div>

              {/* Delete Button - Fix visibility */}
              {(isEdit || isView) && deletePermission && (
                <div className="px-6 py-4 border-t border-gray-200">
                  <DeleteButton
                    onClick={() => deleteConnection(data)}
                  >
                    Delete Connection
                  </DeleteButton>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConnectionCreateTemplate;