import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { Button } from '@lm-org/rds';
import React, { useEffect } from 'react';
import { FiGitBranch } from 'react-icons/fi';
import {
  HiOutlineDocumentText as FileIcon,
  HiOutlineArrowRight as ArrowRightIcon,
  HiOutlineArrowLeft as ArrowLeftIcon,
  HiOutlineAdjustments as ParametersIcon,
  HiOutlineClock as ClockRefreshIcon,
  HiOutlineBell as BellIcon,
  HiOutlineSwitchHorizontal as DependencyIcon,
  HiOutlineExclamationCircle as AlertCircleIcon,
} from 'react-icons/hi';

interface IntegrationPropertiesMenuProps {
  onMenuClick: (value: string) => void;
  properties: Record<string, any>;
  isvalidForm: boolean;
  isView?: boolean;
  validateForm?: () => void;
  templates?: any;
}

const IntegrationPropertiesMenu: React.FC<IntegrationPropertiesMenuProps> = ({
  onMenuClick,
  properties,
  isvalidForm,
  isView = false,
  validateForm,
  templates,
}) => {
  const [activeMenuProperties, setActiveMenuProperties] = React.useState(
    'integration_properties'
  );
  const [hasPartner, setHasPartner] = React.useState(false);
  const alertService = useSnackbar();

  useEffect(() => {
    // Check if partner exists and is valid (either as object with _id or as direct value)
    const partnerValue = properties?.partner?._id || properties?.partner;
    setHasPartner(!!partnerValue);
  }, [properties, isvalidForm]);

  const onClickOnMenuSelection = (value: string) => {

    // For input and response properties, check if partner is set
    if (
      ['input_properties', 'response_properties'].includes(value) &&
      !hasPartner
    ) {
      alertService.warningAlert(
        'Please select a partner first in Integration Properties.'
      );
      return;
    }

    // Check form validity only for non-integration properties sections
    if (!isView) {
      if (!isvalidForm) {
        // Mark all form fields as touched to show validation errors
        if (validateForm) {
          validateForm();
        }
        alertService.warningAlert('Please fill all required fields.');
        return;
      } else {
        onMenuClick(value);
        setActiveMenuProperties(value);
      }
    } else {
      onMenuClick(value);
      setActiveMenuProperties(value);
    }
  };

  const isIntegrationParametersDisabled = () => {
    const template = templates?.find(
      (t: any) => t._id === properties?.template
    );
    return template?.rcxProcess === 'Activity';
  };

  const getButtonClasses = (menuValue: string) => {
    const baseClasses =
      'w-full border border-gray-300 font-semibold text-gray-700 text-left py-3 px-3.5 my-4 mx-4 rounded cursor-pointer bg-[--md-sys-color-surface-container-lowest] flex !justify-start  min-h-[43px] justify-start-text typography-label-medium';
    const activeClasses =
      'w-full text-left py-3 px-3.5 my-4 mx-4 !border !border-[#5ea8f2] !text-[#0f61b3] rounded font-semibold flex !items-center !justify-start bg-[--md-sys-color-surface-container-lowest]  min-h-[43px] justify-start-text typography-label-medium';

    return activeMenuProperties === menuValue
      ? activeClasses
      : baseClasses;
  };

  // Determine if a button should be disabled
  const isButtonDisabled = (menuValue: string) => {
    if (['input_properties', 'response_properties'].includes(menuValue)) {
      return !hasPartner;
    }
    return false;
  };

  return (
    <>
      <div className="bg-gray-50 border-b border-gray-300 flex flex-col items-center  px-4 w-full">
        <Button
          variant="outlined"
          className={getButtonClasses('integration_properties')}
          onClick={() => onClickOnMenuSelection('integration_properties')}
          leftIcon={<FileIcon  className="w-5 h-5" />}
          style={{ justifyContent: 'flex-start', width: '100%' }}
        >
          {/* <FileIcon  /> */}
          <span>Integration Properties</span>
        </Button>
      </div>

      <div className="my-3 flex flex-col items-center  px-4 w-full bg-[--md-sys-color-surface-container-lowest]">
        <Button
          variant="outlined"
          className={`${getButtonClasses('input_properties')} my-1.5 mx-4`}
          onClick={() => onClickOnMenuSelection('input_properties')}
          disabled={isButtonDisabled('input_properties')}
          title={
            isButtonDisabled('input_properties') ? 'Select a partner first' : ''
          }
          leftIcon={<ArrowRightIcon  className="w-5 h-5" />}
          style={{ justifyContent: 'flex-start', width: '100%' }}
        >
          <span>Input Properties</span>
        </Button>

        <Button
          variant="outlined"
          className={`${getButtonClasses('response_properties')} my-1.5 mx-4`}
          onClick={() => onClickOnMenuSelection('response_properties')}
          disabled={isButtonDisabled('response_properties')}
          title={
            isButtonDisabled('response_properties')
              ? 'Select a partner first'
              : ''
          }
          leftIcon={<ArrowLeftIcon  className="w-5 h-5" />}
          style={{ justifyContent: 'flex-start', width: '100%' }}
        >
          <span>Response Properties</span>
        </Button>

        <Button
          variant="outlined"
          className={`${getButtonClasses(
            'integration_parameters'
          )} my-1.5 mx-4`}
          onClick={() => onClickOnMenuSelection('integration_parameters')}
          disabled={!isIntegrationParametersDisabled()}
          leftIcon={<ParametersIcon  className="w-5 h-5" />}
          style={{ justifyContent: 'flex-start', width: '100%' }}
        >
          <span>Integration Parameters</span>
        </Button>

        <Button
          variant="outlined"
          className={`${getButtonClasses('scheduling_properties')} my-1.5 mx-4`}
          onClick={() => onClickOnMenuSelection('scheduling_properties')}
          leftIcon={<ClockRefreshIcon  className="w-5 h-5" />}
          style={{ justifyContent: 'flex-start', width: '100%' }}
        >
          <span>Scheduling</span>
        </Button>

        <Button
          variant="outlined"
          className={`${getButtonClasses('alerts_properties')} my-1.5 mx-4`}
          onClick={() => onClickOnMenuSelection('alerts_properties')}
          leftIcon={<BellIcon  className="w-5 h-5" />}
          style={{ justifyContent: 'flex-start', width: '100%' }}
        >
          <span>Alerts</span>
        </Button>

        <Button
          variant="outlined"
          className={`${getButtonClasses(
            'dependencies_properties'
          )} my-1.5 mx-4`}
          onClick={() => onClickOnMenuSelection('dependencies_properties')}
          leftIcon={<FiGitBranch  className="w-5 h-5" />}
          style={{ justifyContent: 'flex-start', width: '100%' }}
        >
          <span>Dependencies</span>
        </Button>

        <Button
          variant="outlined"
          className={`${getButtonClasses(
            'error_code_mapping_properties'
          )} my-1.5 mx-4`}
          onClick={() =>
            onClickOnMenuSelection('error_code_mapping_properties')
          }
          leftIcon={<AlertCircleIcon  className="w-5 h-5" />}
          style={{ justifyContent: 'flex-start', width: '100%' }}
        >
          <span>Error Code Mapping</span>
        </Button>
      </div>
    </>
  );
};

export default IntegrationPropertiesMenu;
