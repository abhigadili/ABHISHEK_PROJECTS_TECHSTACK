import { useCallback } from 'react';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import moment from 'moment';
import { useMatDialog } from '@/components/common/MatDialog/MatDialogService';
import { ConfirmationDialog } from '@/components/common';
import { useIntegrations } from '../integrations/useIntegrations';
import { useDynamicPipe } from '../dynamic-pipe/useDynamicPipe';
import { sharedConstants } from '@/constants/shared-constants';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';

export function useIntegrationUtils() {
  const navigate = useAppNavigate();
  const matDialog = useMatDialog();
  const alertService = useSnackbar();
  const integrationsService = useIntegrations();
  const pipeService: any = useDynamicPipe();

  const deleteIntegration = useCallback(
    async (row: any): Promise<any> => {
      try {
        await integrationsService.deleteIntegration(row);
        alertService.successAlert(`Integration deleted successfully`);
      } catch (err: any) {
        alertService.errorAlert(
          err?.response?.data?.message ||
            sharedConstants.deleteIntegrationErrorMsg
        );
      }
    },
    [alertService, integrationsService]
  );

  const unpublishIntegration = useCallback(
    async (row: any): Promise<any> => {
      try {
        const query = JSON.stringify({ hardDelete: row.hardDelete });
        await integrationsService.cancelIntegration({ params: row, query });
        alertService.successAlert(
          `The unpublish action has been triggered. Please wait for it to complete.`
        );
      } catch (err: any) {
        alertService.errorAlert(
          err?.response?.data?.message ||
            sharedConstants.unpublishIntegrationErrorMsg
        );
      }
    },
    [alertService, integrationsService]
  );

  const confirmationWithData = useCallback(
    async (
      row: any,
      name: string,
      refreshCallback?: () => Promise<void>
    ): Promise<any> => {
      try {
        const newRow = JSON.parse(JSON.stringify(row));
        delete newRow.instanceId;
        delete newRow.triggerId;
        delete newRow?._id;
        newRow.name = name || newRow.name + ' - copy';
        newRow.status = 'Revision';

        // Fix date arithmetic
        const currentDate = new Date();
        currentDate.setMinutes(currentDate.getMinutes() + 5, 0, 0);
        newRow.scheduling.effectiveDate = moment(currentDate);

        delete newRow?.createdAt;
        delete newRow?.createdBy;
        delete newRow?.updatedAt;
        delete newRow?.updatedBy;

        await integrationsService.postIntegration({ params: newRow, isEdit: false, appendQuery: false });
        alertService.successAlert('Integration copied successfully');

        // Call the refresh callback if provided
        if (refreshCallback && typeof refreshCallback === 'function') {
          await refreshCallback();
        }
      } catch (err: any) {
        alertService.errorAlert(
          err.errors?.[0] || sharedConstants.defaultErrorMessage
        );
      }
    },
    [alertService, integrationsService]
  );

  const deleteIntegrationConfirm = useCallback(
    (row: any, handlers: any = {}): void => {
      matDialog.open({
        component: ConfirmationDialog,
        data: {
          data: row,
          schema: 'Delete Integrations',
          content: `Are you sure that you want to delete <strong>${
            row.name || ''
          }</strong>?`,
          confirmButton: 'Yes, Delete',
          cancelButton: 'No',
          confirmation: () => {
            if (handlers.confirmation) {
              handlers.confirmation('delete', row);
            }
          },
        },
        width: '600px',
      });
    },
    [matDialog]
  );

  const copyIntegration = useCallback(
    (row: any, refreshCallback?: () => Promise<void>): void => {
      matDialog.open({
        component: ConfirmationDialog,
        data: {
          data: row,
          schema: 'Integration',
          getInput: true,
          inputType: 'text',
          header: 'Please enter the Integration Name',
          placeHolder: 'Integration Name',
          confirmationWithData: (row: any, name: string) =>
            confirmationWithData(row, name, refreshCallback),
        },
        width: '600px',
      });
    },
    [matDialog, confirmationWithData]
  );

  const resumeIntegration = useCallback(
    async (row: any): Promise<any> => {
      try {
        const data: any = await integrationsService.resumeIntegration(row._id);
        alertService.successAlert(
          data.result || 'Integration resumed successfully'
        );
      } catch (err: any) {
        alertService.errorAlert(
          err?.response?.data?.message || 'Cannot resume integration'
        );
      }
    },
    [alertService, integrationsService]
  );

  const pauseIntegration = useCallback(
    async (row: any): Promise<any> => {
      try {
        const data: any = await integrationsService.pauseIntegration(row._id);
        alertService.successAlert(
          data.result || 'Integration paused successfully'
        );
      } catch (err: any) {
        alertService.errorAlert(
          err?.response?.data?.message || 'Cannot pause integration'
        );
      }
    },
    [alertService, integrationsService]
  );

  const runOnceIntegration = useCallback(
    async (row: any): Promise<any> => {
      try {
        matDialog.open({
          component: ConfirmationDialog,
          data: {
            data: row,
            schema: 'Confirm Action',
            content: 'Are you sure you want to run integration once?',
            confirmButton: 'Yes',
            cancelButton: 'No',
            confirmation: async () => {
              try {
                await integrationsService.runOnceIntegration(row._id);
                alertService.successAlert(
                  `Integration ${row.name} has been submitted for immediate execution. Please check run history for details`
                );
              } catch (err: any) {
                alertService.errorAlert(
                  err?.response?.data?.message ||
                    sharedConstants.runIntegrationErrorMsg
                );
              }
            },
          },
          width: '600px',
        });
      } catch (err: any) {
        alertService.errorAlert(
          err?.response?.data?.message || sharedConstants.runIntegrationErrorMsg
        );
      }
    },
    [alertService, matDialog, integrationsService]
  );

  const editIntegration = useCallback(
    (row: any) => {
      row.status = 'Revision';
      navigate(`/integrations/edit/${row._id}`, { state: { properties: row } });
    },
    [navigate]
  );

  const publishIntegration = useCallback(
    async (integration: any) => {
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
          },
          width: '600px',
        });
      } catch (err: any) {
        alertService.errorAlert(
          err?.response?.data?.message ||
            sharedConstants.publishIntegrationErrorMsg
        );
      }
    },
    [alertService, matDialog, integrationsService]
  );

  const publishIntegrationErrorDialog = useCallback(() => {
    matDialog.open({
      component: ConfirmationDialog,
      data: {
        schema: 'Publish Failed',
        content: 'Please resolve the validation errors and try again.',
        confirmButton: 'Ok',
        disableCancelButton: true,
      },
      width: '600px',
    });
  }, [matDialog]);

  const publishIntegrationConfirm = useCallback(
    async (integration: any, handlers: any = {}) => {
      try {
        await integrationsService.postIntegration({ params: integration, isEdit: true, appendQuery: true });
        const nextRuns: any = await integrationsService.getNextRuns(
          integration._id
        );
        const schedules = nextRuns?.[0]?.scheduledRuns ?? [];
        let scheduledRuns: any = [];

        schedules.forEach((field: any) => {
          scheduledRuns.push(pipeService.pipes.dateTimeFormat(field));
        });

        if (scheduledRuns.length > 7) {
          scheduledRuns = [
            ...scheduledRuns.slice(0, 5),
            ...['...'],
            ...scheduledRuns.slice(scheduledRuns.length - 2),
          ];
        }

        if (scheduledRuns && scheduledRuns.length) {
          matDialog.open({
            component: ConfirmationDialog,
            className:'!min-w-[65rem]',
            data: {
              data: integration,
              listView: true,
              arrayList: scheduledRuns,
              schema: 'Publish Integration - Pending Past Triggers',
              content: `Publishing the <strong>${integration.name}</strong> integration will cause it to trigger for past runs because the effective date of the integration is in the past. <br>Would you like to proceed?`,
              confirmButton: 'Proceed',
              cancelButton: 'Cancel',
              confirmation: () => {
                if (handlers.confirmation) {
                  handlers.confirmation('publish', integration);
                }
              },
            },
          });
        } else {
          matDialog.open({
            component: ConfirmationDialog,
            data: {
              schema: 'Confirm Action',
              content: 'Are you sure you want to publish integration?',
              confirmButton: 'Yes',
              cancelButton: 'No',
              confirmation: () => {
                if (handlers.confirmation) {
                  handlers.confirmation('publish', integration);
                }
              },
            },
            width: '600px',
          });
        }
      } catch (err: any) {
        const errors = err?.errors || [];
        if (errors.length) {
          publishIntegrationErrorDialog();
          return;
        }
      }
    },
    [
      matDialog,
      integrationsService,
      pipeService.pipes,
      publishIntegrationErrorDialog,
    ]
  );

  const resumeIntegrationConfirm = useCallback(
    async (row: any, handlers: any = {}) => {
      try {
        const nextRuns: any = await integrationsService.getNextRuns(row._id);
        const schedules = nextRuns?.[0]?.scheduledRuns ?? [];
        let scheduledRuns: any = [];

        schedules.forEach((field: any) => {
          scheduledRuns.push(pipeService.pipes.dateTimeFormat(field));
        });

        if (scheduledRuns.length > 7) {
          scheduledRuns = [
            ...scheduledRuns.slice(0, 5),
            ...['...'],
            ...scheduledRuns.slice(scheduledRuns.length - 2),
          ];
        }

        if (scheduledRuns && scheduledRuns.length) {
          matDialog.open({
            component: ConfirmationDialog,
            data: {
              listView: true,
              arrayList: scheduledRuns,
              schema: 'Resume Integration - Pending Past Triggers',
              content: ` Resuming the <strong>${row.name}</strong> integration will cause it to trigger for past runs that were missed while it was paused. <br> Would you like to proceed?`,
              confirmButton: 'Proceed',
              cancelButton: 'Cancel',
              confirmation: () => {
                if (handlers.confirmation) {
                  handlers.confirmation('resume', row);
                }
              },
            },
            width: '600px',
          });
        } else {
          matDialog.open({
            component: ConfirmationDialog,
            data: {
              data: row,
              schema: 'Confirm Action',
              content: 'Are you sure you want to resume integration?',
              confirmButton: 'Yes',
              cancelButton: 'No',
              confirmation: () => {
                if (handlers.confirmation) {
                  handlers.confirmation('resume', row);
                }
              },
            },
            width: '600px',
          });
        }
      } catch (err: any) {
        alertService.errorAlert(
          err?.response?.data?.message || 'Cannot get scheduled runs'
        );
      }
    },
    [alertService, matDialog, integrationsService, pipeService.pipes]
  );

  const pauseIntegrationConfirm = useCallback(
    (row: any, handlers: any = {}) => {
      matDialog.open({
        component: ConfirmationDialog,
        data: {
          data: row,
          schema: 'Confirm Action',
          content: 'Are you sure you want to pause integration?',
          confirmButton: 'Yes',
          cancelButton: 'No',
          confirmation: () => {
            if (handlers.confirmation) {
              handlers.confirmation('pause', row);
            }
          },
        },
        width: '600px',
      });
    },
    [matDialog]
  );

  const unpublishIntegrationConfirm = useCallback(
    (row: any, handlers: any = {}) => {
      const modifiedRow = { ...row, hardDelete: false };

      matDialog.open({
        component: ConfirmationDialog,
        data: {
          data: modifiedRow,
          getInput: true,
          inputType: 'switch',
          header: 'Unpublish Integration - Preserve Run History',
          textBlock:
            'Unpublishing will deallocate all backend resources associated with the integration and move it to Revision status.<br>Would you like to keep Run History?',
          content: [
            { key: 'Discard Run History', value: true },
            { key: 'Keep Run History', value: false },
          ],
          confirmationButton: 'Submit',
          cancelButton: 'No',
          confirmationWithData: () => {
            if (handlers.confirmation) {
              handlers.confirmation('unpublish', modifiedRow);
            }
          },
        },
        width: '600px',
      });
    },
    [matDialog]
  );

  const integrationConfirm = useCallback(
    async (type: string, row: any) => {
      switch (type) {
        case 'publish':
          await publishIntegration(row);
          break;
        case 'resume':
          await resumeIntegration(row);
          break;
        case 'pause':
          await pauseIntegration(row);
          break;
        case 'unpublish':
          await unpublishIntegration(row);
          break;
        case 'delete':
          await deleteIntegration(row);
          break;
        default:
          break;
      }
    },
    [
      deleteIntegration,
      pauseIntegration,
      publishIntegration,
      resumeIntegration,
      unpublishIntegration,
    ]
  );

  const confirmationWithFileData = useCallback(
    async (row: any, data: any, file: any): Promise<void> => {
      try {
        if (file) {
          const formData = new FormData();
          formData.append('integrationId', row._id);
          formData.append('file', file, file.name);
          await integrationsService.uploadFile(formData);
          alertService.successAlert(sharedConstants.fileUploadSuccess);
        }
      } catch (err: any) {
        if (err.errors && err.errors.length) {
          alertService.errorAlert(
            err.errors[0] || sharedConstants.fileUploadFailed
          );
        } else {
          alertService.errorAlert(
            err.errorMessage || sharedConstants.fileUploadFailed
          );
        }
      }
    },
    [alertService, integrationsService]
  );

  // Make sure the uploadFile function passes the correct parameters to confirmationWithFileData
  const uploadFile = useCallback(
    (row: any, filesize: number): void => {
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
          filesize: `${filesize} MB`,
          confirmationWithData: (data: any, file: any) =>
            confirmationWithFileData(row, data, file),
        },
        width: '600px',
      });
    },
    [matDialog, confirmationWithFileData]
  );

  return {
    deleteIntegration,
    unpublishIntegration,
    confirmationWithData,
    deleteIntegrationConfirm,
    copyIntegration,
    resumeIntegration,
    pauseIntegration,
    runOnceIntegration,
    editIntegration,
    publishIntegration,
    publishIntegrationErrorDialog,
    publishIntegrationConfirm,
    resumeIntegrationConfirm,
    pauseIntegrationConfirm,
    unpublishIntegrationConfirm,
    integrationConfirm,
    uploadFile,
    confirmationWithFileData,
  };
}
