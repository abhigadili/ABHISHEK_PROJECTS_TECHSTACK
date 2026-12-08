import React, { useState } from "react";
import { Alert } from "../../../components/common/Alert/Alert";
import { Dialog } from "../../../components/common/Dialog/Dialog";
import { Modal } from "../../../components/common/Modal/Modal";
import { Drawer } from "../../../components/common/Drawer/Drawer";
import { Snackbar } from "../../../components/common/Snackbar/Snackbar";
import { Toast } from "../../../components/common/Toast/Toast";
import { Tooltip } from "../../../components/common/Tooltip/Tooltip";
import { ProgressIndicator } from "../../../components/common/ProgressIndicator/ProgressIndicator";
import { Skeleton } from "../../../components/common/Skeleton/Skeleton";
import { Backdrop } from "../../../components/common/Backdrop/Backdrop";
import { Button } from "../../../components/common/Button/Button";
import { Card } from "../../../components/common/Card/Card";
import { Typography } from "../../../components/common/Typography/Typography";
import { SectionHeader } from "../../../components/common/SectionHeader/SectionHeader";
import { ProgressIndicator as CircularProgress } from "../../../components/common/ProgressIndicator/ProgressIndicator";

const FeedbackPreview: React.FC = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [backdropOpen, setBackdropOpen] = useState(false);
  const [toasts, setToasts] = useState<{ type: "success" | "info" | "warning" | "error"; message: string }[]>([]);

  const showToast = (type: "success" | "info" | "warning" | "error") => {
    setToasts((prev) => [...prev, { type, message: `This is a ${type} toast.` }]);
    setTimeout(() => {
      setToasts((prev) => prev.slice(1));
    }, 3000);
  };

  return (
    <div className="space-y-8">
      {/* Alert */}
      <div>
        <SectionHeader title="Alert" />
        <Card className="p-6">
          <div className="space-y-3">
            <Alert type="info">This is an info alert — check it out!</Alert>
            <Alert type="success">This is a success alert — well done!</Alert>
            <Alert type="warning">This is a warning alert — be careful!</Alert>
            <Alert type="error">This is an error alert — something went wrong!</Alert>
          </div>
        </Card>
      </div>

      {/* Dialog */}
      <div>
        <SectionHeader title="Dialog" />
        <Card className="p-6">
          <Button variant="outlined" onClick={() => setDialogOpen(true)}>
            Open Dialog
          </Button>
          <Dialog
            open={dialogOpen}
            onClose={() => setDialogOpen(false)}
            title="Dialog Title"
          >
            <Typography variant="body-medium">
              This is the dialog content. You can place any components here.
            </Typography>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="text" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button variant="filled" onClick={() => setDialogOpen(false)}>Confirm</Button>
            </div>
          </Dialog>
        </Card>
      </div>

      {/* Modal */}
      <div>
        <SectionHeader title="Modal" />
        <Card className="p-6">
          <Button variant="outlined" onClick={() => setModalOpen(true)}>
            Open Modal
          </Button>
          <Modal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            title="Modal Title"
          >
            <Typography variant="body-medium">
              This is the modal content. It can be closed by clicking the X button or the backdrop.
            </Typography>
          </Modal>
        </Card>
      </div>

      {/* Drawer */}
      <div>
        <SectionHeader title="Drawer" />
        <Card className="p-6">
          <Button variant="outlined" onClick={() => setDrawerOpen(true)}>
            Open Drawer
          </Button>
          <Drawer
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            title="Drawer Title"
          >
            <div className="p-4">
              <Typography variant="body-medium">
                Drawer content goes here. This is a side panel overlay.
              </Typography>
            </div>
          </Drawer>
        </Card>
      </div>

      {/* Snackbar */}
      <div>
        <SectionHeader title="Snackbar" />
        <Card className="p-6">
          <Button variant="outlined" onClick={() => setSnackbarOpen(true)}>
            Show Snackbar
          </Button>
          <Snackbar
            open={snackbarOpen}
            autoHideDuration={3000}
            onClose={() => setSnackbarOpen(false)}
            message="This is a snackbar message"
          />
        </Card>
      </div>

      {/* Toast */}
      <div>
        <SectionHeader title="Toast" />
        <Card className="p-6">
          <div className="flex flex-wrap gap-3">
            <Button variant="filled" color="success" onClick={() => showToast("success")}>
              Success Toast
            </Button>
            <Button variant="filled" color="info" onClick={() => showToast("info")}>
              Info Toast
            </Button>
            <Button variant="filled" color="warning" onClick={() => showToast("warning")}>
              Warning Toast
            </Button>
            <Button variant="filled" color="error" onClick={() => showToast("error")}>
              Error Toast
            </Button>
          </div>
          {/* Toast container */}
          <div className="fixed bottom-4 right-4 z-50 space-y-2">
            {toasts.map((toast, index) => (
              <Toast
                key={index}
                type={toast.type}
                message={toast.message}
                onClose={() => setToasts((prev) => prev.filter((_, i) => i !== index))}
              />
            ))}
          </div>
        </Card>
      </div>

      {/* Tooltip */}
      <div>
        <SectionHeader title="Tooltip" />
        <Card className="p-6">
          <div className="flex flex-wrap gap-4">
            <Tooltip title="Top tooltip" placement="top">
              <Button variant="outlined">Top</Button>
            </Tooltip>
            <Tooltip title="Bottom tooltip" placement="bottom">
              <Button variant="outlined">Bottom</Button>
            </Tooltip>
            <Tooltip title="Left tooltip" placement="left">
              <Button variant="outlined">Left</Button>
            </Tooltip>
            <Tooltip title="Right tooltip" placement="right">
              <Button variant="outlined">Right</Button>
            </Tooltip>
          </div>
        </Card>
      </div>

      {/* ProgressIndicator */}
      <div>
        <SectionHeader title="ProgressIndicator" />
        <Card className="p-6">
          <div className="space-y-6">
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Linear</p>
              <div className="space-y-3 max-w-md">
                <ProgressIndicator type="linear" value={30} />
                <ProgressIndicator type="linear" value={60} color="success" />
                <ProgressIndicator type="linear" value={90} color="error" />
              </div>
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Circular</p>
              <div className="flex gap-6 items-center">
                <ProgressIndicator type="circular" value={25} size="sm" />
                <ProgressIndicator type="circular" value={50} size="md" />
                <ProgressIndicator type="circular" value={75} size="lg" />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Skeleton */}
      <div>
        <SectionHeader title="Skeleton" />
        <Card className="p-6">
          <div className="space-y-3">
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="rectangular" width="100%" height={100} />
            <div className="flex gap-4">
              <Skeleton variant="circular" width={40} height={40} />
              <div className="flex-1">
                <Skeleton variant="text" width="40%" />
                <Skeleton variant="text" width="80%" />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Backdrop */}
      <div>
        <SectionHeader title="Backdrop" />
        <Card className="p-6">
          <Button variant="outlined" onClick={() => setBackdropOpen(true)}>
            Show Backdrop
          </Button>
          <Backdrop
            open={backdropOpen}
            onClick={() => setBackdropOpen(false)}
            sx={{ zIndex: 9999 }}
          >
            <CircularProgress type="circular" size="lg" color="primary" />
          </Backdrop>
        </Card>
      </div>
    </div>
  );
};

export default FeedbackPreview;
