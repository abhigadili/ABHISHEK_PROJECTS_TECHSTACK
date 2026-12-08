import React, { useEffect } from 'react';
import { useRunHistoryDialog } from './useRunHistoryDialog';
import { Copy, Download, X } from 'lucide-react';
import { Button } from '@lm-org/rds';

interface RunHistoryDialogProps {
  data: any;
  onClose: () => void;
}

const RunHistoryDialog: React.FC<RunHistoryDialogProps> = ({
  data,
  onClose,
}) => {
  const {
    config,
    loadConfig,
    getValue,
    copyValue,
    downloadFile,
    disCondBased,
  } = useRunHistoryDialog(data);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  return (
    <div className="bg-[--md-sys-color-surface] rounded-lg shadow-lg max-w-xl w-full">
      {/* Header */}
      <div className="flex justify-between items-center px-6 py-4">
        <h2 className="text-xl text-gray-900">
          Integration Details
        </h2>
        <Button onClick={onClose} size="icon">
          <X />
        </Button>
      </div>

      {/* Content */}
      <div className="px-6 py-5 mb-2">
        <div className="space-y-2">
          {config.data?.map((element: any, index: number) => (
            <div key={index} className="flex justify-between items-start">
              <div className="flex-1">
                <div className="mb-1">
                  <label className="text-sm text-gray-500 font-medium">
                    {element.label}
                  </label>
                </div>
                <div
                  className="text-gray-800 truncate max-w-sm font-semibold"
                  title={getValue(element)}
                >
                  {getValue(element)}
                </div>
              </div>

              {/* Fixed width container for action buttons to ensure consistent alignment */}
              <div className="flex items-center justify-start ml-2 min-w-[80px]">
                <Button
                  onClick={() => copyValue(getValue(element), element)}
                  disabled={element.type === 'file' && !disCondBased(element)}
                  size="icon"
                >
                  <Copy />
                </Button>

                {element.type === 'file' && (
                  <Button
                    onClick={() => downloadFile(getValue(element), element)}
                    disabled={!disCondBased(element)}
                    size="icon"
                  >
                    <Download />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-end px-6 py-4">
        <Button onClick={onClose}>Ok</Button>
      </div>
    </div>
  );
};

export default RunHistoryDialog;
