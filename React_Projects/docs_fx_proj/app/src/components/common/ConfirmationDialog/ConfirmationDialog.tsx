import React, { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogActions } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import RadioGroup from '@mui/material/RadioGroup';
import Radio from '@mui/material/Radio';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import UploadIcon from '@mui/icons-material/Upload';
import { Check, Minus } from 'lucide-react';

interface Field {
  field: string;
  value: string;
  css?: string;
}

interface ErrorValue {
  statusCode: string;
  errorCode: string;
  connection: string;
}

interface ErrorOption {
  value: ErrorValue;
}

interface DialogData {
  schema?: string;
  content?: any;
  getInput?: boolean;
  type?: string;
  listView?: boolean;
  arrayList?: string[];
  formView?: boolean;
  data?: any;
  disableCancelButton?: boolean;
  cancelButton?: string;
  confirmButton?: string;
  header?: string;
  inputType?: string;
  placeHolder?: string;
  slideToggle?: boolean;
  slideToggleContent?: string;
  textBlock?: string;
  dialogType?: string;
  confirmationButton?: string;
  message?: string;
  confirmation?: (data: any) => void;
  confirmationWithData?: (data: any, inputData: any, isToggleActive: boolean) => void;
}

interface ConfirmationDialogProps {
  open: boolean;
  onClose: () => void;
  data: DialogData;
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({ open, onClose, data }) => {
  const [inputData, setInputData] = useState<any>(null);
  const [fileSelected, setFileSelected] = useState<boolean>(false);
  const [isToggleActive, setIsToggleActive] = useState<boolean>(false);
  const [confirmationButton, setConfirmationButton] = useState<string>('Copy');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileNameInputRef = useRef<HTMLInputElement>(null);

  const dialogTypes = ['testFile'];

  useEffect(() => {
    if (data?.data?.name) {
      setInputData(`${data.data.name} - copy`);
    } else {
      setInputData('');
    }

    if (data?.confirmationButton) {
      setConfirmationButton(data.confirmationButton);
    }
  }, [data]);

  const confirmation = () => {
    if (data.confirmation && typeof data.confirmation === 'function') {
      data.confirmation(data.data);
    }
  };

  const confirmationWithData = () => {
    if (data.confirmationWithData && typeof data.confirmationWithData === 'function') {
      data.confirmationWithData(data.data, inputData, isToggleActive);
    }
  };

  const onFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setInputData(event.target.files[0]);
      if (fileNameInputRef.current) {
        fileNameInputRef.current.value = event.target.files[0].name;
      }
      setFileSelected(true);
    }
  };

  const getButtonClass = () => {
    if (!inputData && dialogTypes.includes(data.dialogType || '')) {
      return "px-3.5 py-2.5 rounded font-medium text-xs leading-5 text-white bg-[#0b4a87] border border-[#0b4a87] cursor-not-allowed opacity-50";
    }
    return "px-3.5 py-2.5 rounded font-medium text-xs leading-5 text-white bg-[#0b4a87] border border-[#0b4a87]";
  };

  const cssStringToObject = (cssString: string) => {
    return cssString.split(';').reduce((acc: any, style) => {
      let [property, value] = style.split(':');
      if (!property || !value) return acc;

      property = property.trim().replace(/-([a-z])/g, (_, char) => char.toUpperCase());
      value = value.trim();
      acc[property] = value;
      return acc;
    }, {});
  }

  return (
    <>
      <div className="p-0 px-1">
        <div className="delete-modal">
          {!data?.getInput ? (
            <div>
              <div className="flex justify-between items-center pt-6">
                <div className="title w-[500px]"><strong>{data?.schema}</strong></div>
                <div className="cursor-pointer" onClick={() => onClose()}>
                  <CloseIcon />
                </div>
              </div>

              {!data?.type && (
                <div className="font-normal text-sm leading-6 text-[#1d2939] py-4"
                  dangerouslySetInnerHTML={{ __html: data?.content || '' }}>
                </div>
              )}

              {data?.listView && (
                <div className="font-normal text-sm leading-6 text-[#1d2939] py-4">
                  {data?.arrayList?.map((list, index) => (
                    <div key={index} className="ml-4">
                      {list !== '...' && <span>&bull;</span>} {list}
                    </div>
                  ))}
                </div>
              )}

              {data?.formView && (
                <div className="font-normal text-sm leading-6 text-[#1d2939] py-4">
                  {data?.data?.map((row: any[], rowIndex: number) => (
                    <div key={rowIndex} className="flex mb-4">
                      {row.map((field: Field, fieldIndex: number) => (
                        <div
                          key={fieldIndex}
                          className={`${fieldIndex === 0 ? 'w-[45%]' : 'w-[55%]'} ${row.length === 1 ? 'w-full' : ''}`}
                        >
                          <div className="font-bold">{field.field}</div>
                          <div style={field.css ? cssStringToObject(field.css) : {}}>
                            {field.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}

              {data?.type === 'errorDialog' && (
                <div className="font-normal text-sm leading-6 text-[#1d2939] py-4">
                  {data?.content?.map((option: ErrorOption, index: number) => (
                    <div key={index} className="text-[#912018]">
                      <span className="font-bold">
                        Error {option.value?.statusCode}: {option.value?.errorCode}
                      </span>
                      <br />
                      {option.value?.connection}
                    </div>
                  ))}
                </div>
              )}

              {data?.type === 'successDialog' && (
                <div className="font-normal text-sm leading-6 text-[#1d2939] py-4">
                  {data?.message}
                </div>
              )}

              <div className="flex justify-end py-1 pb-6">
                <div className="flex">
                  {!data?.disableCancelButton && (
                    <button
                      onClick={() => onClose()}
                      className="px-3.5 py-2.5 rounded font-medium text-xs leading-5 text-[#344054] bg-white border border-[#d0d5dd] mr-3 w-[90px]"
                    >
                      {data?.cancelButton}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      confirmation();
                      onClose();
                    }}
                    className="px-3.5 py-2.5 rounded font-medium text-xs leading-5 text-white bg-[#0b4a87] border border-[#0b4a87]"
                    autoFocus
                  >
                    {data?.confirmButton}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex justify-between items-center pt-6">
                <div className="title">{data?.header}</div>
                <div className="cursor-pointer" onClick={() => onClose()}>
                  <CloseIcon />
                </div>
              </div>

              <div className="font-normal text-sm leading-6 text-[#1d2939] py-4">
                <div>
                  {data?.inputType === 'text' && (
                    <div>
                      <div className="mb-2">
                        <label className="font-medium">Name *</label>
                      </div>
                      <FormControl variant="outlined" fullWidth>
                        <OutlinedInput
                          placeholder="Enter Name"
                          value={inputData || ''}
                          onChange={(e) => setInputData(e.target.value)}
                        />
                      </FormControl>
                    </div>
                  )}

                  {data?.inputType === 'file' && (
                    <div>
                      <FormControl variant="outlined" fullWidth>
                        <div
                          className="flex items-center cursor-pointer"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <OutlinedInput
                            placeholder={data?.placeHolder || ''}
                            type="text"
                            inputRef={fileNameInputRef}
                            endAdornment={<UploadIcon className="mr-2" />}
                            className="w-full"
                          />
                          <input
                            type="file"
                            hidden
                            ref={fileInputRef}
                            onChange={onFileSelected}
                          />
                        </div>
                      </FormControl>
                      {/* {data?.slideToggle && fileSelected && (
                      <div className="mt-4">
                        <Switch
                          checked={isToggleActive}
                          onChange={(e) => setIsToggleActive(e.target.checked)}
                          color="primary"
                        />
                        <span>{data?.slideToggleContent}</span>
                      </div>
                    )} */}

                      {data?.slideToggle && fileSelected && (
                        <div className="mt-4 flex items-center space-x-2">
                          <span className="text-sm text-gray-700">
                            {data?.slideToggleContent}
                          </span>
                          <button
                            onClick={() => setIsToggleActive(!isToggleActive)}
                            className={`relative inline-flex h-3 w-[35px] items-center rounded-full transition-colors duration-300 ${isToggleActive ? 'bg-[#9ac2e7]' : 'bg-gray-300'
                              }`}
                          >
                            <span
                              className={`inline-block h-5 w-5 transform rounded-full shadow-md transition-transform duration-300 flex items-center justify-center ${isToggleActive ? 'translate-x-4 bg-[#67a0d8]' : 'translate-x-0 bg-black'
                                }`}
                            >
                              {isToggleActive ? (
                                <Check className="w-3 h-3 text-white" />
                              ) : (
                                <Minus className="w-3 h-3 text-white" />
                              )}
                            </span>
                          </button>
                        </div>
                      )}

                    </div>
                  )}

                  {data?.inputType === 'switch' && (
                    <div>
                      {data?.textBlock && (
                        <div
                          className="font-medium text-[15px] mb-3"
                          dangerouslySetInnerHTML={{ __html: data?.textBlock }}
                        />
                      )}
                      <RadioGroup
                        aria-label="options"
                        value={data?.data?.hardDelete}
                        onChange={(e) => {
                          if (data?.data) {
                            data.data.hardDelete = e.target.value;
                          }
                        }}
                      >
                        {data?.content?.map((value: any, index: number) => (
                          <FormControlLabel
                            key={index}
                            value={value.value}
                            control={<Radio color="primary" />}
                            label={value.key}
                            className="ml-2"
                          />
                        ))}
                      </RadioGroup>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end py-1 pb-6">
                <div className="flex">
                  <button
                    onClick={() => onClose()}
                    className="px-3.5 py-2.5 rounded font-medium text-xs leading-5 text-[#344054] bg-white border border-[#d0d5dd] mr-3 w-[90px]"
                  >
                    Cancel
                  </button>
                  <button
                    className={getButtonClass()}
                    onClick={() => {
                      confirmationWithData();
                      onClose();
                    }}
                    disabled={!inputData && data?.dialogType === 'testFile'}
                    autoFocus
                  >
                    {confirmationButton}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ConfirmationDialog;