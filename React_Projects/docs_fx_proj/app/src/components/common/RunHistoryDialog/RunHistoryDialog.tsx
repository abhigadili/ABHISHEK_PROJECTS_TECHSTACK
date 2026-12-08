import React, { useEffect } from 'react';
import { useRunHistoryDialog } from './useRunHistoryDialog';
import { Copy, Download, X } from 'lucide-react';

interface RunHistoryDialogProps {
  data: any;
  onClose: () => void;
}

const RunHistoryDialog: React.FC<RunHistoryDialogProps> = ({ data, onClose }) => {
  const { config, loadConfig, getValue, copyValue, downloadFile, disCondBased } = useRunHistoryDialog(data);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  return (
    <div className="bg-white rounded-lg shadow-lg max-w-xl w-full">
      {/* Header */}
      <div className="flex justify-between items-center px-6 py-4">
        <h2 className="text-xl font-semibold text-gray-900">Integration Details</h2>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Content */}
      <div className="px-6 py-5 mb-2">
        <div className="space-y-2">
          {config.data?.map((element: any, index: number) => (
            <div key={index} className="flex justify-between items-start">
              <div className="flex-1">
                <div className="mb-1">
                  <label className="text-sm text-gray-500 font-medium">{element.label}</label>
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
                <button
                  onClick={() => copyValue(getValue(element), element)}
                  disabled={element.type === 'file' && !disCondBased(element)}
                  className={`p-2 rounded-md ${
                    element.type === 'file' && !disCondBased(element) 
                      ? 'text-gray-300 cursor-not-allowed' 
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Copy className={`h-5 w-5 ${element.type === 'file' && !disCondBased(element) ? 'text-gray-300' : 'text-gray-800'}`} />
                </button>
                
                {element.type === 'file' && (
                  <button
                    onClick={() => downloadFile(getValue(element), element)}
                    disabled={!disCondBased(element)}
                    className={`p-2 rounded-md ${
                      !disCondBased(element) 
                        ? 'text-gray-300 cursor-not-allowed' 
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Download className={`h-5 w-5 ${!disCondBased(element) ? 'text-gray-300' : 'text-gray-800'}`} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-end px-6 py-4">
        <button
          onClick={onClose}
          className="px-6 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Ok
        </button>
      </div>
    </div>
  );
};

export default RunHistoryDialog;