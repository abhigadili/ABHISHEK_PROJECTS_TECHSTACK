import { useState } from 'react';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useRunHistories } from '@/services/runhistories/useRunHistories';
import { saveAs } from 'file-saver';
import { sharedConstants } from '@/constants';
import _ from 'lodash';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';

export const useRunHistoryDialog = (data: any) => {
  const [config, setConfig] = useState<any>({});
  const uiConfigService = useUiConfig();
  const alert = useSnackbar();
  const runhistService = useRunHistories();

  const loadConfig = async () => {
    const dialogConfig = await uiConfigService.getDialogConfig('runhistory');
    setConfig(dialogConfig || { data: [] });
  };

  const getValue = (element: any) => {
    return _.get(data, element.name);
  };

  const copyValue = (value: any, element: any) => {
    navigator.clipboard.writeText(value);
    alert.successAlert(element.label + ' Copied');
  };

  const downloadFile = (value: string, element: any) => {
    const body = {
      fileName: value,
      fileType: element.name,
      integrationId: data.integrationId,
      runhistoryStatus: data.status,
    };

    runhistService
      .downloadFile(body)
      .then((res: any) => {
        if (res) {
          const extension = value.split('.').pop();
          const uint8Array = new Uint8Array(res.data);
          const blob = new Blob([uint8Array], {
            type: `text/${extension};charset=utf-8`,
          });

          saveAs(blob, value);
        }
      })
      .catch(error => {
        alert.errorAlert(
          error?.errorMessage ||
            error?.response?.data?.message ||
            sharedConstants.defaultErrorMessage
        );
      });
  };

  const disCondBased = (item: any) => {
    if (item.dispCondField) {
      if (typeof item.dispCondField === 'object') {
        return (
          item.dispCondField.every((element: string) => {
            const value = _.get(data, element);
            return item.dispCondValue[element].includes(value);
          }) && getValue(item)
        );
      } else {
        const value = _.get(data, item.dispCondField);
        return value === item.dispCondValue;
      }
    }
    return true;
  };

  return {
    config,
    loadConfig,
    getValue,
    copyValue,
    downloadFile,
    disCondBased,
  };
};
