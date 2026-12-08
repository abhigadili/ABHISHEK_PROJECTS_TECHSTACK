import { toast } from 'react-toastify';
import { IoMdClose } from 'react-icons/io';

const CloseButton = ({ closeToast }) => (
  <button
    onClick={closeToast}
    className="flex items-center justify-center p-1.5 rounded-full hover:bg-white/20 transition-colors duration-200"
  >
    <IoMdClose size={20} />
  </button>
);

const commonConfig = {
  position: "bottom-center",
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  theme: "colored",
  hideProgressBar: true,
  closeButton: CloseButton,
  className: "rounded-lg shadow-xl",
  progressClassName: "bg-white/30",
  bodyClassName: "font-medium text-sm py-1 px-1"
};

export const showToast = {
  success: (message) => {
    toast.dismiss();
    toast.success(message, {
      ...commonConfig,
      autoClose: 3000,
      style: {
        background: '#0B8A6C',
        color: '#FFFFFF',
        borderRadius: '10px',
        padding: '14px 28px',
        minWidth: '380px',
        maxWidth: '90vw',
        boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)'
      },
      progressStyle: {
        background: '#059669',
        height: '4px'
      },
    });
  },

  error: (message) => {
    toast.dismiss();
    toast.error(message, {
      ...commonConfig,
      autoClose: false,
      style: {
        background: '#D44145',
        color: '#FFFFFF',
        borderRadius: '10px',
        padding: '14px 28px',
        minWidth: '380px',
        maxWidth: '90vw',
        boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)'
      },
      progressStyle: {
        background: '#DC2626',
        height: '4px'
      },
    });
  },

  info: (message) => {
    toast.dismiss();
    toast.info(message, {
      ...commonConfig,
      autoClose: 3000,
      style: {
        background: '#2E5CBA',
        color: '#FFFFFF',
        borderRadius: '10px',
        padding: '14px 28px',
        minWidth: '380px',
        maxWidth: '90vw',
        boxShadow: '0 4px 12px rgba(59, 130, 246, 0.2)'
      },
      progressStyle: {
        background: '#2563EB',
        height: '4px'
      },
    });
  }
};