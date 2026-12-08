import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useIntegrations } from '../integrations/useIntegrations';
import { useConnections } from '../connections/useConnections';
import { useMatDialog } from '@/components/common/MatDialog/MatDialogService';
import { ConfirmationDialog } from '@/components/common';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { useAppNavigate } from '@/hooks/useAppNavigate';

export const useConnectionUtils = () => {
  const navigate = useAppNavigate();
  const location = useLocation();
  const { getIntegrations } = useIntegrations();
  const { deleteConnections } = useConnections();
  const { successAlert, errorAlert } = useSnackbar();
  const matDialog = useMatDialog();

  const edit = useCallback(
    async (row: any) => {
      try {
        const query = JSON.stringify({
          $or: [
            {
              'inputProperties.connection': row._id,
            },
            {
              'responseProperties.connection': row._id,
            },
          ],
        });

        const depIntegrations: any = await getIntegrations({ query });
        const validStatuses = ['Published', 'Publish Pending', 'Paused'];
        const hasValidIntegrationStatus = depIntegrations.some((item: any) =>
          validStatuses.includes(item.status)
        );

        if (depIntegrations.length) {
          if (hasValidIntegrationStatus) {
            matDialog.open({
              component: ConfirmationDialog,
              data: {
                schema: 'Warning',
                content: `Unable to edit connection <strong>${row.name}</strong>, as it is used in one or more integrations.`,
                confirmButton: 'Close',
                disableCancelButton: true,
              },
              width: '600px',
            });
          } else {
            matDialog.open({
              component: ConfirmationDialog,
              data: {
                schema: 'Warning',
                content: `The connection <strong>${row.name}</strong> is currently utilized in one or more integrations, meaning that any modifications to the connection will impact the execution of these integrations. Would you like to proceed?`,
                confirmButton: 'Yes',
                cancelButton: 'Cancel',
                confirmation: () => {
                  navigate(`/connections/edit/${row._id}`, { state: row });
                },
              },
              width: '600px',
            });
          }
        } else {
          navigate(`/connections/edit/${row._id}`, { state: row });
        }
      } catch (err: any) {
        errorAlert(
          (err && err?.response?.data?.message) ||
            'An error occurred. Please try again later.'
        );
      }
    },
    [navigate, getIntegrations, errorAlert, matDialog]
  );

  const handleDelete = useCallback(
    (row: any) => {
      matDialog.open({
        component: ConfirmationDialog,
        data: {
          data: row,
          schema: 'Delete Connection',
          content: `Are you sure that you want to delete <strong>${row.name}</strong>?`,
          confirmButton: 'Yes, Delete',
          cancelButton: 'No',
          confirmation: () => confirmationDialog(row),
        },
        width: '600px',
      });
    },
    [matDialog]
  );

  const confirmationDialog = useCallback(
    async (row: any) => {
      try {
        await deleteConnections(row);
        successAlert('Connection deleted successfully');
      } catch (err: any) {
        errorAlert(err?.response?.data?.message || 'Cannot delete connection');
      }
    },
    [deleteConnections, successAlert, errorAlert]
  );

  const navigateBack = useCallback(() => {
    const state: any = location.state;
    if (state?.source !== 'connections') {
      navigate(-1);
    } else {
      navigate('/connection/list');
    }
  }, [navigate, location]);

  return {
    edit,
    delete: handleDelete,
    navigate: navigateBack,
  };
};
