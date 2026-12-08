import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  FormGroup,
  Snackbar,
  Alert,
  Drawer,
  Tooltip,
  Icon,
  IconButton,
} from '@mui/material';
import {
  MdArrowBack as ArrowLeftIcon,
  MdCheckCircle as CheckCircleIcon,
  MdSave as SaveIcon,
  MdShare as ShareIcon,
  MdEdit as EditIcon,
  MdAccessTime as ClockIcon,
} from 'react-icons/md';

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
import { Dependencies, Integration } from '../../models/integration';

// Service hooks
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
import { BreadcrumbItem, Breadcrumbs, Button, Typography } from '@lm-org/rds';
import { ArrowLeft, CircleCheckBig, Upload } from 'lucide-react';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import { useNavigationGuard } from '@/contexts/NavigationContext';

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
  const [showProperties, setShowProperties] = useState(
    'integration_properties'
  );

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
  const [isPublishedOrPaused, setIsPublishedOrPaused] = useState(false);
  const [sInfo, setSInfo] = useState<any>({});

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
  const [isPanelExpanded, setIsPanelExpanded] = useState(true);

  // Hooks
  const { id: integrationId } = useParams();
  const navigate = useAppNavigate();
  const location = useLocation();
  const drawerRef = useRef<any>(null);
  const { navigateWithConfirmation, clearNavigationGuard, registerNavigationGuard, unregisterNavigationGuard } = useNavigationGuard();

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
  const [breadcrumbItems, setBreadcrumbItems] = useState<BreadcrumbItem>({ label: isEdit ? 'Edit Integration' : 'Create Integration' });

  // Handlers object
  const handlers = {
    getAllPartners,
    getEnumsByType,
    getTemplatesByParnter,
    getConnectionsByParnter,
    previewSchedule,
    handleIsModifiedChange,
    updateParameters,
    updatePropertiesRef,
  };

  // Initialize component
  useEffect(() => {
    const init = async () => {
      try {
        // Check permissions
        const hasDeletePerm = await utils.checkPerms({
          FX_Integration: ['delete'],
        });
        setDeletePermission(hasDeletePerm);

        const hasPublishPerm = await utils.checkPerms({
          FX_PublishIntegration: ['create'],
        });
        setPublishPerm(hasPublishPerm);

        // Set menu callback
        // Determine view/edit mode from URL
        const path = location.pathname;

        // Get current integration data
        await getCurrentIntegration();

        // Get server info and set control rate
        try {
          const sinfo = await auth.getServerInfo();

          if (sinfo && properties) {
            setSInfo(sinfo);
            // Ensure we have a scheduling object
            if (!properties.scheduling) {
              properties.scheduling = {};
            }

            // Set control rate from server or default to 5
            const maxControlRate = sinfo['MAX_CONTROL_RATE'] || 5;
            properties.scheduling.controlRate =
              properties.scheduling.controlRate || maxControlRate;

            setProperties({ ...properties }); // Update with the new value
          }
        } catch (error) {
          console.error('Error getting server info:', error);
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
        setIsEdit(path.includes('/edit'));
        setIsView(path.includes('/detail'));
      } catch (error) {
        console.error('Error initializing component:', error);
      }
    };

    init();
  }, []);

  // Update data when show properties changes
  useEffect(() => {
    if (properties && properties[propertiesMap[showProperties]]) {
      setData({
        [propertiesMap[showProperties]]:
          properties[propertiesMap[showProperties]],
      });
      setHeaderData({
        headerName: 'Integration Properties',
        lastUpdateBy: properties[propertiesMap[showProperties]]?.updatedBy,
      });
    }
  }, [showProperties, properties[propertiesMap[showProperties]]]);
  
  // Initialize properties from location state or propertiesData
  useEffect(() => {
    if ((isEdit || isView) && location.state && location.state.properties) {
      const stateProperties = location.state.properties || {};
      setProperties(stateProperties);
      // Set the ref immediately after setting properties from location state
      if (Object.keys(stateProperties).length > 0) {
        propertiesUseRef.current = JSON.parse(JSON.stringify(stateProperties));
      }
    } else if (propertiesData && Object.keys(propertiesData).length > 0 && 
               (!propertiesUseRef.current || Object.keys(propertiesUseRef.current).length === 0)) {
      // If no location state but we have propertiesData, use that
      const propertiesCopy = JSON.parse(JSON.stringify(propertiesData));
      setProperties(propertiesCopy);
      propertiesUseRef.current = JSON.parse(JSON.stringify(propertiesData));
    }
  }, [isEdit, isView, propertiesData, location.pathname, location.state]);

  // Register navigation guard
  useEffect(() => {
    registerNavigationGuard('CreateIntegration', hasUnsavedChanges);

    return () => {
      unregisterNavigationGuard('CreateIntegration');
      clearNavigationGuard();
    };
  }, [registerNavigationGuard, unregisterNavigationGuard, clearNavigationGuard, properties]);

  // Update isModified state
  useEffect(() => {
    const hasChanges = hasUnsavedChanges();
    setIsModified(hasChanges);
  }, [properties]);

  // Functions
  function onMenuClick(value: string) {
    setShowProperties(value);
  }

  async function getCurrentIntegration() {
    if (!integrationId) return;

    try {
      const query = JSON.stringify({ _id: integrationId });
      const populate = JSON.stringify({ path: 'updatedBy', select: 'login' });

      const results: any = await integrationsService.getIntegrations({
        query,
        populate,
      });
      const integrationData = results[0] || {};
      setIsPublished(integrationData.status === 'Published');
      setEnableButton(
        ['Revision', 'Publish Failed'].includes(integrationData.status)
      );
      setIsPublishedOrPaused(
        ['Published', 'Paused'].includes(integrationData.status)
      );
      if (isEdit) {
        integrationData.status = 'Revision';
      }

      setPropertiesData(integrationData);
      // Don't set propertiesUseRef here - it will be set after properties state is initialized
    } catch (err: any) {
      alertService.errorAlert(
        err.errorMessage ||
        err?.response?.data?.message ||
        sharedConstants.defaultErrorMessage
      );
    }
  }

  function getClassName() {
    const status = properties?.status?.toLowerCase().split(' ').join('') || '';

    const statusStyles: { [key: string]: string } = {
      published: 'rounded-md border text-xs font-medium bg-[--md-sys-color-surface]',
      succeeded: 'rounded-md border text-xs font-medium bg-[--md-sys-color-surface]',
      revision: 'rounded-md border text-xs font-medium bg-[--md-sys-color-surface-container-lowest]',
      publishpending: 'rounded-md border text-xs font-medium bg-[--md-sys-color-surface-container-lowest]',
      publishfailed: 'rounded-md border text-xs font-medium bg-[--md-sys-color-surface-container-lowest]',
      failed: 'rounded-md border text-xs font-medium bg-[--md-sys-color-surface-container-lowest]',
      paused: 'rounded-md border text-xs font-medium bg-[--md-sys-color-surface-container-lowest]',
      processing: 'rounded-md border text-xs font-medium bg-[--md-sys-color-surface-container-lowest]',
    };

    const statusColors: { [key: string]: string } = {
      published: 'border-[#12b76a] text-[#054F31]',
      succeeded: 'border-[#12B76A] text-[#054f31]',
      revision: 'border-[#f79009] text-[#7a2e0e]',
      publishpending: 'border-[#f79009] text-[#7a2e0e]',
      publishfailed: 'border-[#f79009] text-[#7a2e0e]',
      failed: 'border-[#f79009] text-[#7a2e0e]',
      paused: 'border-[#1278DF] text-[#062646]',
      processing: 'border-[#1278DF] text-[#062646]',
    };

    const baseClass = statusStyles[status] || 'rounded-md border text-xs font-medium';
    const colorClass = statusColors[status] || '';

    return `inline-block px-1 py-2 ${baseClass} ${colorClass}`;
  }

  function getFormattedDate(dateTime: string | Date) {
    if (!dateTime) return '';
    return pipeService.pipes.dateTimeFormat(dateTime);
  }

  const updateBreadCrumbItems = () =>{
    const name = properties?.name || (isEdit ? 'Edit Integration' : 'Create Integration');
    breadcrumbItems.label = name;
    setBreadcrumbItems(breadcrumbItems);
  }

  function updateFormGroup(newFormGroup: any) {
    setFormGroup((prev: any) => ({ ...prev, ...newFormGroup }));
    updateBreadCrumbItems();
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
      status: publish ? 'Published' : 'Revision',
    };
    if (isEdit) {
      updatedProperties['_id'] = propertiesData?._id;
    }
    setProperties(updatedProperties);
    

    try {
      const integrationProperties: any =
        await integrationsService.postIntegration({ params: updatedProperties, isEdit, appendQuery: false });

      // Update with user details
      const userDetails = await auth.getUser();
      integrationProperties['updatedBy'] = { login: userDetails.login };

      // Show success message
      alertService.successAlert(
        `Integration successfully ${publish ? 'published' : 'saved'}`
      );

      // Update state with the response that includes _id and updatedBy
      const savedProperties = JSON.parse(JSON.stringify(integrationProperties));
      
      // Update the properties ref BEFORE setting properties to prevent comparison issues
      propertiesUseRef.current = JSON.parse(JSON.stringify(savedProperties));
      
      // Update properties state with saved data (including updatedBy)
      setIsModified(false);
      setPropertiesData(savedProperties);
      
      // Update status-related states based on saved integration
      setIsPublished(savedProperties.status === 'Published');
      setEnableButton(
        ['Revision', 'Publish Failed'].includes(savedProperties.status)
      );
      setIsPublishedOrPaused(
        ['Published', 'Paused'].includes(savedProperties.status)
      );
      
      setIsEdit(true);
      // Navigate to edit page
      clearNavigationGuard(); // Clear guard after successful save
      navigateWithConfirmation(`/integrations/edit/${integrationProperties._id}`, false, {}, {
        state: {
          properties: JSON.parse(JSON.stringify(integrationProperties)),
          disableDeactivateGuard: true,
          source: 'integrations',
        },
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

  // Function to check if there are unsaved changes
  const hasUnsavedChanges = () => {
    if (!propertiesUseRef.current || !properties) {
      return false;
    }

    // Fields to exclude from comparison (system-generated or metadata fields)
    const excludeFields = [
      '_id',
      '__v',
      'id',
      'createdAt',
      'updatedAt',
      'updatedBy',
      'createdBy',
      'lastTriggerTS',
      'lastUpdatedAt',
      'lastUpdatedBy',
      'instanceId',
      'publishedAt',
      'publishedBy',
      'org',
      'publishError',
      'publishStatus',
      'status', // Status changes automatically to "Revision" in edit mode
      'executionStatus', // Runtime field, not in model
      // Computed/display properties
      'partner.name',
      'template.name',
      'template.rcxProcess',
      'template.status',
      'template.partner',
      'template.inputFileLayout',
      'template.outputFileLayout'
    ];

    // Deep clone and normalize objects for comparison
    const normalizeObject = (obj: any): any => {
      if (obj === null || obj === undefined) {
        return obj;
      }

      if (Array.isArray(obj)) {
        return obj.map(item => normalizeObject(item));
      }

      if (typeof obj === 'object') {
        const normalized: any = {};
        Object.keys(obj).forEach(key => {
          // Skip excluded fields
          if (excludeFields.includes(key)) {
            return;
          }

          const value = obj[key];
          
          // Skip empty values
          if (value === null || value === undefined || value === '' || 
              (Array.isArray(value) && value.length === 0) ||
              (typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 0)) {
            return;
          }

          // Normalize partner and template to compare only IDs
          if (key === 'partner' || key === 'template') {
            if (typeof value === 'object' && value !== null) {
              // If it's an object with _id, use the _id
              normalized[key] = value._id || value;
            } else {
              // If it's already a string ID, use it as is
              normalized[key] = value;
            }
            return;
          }

          // Recursively normalize nested objects
          normalized[key] = normalizeObject(value);
        });
        return normalized;
      }

      return obj;
    };

    const normalizedCurrent = normalizeObject(properties);
    const normalizedPrevious = normalizeObject(propertiesUseRef.current);

    return !isEqualObjects(normalizedCurrent, normalizedPrevious);
  };

  async function validate() {
    closeErrorPanel();

    try {
      await integrationsService.postIntegration({ params: properties, isEdit, appendQuery: true });

      alertService.successAlert('Integration validation successful.');
    } catch (err: any) {
      setErrors((err?.errors ?? err?.response?.data?.errors) || []);

      // Open error drawer
      if (!drawerService.getDrawerState()) {
        drawerService.setDrawerState(true);
        setDrawerOpen(true);
      }
    }
  }

  function listScheduledRuns(options: any) {
    const { effectiveDate, repeatInterval, frequency, size, lastTriggerTS } =
      options;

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

    const lastTrigger = lastTriggerTS ? new Date(lastTriggerTS) : null;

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
    const filteredIntegrations = integrations.filter(integration => {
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
      .map(integration => {
        const { effectiveDate, repeatInterval, frequency, repeating } =
          integration.scheduling || {};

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
      .filter(integration => integration.scheduledRuns.length);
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
            content:
              'The below are the possible future schedules for this integration.',
            confirmButton: 'Ok',
            disableCancelButton: true,
            listView: true,
            arrayList: scheduledRuns,
            confirmation: () => {
              setDialogOpen(false);
            },
          },
          width: '600px',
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
      alerts: updatedAlerts,
    }));
  }

  function updateMainDataDependencies(updatedDependencies: any) {
    setProperties((prev: any) => ({
      ...prev,
      dependencies: updatedDependencies,
    }));
  }

  function updateMainDataECM(updatedECMs: any) {
    setProperties((prev: any) => ({
      ...prev,
      errorCodeMapping: updatedECMs,
    }));
  }

  function updateMainParameters(updatedParameters: any) {
    setProperties((prev: any) => ({
      ...prev,
      parameters: updatedParameters,
    }));
  }

  async function getPartners() {
    try {
      const data: any = await partnersService.getPartners({
        select: 'name,isHostingPartner',
      });
      setPartners(data.sort((a: any, b: any) => a.name.localeCompare(b.name)));
    } catch (err: any) {
      alertService.errorAlert(
        (err && err?.response?.data?.message) ||
        sharedConstants.defaultErrorMessage
      );
    }
  }

  async function getTemplates() {
    try {
      const query: any = {
        query: JSON.stringify({ status: 'Published' }),
        select: 'name,partner,template,rcxProcess',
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
        (err && err?.response?.data?.message) ||
        sharedConstants.defaultErrorMessage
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
          const connectionData: any = await connectionsService.getConnections({
            type: connectionName.toLowerCase(),
            params: {
              query,
              select: 'name,partner,connectionType',
            }
          });

          allConnections = [...allConnections, ...connectionData];
        } catch (err: any) {
          alertService.errorAlert(
            (err && err?.response?.data?.message) ||
            sharedConstants.defaultErrorMessage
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
            'IntegrationParameters',
          ],
        },
        lang: 'en',
      }),
      select: 'label,type,value,desc,valueType,context',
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
      let query: any = {};

      if (properties?._id) {
        query._id = { $ne: properties?._id };
      }

      // Extract dependency integration IDs from the array of dependencies
      const existingDependencyIds: string[] = [];
      if (Array.isArray(properties.dependencies)) {
        properties.dependencies.forEach((dep: any) => {
          if (dep.integrations && Array.isArray(dep.liintegrationsst)) {
            existingDependencyIds.push(...dep.integrations);
          }
        });
      } else if (properties.dependencies?.integrations && Array.isArray(properties.dependencies.integrations)) {
        existingDependencyIds.push(...properties.dependencies.integrations);
      }
  
      if (existingDependencyIds.length > 0) {
        query = {
          $or: [{ status: 'Published' }, { _id: { $in: existingDependencyIds } }],
        };
      } else {
        query = { status: 'Published' };
      }

      const data: any = await integrationsService.getIntegrations({
        query: JSON.stringify(query),
        select: 'name, _id',
      });

      setIntegrations(data);
    } catch (err: any) {
      alertService.errorAlert(
        (err && err?.response?.data?.message) ||
        sharedConstants.defaultErrorMessage
      );
    }
  }

  // Helper functions for handlers
  function getAllPartners() {
    return partners || [];
  }

  function getEnumsByType(type: string) {
    return allEnums
      .filter(e => e.type === type)
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  function getTemplatesByParnter() {
    const partner = properties?.partner?._id || properties?.partner;
    return allTemplates.filter(t => t.partner._id === partner);
  }

  function getConnectionsByParnter() {
    const partner = properties?.partner;
    const hoistedPartners = partners
      .filter(p => p.isHostingPartner)
      .map(p => p._id);

    return connections.filter(
      c => c.partner === partner || hoistedPartners.includes(c.partner)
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
      await integrationsService.postIntegration({ params: properties, isEdit: true, appendQuery: true });

      const nextRuns: any = await integrationsService.getNextRuns(
        properties?._id
      );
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
        matDialog.open({
          component: ConfirmationDialog,
          data: {
            schema: 'Publish Integration - Pending Past Triggers',
            content: `Publishing the <strong>${properties?.name}</strong> integration will cause it to trigger for past runs because the effective date of the integration is in the past. <br>Would you like to proceed?`,
            confirmButton: 'Proceed',
            cancelButton: 'Cancel',
            data: properties,
            listView: true,
            arrayList: scheduledRuns,
            confirmation: async () => {
              try {
                await publishIntegration(properties);
              } catch (err: any) {
                if (err?.errors?.length) {
                  openDrawerState(err);
                }
              }
            },
          },
          className: '!min-w-[65rem]'
        });
      } else {
        matDialog.open({
          component: ConfirmationDialog,
          data: {
            schema: 'Confirm Action',
            content: 'Are you sure you want to publish integration?',
            confirmButton: 'Yes',
            cancelButton: 'No',
            confirmation: async () => {
              try {
                await publishIntegration(properties);
              } catch (err: any) {
                if (err?.errors?.length) {
                  openDrawerState(err);
                }
              }
            },
          },
        });
      }
    } catch (err: any) {
      if (err?.errors?.length) {
        openDrawerState(err);
      }
    }
  }

  async function publishIntegration(integration: any) {
    try {
      await integrationsService.publishIntegration(integration._id);

      matDialog.open({
        component: ConfirmationDialog,
        data: {
          schema: 'Publish Status',
          content:
            'Provisioning backend resources started. Please check integration status to track progress.',
          confirmButton: 'Ok',
          disableCancelButton: true,
          confirmation: () => {
            clearNavigationGuard();
            navigateWithConfirmation('/integrations/list', false, {}, {
              state: { disableDeactivateGuard: true },
            });
          },
        },
      });

      setDialogOpen(true);
    } catch (error) {
      console.error('Error publishing integration:', error);
    }
  }

  // Navigation handlers
  const handleBreadcrumbNavigation = () => {
    navigateWithConfirmation('/integrations/list', hasUnsavedChanges());
  };

  const navigateTo = () => {
    const state = location.state as { source?: string } | undefined;
    const path = state?.source !== 'integrations' ? -1 : '/integrations/list';

    if (typeof path === 'string') {
      navigateWithConfirmation(path, false); // Force navigation without confirmation
    } else {
      clearNavigationGuard();
      window.history.back();
    }
  };

  function edit() {
    setIsView(!isView);
    setIsEdit(true);
    integrationUtils.editIntegration(properties);
  }

  function deleteIntegration() {
    if (!deletePermission) return;

    integrationUtils.deleteIntegrationConfirm(properties, {
      confirmation: integrationConfirm,
    });
  }

  async function integrationConfirm(type: string, row: any) {
    try {
      await integrationUtils.integrationConfirm(type, row);
      setIsModified(false);
      // Update the properties ref to track the last saved state
      updatePropertiesRef();
      navigate('/integrations/list');
    } catch (error) {
      console.error('Error in integration confirm:', error);
    }
  }

  function markAsTouched() {
    if (formGroup && formGroup.markAllAsTouched) {
      formGroup.markAllAsTouched();
    }
  }

  // Update the properties ref to track the last saved state
  function updatePropertiesRef() {
    if (properties) {
      // Deep copy the properties to ensure consistent structure for comparison
      propertiesUseRef.current = JSON.parse(JSON.stringify(properties));
    }
  }


  function uploadFile() {
    closeErrorPanel();

    matDialog.open({
      component: ConfirmationDialog,
      data: {
        confirmButton: 'Upload',
        schema: 'Validation',
        getInput: true,
        header: 'Upload File',
        placeHolder: 'Upload File',
        inputType: 'file',
        dialogType: 'testFile',
        fileSize: `${sInfo.INTEGRARTION_FILE_SIZE / 1024} MB`,
        confirmationWithData: confirmationWithData,
      },
    });
  }

  async function confirmationWithData(data: any, file: File) {
    try {
      if (file) {
        const formData = new FormData();
        formData.append('integrationId', properties._id);
        formData.append('file', file, file.name);
        await integrationsService.uploadFile(formData);
        alertService.successAlert(sharedConstants.fileUploadSuccess);
      }
    } catch (err: any) {
      setErrors((err?.errors ?? err?.response?.data?.errors) || []);

      if (errors.length) {
        if (!drawerService.getDrawerState()) {
          drawerService.setDrawerState(true);
          setDrawerOpen(true);
        }
      } else {
        alertService.errorAlert(
          err?.errorMessage || sharedConstants.fileUploadFailed
        );
      }
    }
  }

  async function updateParameters() {
    const templateObj = allTemplates.find(
      template => template._id === properties.template
    );
    if (templateObj?.rcxProcess !== 'Activity') {
      properties.parameters = [];
    }
  }

  return (
    <div className="bg-[--md-sys-color-surface]">
      {/* Header - Full width, always visible */}
      <div className="border-b border-gray-200 flex justify-between items-center bg-[--md-sys-color-surface-container-lowest] min-h-[5.3rem]">
        <div className="p-6 flex items-center gap-3">
          <IconButton
            onClick={() => navigateWithConfirmation('/integrations/list', hasUnsavedChanges())}
            size="small"
            aria-label="Go back"
            className="border border-gray-400 rounded-full"
            sx={{ border: '1px solid #d1d5db', padding: '8px' }}
          >
            <ArrowLeft className="w-6 h-6 text-gray-600 stroke-[2.5]" />
          </IconButton>
          <div className="flex flex-col gap-1">
            <span className="text-sm text-gray-800 host-text-font-medium">Integrations</span>
            <span className="host-headline-small text-gray-800" title={properties?.name || ''}>
              {properties?.name && properties.name.length > 30 ? properties.name.substring(0, 30) + '...' : (properties?.name || '')}
            </span>
          </div>
        </div>
        <div className="p-6 flex gap-2">
          {isPublishedOrPaused && (
            <Button
              variant="filled"
              onClick={uploadFile}
              disabled={
                (!isView && !formGroup.valid) || !properties || !properties._id
              }
              leftIcon={<Upload className="h-5 w-5" />}
            >
              Upload File
            </Button>
          )}
          {!isView && (
            <>
              <Button
                variant="filled"
                onClick={validate}
                disabled={!formGroup.valid}
                leftIcon={<CircleCheckBig className="h-5 w-5" />}
              >
                Validate
              </Button>
              <Button
                variant="filled"
                onClick={() => save(false)}
                disabled={!formGroup.valid}
                leftIcon={<SaveIcon className="h-5 w-5" />}
              >
                Save
              </Button>
              <Button
                variant="filled"
                color='secondary'
                onClick={publish}
                disabled={!formGroup.valid || !publishPerm || isModified}
                leftIcon={<Upload className="h-5 w-5" />}
              >
                Publish
              </Button>
            </>
          )}
          {isView && enableButton && (
            <Button
              variant="filled"
              onClick={edit}
              disabled={!utils.checkPerms({ FX_Integration: ['update'] })}
              leftIcon={<EditIcon className="h-5 w-5" />}
            >
              Edit
            </Button>
          )}
        </div>
      </div>

      {/* Main Content Container */}
      <div className="flex relative">
        {/* Main Content Area */}
        <div
          className={`flex-1 transition-all duration-300 min-w-0`}
        >
          <div className="pl-5 pr-6 py-8">
            <div className="border border-gray-200 rounded-[4px] bg-[--md-sys-color-surface-container-lowest]">
              {/* Inner Header */}
              <div className="border-b border-gray-200 p-5 flex justify-between items-center min-h-[3rem]">
                <div className="flex items-center gap-4">
                  <Typography variant="title-medium" as="h4" className="typography-title-text host-text-font-semibold">Integration Properties</Typography>
                  <div className={getClassName()}>{properties?.status}</div>
                  {!isView ? (
                    <div className={getClassName()}>
                      Edit Mode
                    </div>
                  ) : (
                    <div
                      className={getClassName()}
                    >
                      View Mode
                    </div>
                  )}
                </div>
                {isEdit && properties?.updatedBy && (
                  <div className="text-right">
                    <div className="text-base font-medium text-gray-900">
                      Last Updated By
                    </div>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                      <span className="font-semibold mr-1">
                        {properties?.updatedBy.login}
                      </span>
                      <ClockIcon className="h-4 w-4 mx-1" />
                      <span>{getFormattedDate(properties?.updatedAt)}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Main Container */}
              <div className="flex">
                {/* Left Menu Panel */}
                <div className="w-64 border-r border-gray-200 bg-[--md-sys-color-surface-container-lowest]">
                  <IntegrationPropertiesMenu
                    isView={isView}
                    onMenuClick={onMenuClick}
                    properties={properties}
                    isvalidForm={formGroup.valid}
                    validateForm={markAsTouched}
                    templates={templates}
                  />
                </div>

                {/* Right Content Panel */}
                <div className="flex-1 min-w-0 overflow-x-auto">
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
                          setProperties(newProperties);
                          // Don't automatically set isModified here - let the form components handle it
                          if (newProperties.partner !== properties.partner) {
                            const templateData = allTemplates.filter(t => {
                              const templatePartnerId =
                                t.partner?._id || t.partner;
                              const newPartnerId =
                                newProperties.partner?._id ||
                                newProperties.partner;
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
                        data={properties[propertiesMap[showProperties]]}
                        handlers={handlers}
                        isView={isView}
                      />
                    )}
                    {showProperties === 'integration_parameters' && (
                      <IntegrationParameters
                        properties={properties}
                        dataChange={updateMainParameters}
                        data={properties[propertiesMap[showProperties]]}
                        handlers={handlers}
                        isView={isView}
                      />
                    )}
                    {showProperties === 'scheduling_properties' && (
                      <SchedulingProperties
                        data={properties[propertiesMap[showProperties]]}
                        handlers={handlers}
                        properties={properties}
                        formStatus={updateFormGroup}
                        setProperties={setProperties}
                      />
                    )}
                    {showProperties === 'response_properties' && (
                      <ResponseProperties
                        data={properties[propertiesMap[showProperties]]}
                        handlers={handlers}
                        properties={properties}
                        formStatus={updateFormGroup}
                      />
                    )}
                    {showProperties === 'dependencies_properties' && (
                      <DependenciesProperties
                        data={properties[propertiesMap[showProperties]]}
                        handlers={{
                          getEnumsByType: handlers.getEnumsByType,
                          handleIsModifiedChange: handlers.handleIsModifiedChange
                        }}
                        integrations={integrations}
                        properties={properties}
                        onFormChange={(formGroup) => {
                          updateFormGroup(formGroup);
                        }}
                      />
                    )}
                    {showProperties === 'error_code_mapping_properties' && (
                      <ErrorCodeMappingProperties
                        dataChange={updateMainDataECM}
                        data={properties[propertiesMap[showProperties]]}
                        handlers={handlers}
                        isView={isView}
                      />
                    )}
                    {showProperties === 'input_properties' && (
                      <InputProperties
                        data={properties[propertiesMap[showProperties]]}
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
              <div className="border border-t-0 border-gray-200 p-6 bg-[--md-sys-color-surface] rounded-b-md">
                <DeleteButton
                  onClick={deleteIntegration}
                  disabled={isPublished || !deletePermission}
                >
                  Delete Integration
                </DeleteButton>
              </div>
            )}
          </div>
        </div>

        {/* Fixed Right Sidebar for Errors */}
        {drawerOpen && (
          <div
            className={`flex-shrink-0 ${drawerOpen ? (isPanelExpanded ? 'w-80' : 'w-20') : ''
              } bg-white border-l border-gray-200 shadow-lg z-40 transition-all duration-300 ease-in-out`}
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

export default CreateIntegration;
