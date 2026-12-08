import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { FormGroup, Snackbar, Alert, Drawer, Tooltip, Icon } from '@mui/material';
import {
  ArrowLeft as ArrowLeftIcon,
  CheckCircle as CheckCircleIcon,
  Save as SaveIcon,
  Share as ShareIcon,
  Edit as EditIcon,
  AccessTime as ClockIcon
} from '@mui/icons-material';

// Component imports
import IntegrationPropertiesMenu from './common/IntegrationPropertiesMenu';
import IntegrationProperties from './common/IntegrationProperties';
import AlertsProperties from './common/AlertsProperties';
import IntegrationParameters from './common/IntegrationParameters';
import SchedulingProperties from './common/SchedulingProperties';
import ResponseProperties from './common/ResponseProperties';
import DependenciesProperties from './common/DependenciesProperties';
import ErrorCodeMappingProperties from './common/ErrorCodeMappingProperties';
import InputProperties from './common/InputProperties';
import DeleteButton from '../../components/common/DeleteButton/DeleteButton';
import ConfirmationDialog from '../../components/common/ConfirmationDialog/ConfirmationDialog';
import { Integration } from '../../models/integration';

// Service hooks
import { useAlert } from '@/services/alert/useAlert';
import { useConnections } from '@/services/connections/useConnections';
import { useDrawer } from '@/services/drawer/useDrawer';
import { useDynamicPipe } from '@/services/dynamic-pipe/useDynamicPipe';
import { useIntegrations } from '@/services/integrations/useIntegrations';
import { usePartners } from '@/services/partners/usePartners';
import { usePrograms } from '@/services/programs/usePrograms';
import { useTemplates } from '@/services/templates/useTemplates';
import { useAuth } from '@/services/auth/useAuth';
import { useUtils } from '@/services/utils/useUtils';
import ErrorSidePanel from '@/components/common/ErrorSidePanel/ErrorSidePanel';
import { sharedConstants } from '@/constants';
import { useIntegrationUtils } from '@/services/IntegrationUtilsService/IntegrationUtilsService';
import { defaultIntegration } from '../../models/integration';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { useMatDialog } from '@/components/common/MatDialog/MatDialogService';
import { useCommonUtils } from '@/services/useCommonUtilService';

const CreateIntegration: React.FC = () => {
  // Form and data state
  const [formGroup, setFormGroup] = useState<any>({});
  const [properties, setProperties] = useState<any>(defaultIntegration);
  const [propertiesData, setPropertiesData] = useState<any>({});
  const [data, setData] = useState<any>(null);
  const [headerData, setHeaderData] = useState<any>({
    headerName: 'Integration Properties',
  });
  const [options] = useState(['Option 1', 'Option 2', 'Option 3']);
  const [showProperties, setShowProperties] = useState('integration_properties');

  // Lists and filters
  const [partners, setPartners] = useState<any[]>([]);
  const [connections, setConnections] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [allTemplates, setAllTemplates] = useState<any[]>([]);
  const [integrations, setIntegrations] = useState<any[]>([]);
  const [allEnums, setAllEnums] = useState<any[]>([]);

  // UI state
  const [isEdit, setIsEdit] = useState(false);
  const [isView, setIsView] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [enableButton, setEnableButton] = useState(false);
  const [deletePermission, setDeletePermission] = useState(false);
  const [publishPerm, setPublishPerm] = useState(false);
  const [isModified, setIsModified] = useState(false);
  const [errors, setErrors] = useState<any[]>([]);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogConfig, setDialogConfig] = useState<any>({});
  const propertiesUseRef = useRef<Integration | null>(defaultIntegration);
  const matDialog = useMatDialog();

  // Constants
  const durationInSeconds = 4;
  const propertiesMap: any = {
    integration_properties: 'integrationProperties',
    alerts_properties: 'alerts',
    scheduling_properties: 'scheduling',
    response_properties: 'responseProperties',
    dependencies_properties: 'dependencies',
    input_properties: 'inputProperties',
    error_code_mapping_properties: 'errorCodeMapping',
    integration_parameters: 'parameters',
  };
  const comparisionExclusionFields = ['template', 'partner'];

  // Hooks
  const { id: integrationId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const drawerRef = useRef<any>(null);

  // Services
  const alertService = useSnackbar();
  const drawerService = useDrawer();
  const pipeService = useDynamicPipe();
  const integrationsService = useIntegrations();
  const integrationUtils = useIntegrationUtils();
  const partnersService = usePartners();
  const templatesService = useTemplates();
  const connectionsService = useConnections();
  const programsService = usePrograms();
  const auth = useAuth();
  const utils = useUtils();
  const { isEqualObjects } = useCommonUtils();

  // Handlers object
  const handlers = {
    getAllPartners,
    getEnumsByType,
    getTemplatesByParnter,
    getConnectionsByParnter,
    previewSchedule,
    handleIsModifiedChange,
  };

  // Initialize component
  useEffect(() => {
    const init = async () => {
      try {
        // Check permissions
        const hasDeletePerm = await utils.checkPerms({ FX_Integration: ['delete'] });
        setDeletePermission(hasDeletePerm);

        const hasPublishPerm = await utils.checkPerms({ FX_PublishIntegration: ['create'] });
        setPublishPerm(hasPublishPerm);

        // Set menu callback
        // Determine view/edit mode from URL
        const path = location.pathname;
        setIsEdit(path.includes('/edit'));
        setIsView(path.includes('/detail'));

        // Get current integration data
        await getCurrentIntegration();

        // Initialize properties
        if (propertiesData && Object.keys(propertiesData).length > 1) {
          const propertiesCopy = JSON.parse(JSON.stringify(propertiesData));
          setProperties(propertiesCopy);
          setIsPublished(propertiesCopy.status === 'Published');
          setEnableButton(['Revision', 'Publish Failed'].includes(propertiesCopy.status));
        }

        // Get server info and set control rate
        try {
          const sinfo = await auth.getServerInfo();
          // console.log("Server info:", sinfo);

          if (sinfo && properties) {
            // Ensure we have a scheduling object
            if (!properties.scheduling) {
              properties.scheduling = {};
            }

            // Set control rate from server or default to 5
            const maxControlRate = sinfo['MAX_CONTROL_RATE'] || 5;
            properties.scheduling.controlRate = properties.scheduling.controlRate || maxControlRate;

            setProperties({ ...properties }); // Update with the new value
          }
        } catch (error) {
          console.error("Error getting server info:", error);
          // Provide default if server info fails
          if (properties && !properties.scheduling?.controlRate) {
            const updatedProperties = { ...properties };
            if (!updatedProperties.scheduling) {
              updatedProperties.scheduling = {};
            }
            updatedProperties.scheduling.controlRate = 5;
            setProperties(updatedProperties);
          }
        }


        // Close drawer
        drawerService.setDrawerState(false);
        setDrawerOpen(false);

        // Load data
        await getEnums();
        await getPartners();
        await getTemplates();

        await getIntegrations();
      } catch (error) {
        console.error('Error initializing component:', error);
      }
    };

    init();
  }, []);

  // Update data when show properties changes
  useEffect(() => {
    if (properties && properties[propertiesMap[showProperties]]) {
      setData(properties[propertiesMap[showProperties]]);
      setHeaderData({
        headerName: 'Integration Properties',
        lastUpdateBy: properties[propertiesMap[showProperties]]?.updatedBy,
      });
    }
  }, [showProperties, properties]);
  useEffect(() => {
    if (isEdit && location.state && location.state.properties) {
      setProperties(location.state.properties || {})
    }
  }, [isEdit]);

  // Functions
  function onMenuClick(value: string) {
    setShowProperties(value);
  }

  async function getCurrentIntegration() {
    if (!integrationId) return;

    try {
      const query = JSON.stringify({ _id: integrationId });
      const populate = JSON.stringify({ path: 'updatedBy', select: 'login' });

      const results: any = await integrationsService.getIntegrations({ query, populate });
      const integrationData = results[0] || {};

      if (isEdit) {
        integrationData.status = 'Revision';
      }

      setPropertiesData(integrationData);
      propertiesUseRef.current = { ...integrationData };
    } catch (err: any) {
      alertService.errorAlert(
        (err && err.errorMessage) || sharedConstants.defaultErrorMessage
      );
    }
  }

  function getClassName() {
    const status = properties?.status?.toLowerCase().split(' ').join('') || '';

    return `inline-block px-2 py-1 text-xs font-medium rounded ${status === 'published' ? 'bg-green-100 text-green-800' :
      status === 'revision' ? 'rounded-md border border-orange-500 text-orange-700 text-xs font-medium bg-white' :
        status === 'publishfailed' ? 'bg-red-100 text-red-800' :
          'bg-gray-100 text-gray-800'
      }`;
  }

  function getFormattedDate(dateTime: string | Date) {
    if (!dateTime) return '';
    return pipeService.pipes.dateTimeFormat(dateTime);
  }

  function updateFormGroup(newFormGroup: any) {
    setFormGroup((prev: any) => ({ ...prev, ...newFormGroup }));
  }

  function closeErrorPanel() {
    if (drawerService.getDrawerState()) {
      drawerService.setDrawerState(false);
      setDrawerOpen(false);
    }
  }

  async function save(publish = false) {
    closeErrorPanel();

    // Update status based on publish flag
    const updatedProperties = {
      ...properties,
      status: publish ? 'Published' : 'Revision'
    };
    setProperties(updatedProperties);

    try {
      const integrationProperties: any = await integrationsService.postIntegration(
        updatedProperties,
        isEdit
      );

      // Update with user details
      const userDetails = await auth.getUser();
      integrationProperties.updatedBy = { login: userDetails.login };

      // Show success message
      alertService.successAlert(
        `Integration successfully ${publish ? 'published' : 'saved'}`
      );

      // Update state
      setIsModified(false);
      setPropertiesData(JSON.parse(JSON.stringify(updatedProperties)));

      // Navigate to edit page
      navigate(`/integrations/edit/${integrationProperties._id}`, {
        state: {
          properties: JSON.parse(JSON.stringify(integrationProperties)),
          disableDeactivateGuard: true,
          source: 'integrations',
        }
      });
    } catch (err: any) {
      setErrors((err?.errors ?? err?.response?.data?.errors) || []);

      // Open error drawer
      if (!drawerService.getDrawerState()) {
        drawerService.setDrawerState(true);
        setDrawerOpen(true);
      }
    }
  }

  function openSnackBar(msg: string) {
    setSnackbarMessage(msg);
    setSnackbarOpen(true);
  }

  function handleIsModifiedChange(isModified: boolean) {
    setIsModified(isModified);
  }

  async function validate() {
    closeErrorPanel();

    try {
      await integrationsService.postIntegration(
        properties,
        isEdit,
        true
      );

      alertService.successAlert('Integration validation successful.');
    } catch (err: any) {
      setErrors(err?.errors || []);

      // Open error drawer if there are errors
      if (err?.errors?.length > 0) {
        if (!drawerService.getDrawerState()) {
          drawerService.setDrawerState(true);
          setDrawerOpen(true);
        }
      }
    }
  }

  function listScheduledRuns(options: any) {
    const { effectiveDate, repeatInterval, frequency, size, lastTriggerTS } = options;

    const intervalMilliseconds: any = {
      Years: 1000 * 60 * 60 * 24 * 365,
      Months: 1000 * 60 * 60 * 24 * 30,
      Weeks: 1000 * 60 * 60 * 24 * 7,
      Days: 1000 * 60 * 60 * 24,
      Hours: 1000 * 60 * 60,
      Minutes: 1000 * 60,
    };

    const interval = intervalMilliseconds[frequency] * repeatInterval;
    let nextRun = new Date(effectiveDate);
    const runs = [];
    let counter = 0;

    let lastTrigger = lastTriggerTS ? new Date(lastTriggerTS) : null;

    while (!size || size > counter) {
      if (!lastTrigger || nextRun.getTime() > lastTrigger.getTime()) {
        runs.push(getFormattedDate(nextRun)); // Add the current run time
        counter++;
      }
      nextRun = new Date(nextRun.getTime() + interval); // Calculate the next run time
    }

    return runs;
  }

  function getRuns(integrations: any[], size: number) {
    // Filter integrations with valid scheduling
    const filteredIntegrations = integrations.filter((integration) => {
      const { effectiveDate, repeating } = integration.scheduling || {};

      // Exclude if no effective date
      if (!effectiveDate) {
        return false;
      }

      // Exclude if non-repeating and already triggered
      if (!repeating && integration.lastTriggerTS) {
        return false;
      }

      // Include if effective date is valid
      return new Date(effectiveDate).getTime();
    });

    // Map to run objects
    return filteredIntegrations
      .map((integration) => {
        const { effectiveDate, repeatInterval, frequency, repeating } = integration.scheduling || {};

        const runObj: any = {
          _id: integration._id,
          name: integration.name,
          scheduledRuns: [],
          instanceId: integration.instanceId,
        };

        // Handle non-repeating integrations
        if (!repeating) {
          runObj.scheduledRuns = [effectiveDate];
          return runObj;
        }

        // Calculate scheduled runs for repeating integrations
        const options = {
          effectiveDate,
          repeatInterval,
          frequency,
          size,
          lastTriggerTS: integration.lastTriggerTS,
        };

        const runs = listScheduledRuns(options);
        runObj.scheduledRuns = runs;

        return runObj;
      })
      .filter((integration) => integration.scheduledRuns.length);
  }

  async function previewSchedule() {
    try {
      const runnableIntegrations = getRuns([properties], 10);

      if (
        runnableIntegrations &&
        runnableIntegrations[0] &&
        runnableIntegrations[0].scheduledRuns.length
      ) {
        let scheduledRuns = [...runnableIntegrations[0].scheduledRuns];

        if (scheduledRuns.length > 7) {
          scheduledRuns = [...scheduledRuns.slice(0, 7), '...'];
        }

        matDialog.open({
          component: ConfirmationDialog,
          data: {
            schema: 'Preview Schedule',
            content: 'The below are the possible future schedules for this integration.',
            confirmButton: 'Ok',
            disableCancelButton: true,
            listView: true,
            arrayList: scheduledRuns,
            confirmation: () => {
              setDialogOpen(false);  
            } 
          },
          width: '600px'
        });
      }
    } catch (error) {
      console.error('Error previewing schedule:', error);
    }
  }

  // Update data handlers
  function updateMainDataAlerts(updatedAlerts: any) {
    setProperties((prev: any) => ({
      ...prev,
      alerts: updatedAlerts
    }));
  }

  function updateMainDataDependencies(updatedDependencies: any) {
    setProperties((prev: any) => ({
      ...prev,
      dependencies: updatedDependencies
    }));
  }

  function updateMainDataECM(updatedECMs: any) {
    setProperties((prev: any) => ({
      ...prev,
      errorCodeMapping: updatedECMs
    }));
  }

  function updateMainParameters(updatedParameters: any) {
    setProperties((prev: any) => ({
      ...prev,
      parameters: updatedParameters
    }));
  }

  async function getPartners() {
    try {
      const data: any = await partnersService.getPartners({ select: 'name,isHostingPartner' });
      setPartners(data.sort((a: any, b: any) => a.name.localeCompare(b.name)));
    } catch (err: any) {
      alertService.errorAlert(
        (err && err.errorMessage) || sharedConstants.defaultErrorMessage
      );
    }
  }

  async function getTemplates() {
    try {
      let query: any = {
        query: JSON.stringify({ status: 'Published' }),
        select: 'name,partner,template',
      };

      if ((isEdit || isView) && properties?.template) {
        query.query = JSON.stringify({
          $or: [{ status: 'Published' }, { _id: properties?.template }],
        });
      }

      const templates: any = await templatesService.getTemplates(query);
      setAllTemplates(templates);

      // Update templates filtered by partner
      const filteredTemplates = getTemplatesByParnter();
      setTemplates(filteredTemplates);
    } catch (err: any) {
      alertService.errorAlert(
        (err && err.errorMessage) || sharedConstants.defaultErrorMessage
      );
    }
  }

  async function getConnections(enums: any) {
    try {
      const connectionNames = enums
        .filter((e: any) => e.type === 'ConnectionType')
        .map((e: any) => e.value);

      let allConnections: any[] = [];

      for (const connectionName of connectionNames) {
        try {
          const query = JSON.stringify({ tested: true });
          const connectionData: any = await connectionsService.getConnections(
            connectionName.toLowerCase(),
            {
              query,
              select: 'name,partner,connectionType',
            }
          );

          allConnections = [...allConnections, ...connectionData];
        } catch (err: any) {
          alertService.errorAlert(
            (err && err.errorMessage) || sharedConstants.defaultErrorMessage
          );
        }
      }

      setConnections(allConnections);
    } catch (error) {
      console.error('Error getting connections:', error);
    }
  }

  async function getEnums() {
    const query = {
      query: JSON.stringify({
        type: {
          $in: [
            'PartnerType',
            'AlertType',
            'ConnectionType',
            'DependencyType',
            'RCXProcess',
            'FrequencyType',
            'RCXErrorCode',
            'DataType',
          ],
        },
        lang: 'en',
      }),
      select: 'label,type,value,desc',
    };

    try {
      const enums: any = await programsService.getEnums(query);
      await getConnections(enums);
      setAllEnums(enums);
    } catch (error) {
      console.error('Error getting enums:', error);
    }
  }

  async function getIntegrations() {
    try {
      const query: any = { status: 'Published' };

      if (properties?._id) {
        query._id = { $ne: properties?._id };
      }

      const data: any = await integrationsService.getIntegrations({
        query: JSON.stringify(query),
        select: 'name',
      });

      setIntegrations(data);
    } catch (err: any) {
      alertService.errorAlert(
        (err && err.errorMessage) || sharedConstants.defaultErrorMessage
      );
    }
  }

  // Helper functions for handlers
  function getAllPartners() {
    return partners || [];
  }

  function getEnumsByType(type: string) {
    return allEnums
      .filter((e) => e.type === type)
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  function getTemplatesByParnter() {
    const partner = properties?.partner?._id || properties?.partner;
    return allTemplates.filter((t) => t.partner._id === partner);
  }

  function getConnectionsByParnter() {
    const partner = properties?.partner;
    const hoistedPartners = partners
      .filter((p) => p.isHostingPartner)
      .map((p) => p._id);

    return connections.filter(
      (c) => c.partner === partner || hoistedPartners.includes(c.partner)
    );
  }

  function onDrawerClosed() {
    drawerService.setDrawerState(false);
    setDrawerOpen(false);
  }

  function openDrawerState(err: any) {
    setErrors(err?.errors || []);

    if (!drawerService.getDrawerState()) {
      drawerService.setDrawerState(true);
      setDrawerOpen(true);
    }
  }

  async function publish() {
    closeErrorPanel();

    try {
      await integrationsService.postIntegration(properties, true, true);

      const nextRuns: any = await integrationsService.getNextRuns(properties?._id);
      const schedules = nextRuns?.[0]?.scheduledRuns || [];

      let scheduledRuns: string[] = [];
      schedules.forEach((field: any) => {
        scheduledRuns.push(getFormattedDate(field));
      });

      if (scheduledRuns.length > 7) {
        scheduledRuns = [
          ...scheduledRuns.slice(0, 5),
          '...',
          ...scheduledRuns.slice(-2),
        ];
      }

      if (scheduledRuns && scheduledRuns.length) {
        setDialogConfig({
          schema: 'Publish Integration - Pending Past Triggers',
          content: `Publishing the <strong>${properties?.name}</strong> integration will cause it to trigger for past runs because the effective date of the integration is in the past. <br>Would you like to proceed?`,
          confirmButton: 'Proceed',
          cancelButton: 'Cancel',
          data: properties,
          listView: true,
          arrayList: scheduledRuns,
          onConfirm: async () => {
            try {
              await publishIntegration(properties);
            } catch (err: any) {
              if (err?.errors?.length) {
                openDrawerState(err);
              }
            }
            setDialogOpen(false);
          }
        });
      } else {
        setDialogConfig({
          schema: 'Confirm Action',
          content: 'Are you sure you want to publish integration?',
          confirmButton: 'Yes',
          cancelButton: 'No',
          onConfirm: async () => {
            try {
              await publishIntegration(properties);
            } catch (err: any) {
              if (err?.errors?.length) {
                openDrawerState(err);
              }
            }
            setDialogOpen(false);
          }
        });
      }

      setDialogOpen(true);
    } catch (err: any) {
      if (err?.errors?.length) {
        openDrawerState(err);
      }
    }
  }

  async function publishIntegration(integration: any) {
    try {
      await integrationsService.publishIntegration(integration._id);

      setDialogConfig({
        schema: 'Publish Status',
        content: 'Provisioning backend resources started. Please check integration status to track progress.',
        confirmButton: 'Ok',
        disableCancelButton: true,
        onConfirm: () => {
          navigate('/integrations', {
            state: { disableDeactivateGuard: true }
          });
          setDialogOpen(false);
        }
      });

      setDialogOpen(true);
    } catch (error) {
      console.error('Error publishing integration:', error);
    }
  }

  function navigateTo() {
    const state = location.state as { source?: string } | undefined;

    if (state?.source !== 'integrations') {
      window.history.back();
    } else {
      navigate('/integrations/list');
    }
  }

  function edit() {
    integrationUtils.editIntegration(properties);
  }

  function deleteIntegration() {
    if (!deletePermission) return;

    integrationUtils.deleteIntegrationConfirm(properties, {
      confirmation: integrationConfirm
    });
  }

  async function integrationConfirm(type: string, row: any) {
    try {
      await integrationUtils.integrationConfirm(type, row);
      setIsModified(false);
      // navigate();
    } catch (error) {
      console.error('Error in integration confirm:', error);
    }
  }

  function markAsTouched() {
    if (formGroup && formGroup.markAllAsTouched) {
      formGroup.markAllAsTouched();
    }
  }

  const checkForSavedChanges = () => {
    if (propertiesUseRef.current) {
      const currentFormroup = JSON.parse(JSON.stringify(propertiesUseRef.current));
      const modifedFormGroup = utils.removeEmptyFields({ ...properties ?? {} });
      const previousFormGroup = utils.removeEmptyFields({ ...currentFormroup ?? {} });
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
    <div className="bg-white min-h-screen">
      {/* Header */}
      <div className="border-b border-gray-200 h-[52px] px-7 py-[15px] flex justify-between items-center bg-white">
        <div className="flex items-center">
          <div className="mr-4">
            <Link onClick={checkForSavedChanges} to='' className="flex items-center justify-center w-10 h-10 rounded-full border border-gray-200 hover:bg-gray-50">
              <Icon className="text-gray-500">arrow_back</Icon>
            </Link>
          </div>
          <div>
            <div className="font-medium text-xs leading-[18px] text-gray-900">Integrations</div>
            <Tooltip title={properties?.name || ''}>
              <div className="font-semibold text-xl leading-6 flex items-center truncate max-w-md">
                {properties?.name}
              </div>
            </Tooltip>
          </div>
        </div>

        <div className="flex space-x-2">
          {!isView && (
            <>
              <button
                className="flex items-center px-4 py-2  text-white rounded shadow-sm bg-[#0b4a87] hover:bg-[#093a6b] disabled:opacity-50"
                onClick={validate}
                disabled={!formGroup.valid}
              >
                <CheckCircleIcon className="h-5 w-5 mr-2" />
                Validate
              </button>

              <button
                className="flex items-center px-4 py-2 bg-[#0b4a87] hover:bg-[#093a6b] text-white rounded shadow-sm disabled:opacity-50"
                onClick={() => save(false)}
                disabled={!formGroup.valid}
              >
                <SaveIcon className="h-5 w-5 mr-2" />
                Save
              </button>

              <button
                className="flex items-center px-4 py-2 bg-orange-500 text-white rounded shadow-sm hover:bg-orange-600 disabled:opacity-50"
                onClick={publish}
                disabled={!formGroup.valid || !publishPerm || isModified}
              >
                <ShareIcon className="h-5 w-5 mr-2" />
                Publish
              </button>
            </>
          )}

          {isView && enableButton && (
            <button
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded shadow-sm hover:bg-blue-700 disabled:opacity-50"
              onClick={edit}
              disabled={!utils.checkPerms({ FX_Integration: ['update'] })}
            >
              <EditIcon className="h-5 w-5 mr-2" />
              Edit
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 py-6">
        <div className="border border-gray-200 rounded-t-md bg-white">
          {/* Inner Header */}
          <div className="border-b border-gray-200 p-5 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="text-lg font-semibold">Integration Properties</div>

              <div className={getClassName()}>
                {properties?.status}
              </div>

              {!isView ? (
                <div className="inline-flex items-center px-2 py-1 rounded-md border border-orange-500 text-orange-700 text-xs font-medium bg-white">
                  Edit Mode
                </div>
              ) : (
                <div className="inline-flex items-center px-2 py-1 rounded-md border border-orange-500 text-orange-700 text-xs font-medium bg-white">
                  View Mode
                </div>
              )}
            </div>

            {isEdit && properties?.updatedBy && (
              <div className="text-right">
                <div className="text-base font-medium text-gray-900">Last Updated By</div>
                <div className="flex items-center text-sm text-gray-500 mt-1">
                  <span className="font-semibold mr-1">{properties?.updatedBy.login}</span>
                  <ClockIcon className="h-4 w-4 mx-1" />
                  <span>{getFormattedDate(properties?.updatedAt)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Main Container */}
          <div className="flex">
            {/* Left Menu Panel */}
            <div className="w-64 border-r border-gray-200 bg-white">
              <IntegrationPropertiesMenu
                isView={isView}
                onMenuClick={onMenuClick}
                properties={properties}
                isvalidForm={formGroup.valid}
                validateForm={markAsTouched}
              />
            </div>

            {/* Right Content Panel */}
            <div className={`flex-1 ${drawerOpen ? 'pr-80' : ''}`}>
              <FormGroup>
                {showProperties === 'integration_properties' && (
                  <IntegrationProperties
                    properties={properties}
                    handlers={handlers}
                    templates={templates}
                    partners={partners}
                    formStatus={updateFormGroup}
                    isView={isView}
                    setProperties={(newProperties: any) => {
                      // console.log("Properties updated in parent:", newProperties);
                      setProperties(newProperties);
                      setIsModified(true);

                      // Check if partner changed
                      if (newProperties.partner !== properties.partner) {
                        // console.log("Partner changed, updating templates");
                        const templateData = allTemplates.filter(t => {
                          const templatePartnerId = t.partner?._id || t.partner;
                          const newPartnerId = newProperties.partner?._id || newProperties.partner;
                          return templatePartnerId === newPartnerId;
                        });
                        setTemplates(templateData);
                      }
                    }}

                  />
                )}

                {showProperties === 'alerts_properties' && (
                  <AlertsProperties
                    dataChange={updateMainDataAlerts}
                    data={data}
                    handlers={handlers}
                    isView={isView}
                  />
                )}

                {showProperties === 'integration_parameters' && (
                  <IntegrationParameters
                    dataChange={updateMainParameters}
                    data={data}
                    handlers={handlers}
                    isView={isView}
                  />
                )}

                {showProperties === 'scheduling_properties' && (
                  <SchedulingProperties
                    data={data}
                    handlers={handlers}
                    properties={properties}
                    formStatus={updateFormGroup}
                    setProperties={setProperties}
                  />
                )}

                {showProperties === 'response_properties' && (
                  <ResponseProperties
                    data={data}
                    handlers={handlers}
                    properties={properties}
                    formStatus={updateFormGroup}
                  />
                )}

                {showProperties === 'dependencies_properties' && (
                  <DependenciesProperties
                    dataChange={updateMainDataDependencies}
                    data={data}
                    handlers={handlers}
                    integrations={integrations}
                    isView={isView}
                  />
                )}

                {showProperties === 'error_code_mapping_properties' && (
                  <ErrorCodeMappingProperties
                    dataChange={updateMainDataECM}
                    data={data}
                    handlers={handlers}
                    isView={isView}
                  />
                )}

                {showProperties === 'input_properties' && (
                  <InputProperties
                    data={data}
                    handlers={handlers}
                    properties={properties}
                    formStatus={updateFormGroup}
                  />
                )}
              </FormGroup>
            </div>
          </div>
        </div>

        {/* Delete Button */}
        {(isEdit || isView) && enableButton && (
          <div className="border border-t-0 border-gray-200 p-6 bg-white rounded-b-md">
            <DeleteButton
              onClick={deleteIntegration}
              disabled={isPublished || !deletePermission}
            >
              Delete Integration
            </DeleteButton>
          </div>
        )}
      </div>

      {/* Error Drawer */}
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
    </div>
  );
};

export default CreateIntegration;