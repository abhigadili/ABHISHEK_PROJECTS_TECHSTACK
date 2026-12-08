import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { useAlert } from '@/services/alert/useAlert';
import React, { useEffect } from 'react';
import { FiArrowRight, FiCornerDownRight, FiGitBranch } from 'react-icons/fi';
import {
  HiOutlineDocumentText as FileIcon,
  HiOutlineArrowRight as ArrowRightIcon,
  HiOutlineArrowLeft as ArrowLeftIcon,
  HiOutlineAdjustments as ParametersIcon,
  HiOutlineClock as ClockRefreshIcon,
  HiOutlineBell as BellIcon,
  HiOutlineSwitchHorizontal as DependencyIcon,
  HiOutlineExclamationCircle as AlertCircleIcon,
  HiOutlineArrowRight
} from 'react-icons/hi';

// Type definitions
interface IntegrationPropertiesMenuProps {
  onMenuClick: (value: string) => void;
  properties: Record<string, any>;
  isvalidForm: boolean;
  isView?: boolean;
  validateForm?: () => void;
}

const IntegrationPropertiesMenu: React.FC<IntegrationPropertiesMenuProps> = ({
  onMenuClick,
  properties,
  isvalidForm,
  isView = false,
  validateForm
}) => {
  const [activeMenuProperties, setActiveMenuProperties] = React.useState('integration_properties');
  const [hasPartner, setHasPartner] = React.useState(false);
  const alertService = useSnackbar();

  // Update hasPartner whenever properties change
  useEffect(() => {
    // Check if partner exists and is valid (either as object with _id or as direct value)
    const partnerValue = properties?.partner?._id || properties?.partner;
    setHasPartner(!!partnerValue);
    // console.log("Menu properties updated - has partner:", !!partnerValue, "isValidForm:", isvalidForm);
  }, [properties, isvalidForm]);

  const onClickOnMenuSelection = (value: string) => {
    // Always update active menu item
    setActiveMenuProperties(value);
    
    // For input and response properties, check if partner is set
    if (['input_properties', 'response_properties'].includes(value) && !hasPartner) {
      alertService.infoAlert('Please select a partner first in Integration Properties.');
      return;
    }
    
    // Check form validity only for non-integration properties sections
    if (!isView) {
      
      if (!isvalidForm) {
         alertService.infoAlert('Please fill all required fields.');
         return;
       } else {
        onMenuClick(value);
       }
    }    
  };

  const getButtonClasses = (menuValue: string) => {
    const baseClasses =
      'w-[86%] border border-gray-300 text-sm font-semibold text-gray-700 text-left py-3 px-3.5 my-4 mx-4 rounded cursor-pointer bg-white flex items-center';
    const activeClasses = 'w-[86%] text-left py-3 px-3.5 my-4 mx-4 border border-[#5ea8f2] text-[#0f61b3] rounded font-semibold text-[12px] flex items-centers';

    return activeMenuProperties === menuValue
      ? ` ${activeClasses}`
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
      <div className="bg-gray-50 border-b border-gray-300">
        <button
          className={getButtonClasses('integration_properties')}
          onClick={() => onClickOnMenuSelection('integration_properties')}
        >
          <FileIcon className="h-4 w-4 mr-2" />
          <span>Integration Properties</span>
        </button>
      </div>

      <div className="my-3">
        <button
          className={`${getButtonClasses('input_properties')} my-1.5 mx-4 ${
            isButtonDisabled('input_properties') ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          onClick={() => onClickOnMenuSelection('input_properties')}
          disabled={isButtonDisabled('input_properties')}
          title={isButtonDisabled('input_properties') ? 'Select a partner first' : ''}
        >
          <ArrowRightIcon className="h-4 w-4 mr-2" />
          <span>Input Properties</span>
        </button>

        <button
          className={`${getButtonClasses('response_properties')} my-1.5 mx-4 ${
            isButtonDisabled('response_properties') ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          onClick={() => onClickOnMenuSelection('response_properties')}
          disabled={isButtonDisabled('response_properties')}
          title={isButtonDisabled('response_properties') ? 'Select a partner first' : ''}
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          <span>Response Properties</span>
        </button>

        <button
          className={`${getButtonClasses('integration_parameters')} my-1.5 mx-4`}
          onClick={() => onClickOnMenuSelection('integration_parameters')}
        >
          <ParametersIcon className="h-4 w-4 mr-2" />
          <span>Integration Parameters</span>
        </button>

        <button
          className={`${getButtonClasses('scheduling_properties')} my-1.5 mx-4`}
          onClick={() => onClickOnMenuSelection('scheduling_properties')}
        >
          <ClockRefreshIcon className="h-4 w-4 mr-2" />
          <span>Scheduling</span>
        </button>

        <button
          className={`${getButtonClasses('alerts_properties')} my-1.5 mx-4`}
          onClick={() => onClickOnMenuSelection('alerts_properties')}
        >
          <BellIcon className="h-4 w-4 mr-2" />
          <span>Alerts</span>
        </button>

        <button
          className={`${getButtonClasses('dependencies_properties')} my-1.5 mx-4`}
          onClick={() => onClickOnMenuSelection('dependencies_properties')}
        >
          <FiGitBranch className="h-4 w-4 mr-2" />
          <span>Dependencies</span>
        </button>

        <button
          className={`${getButtonClasses('error_code_mapping_properties')} my-1.5 mx-4`}
          onClick={() => onClickOnMenuSelection('error_code_mapping_properties')}
        >
          <AlertCircleIcon className="h-4 w-4 mr-2" />
          <span>Error Code Mapping</span>
        </button>
      </div>
    </>
  );
};

export default IntegrationPropertiesMenu;