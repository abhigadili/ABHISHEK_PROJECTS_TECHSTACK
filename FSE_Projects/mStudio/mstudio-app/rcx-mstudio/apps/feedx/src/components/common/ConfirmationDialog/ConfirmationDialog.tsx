import React, { useState, useRef, useEffect } from 'react';
import OutlinedInput from '@mui/material/OutlinedInput';
import FormControl from '@mui/material/FormControl';
import { Button, Switch, Radio } from '@lm-org/rds';
import { X, Info, Upload } from 'lucide-react';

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
  fileSize?: number;
  confirmation?: (data: any) => void;
  cancelAction?: () => void;
  confirmationWithData?: (
    data: any,
    inputData: any,
    isToggleActive: boolean
  ) => void;
}

interface ConfirmationDialogProps {
  open: boolean;
  onClose: (result?: any) => void;
  data: DialogData;
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  open,
  onClose,
  data,
}) => {
  const [inputData, setInputData] = useState<any>(null);
  const [fileSelected, setFileSelected] = useState<boolean>(false);
  const [isToggleActive, setIsToggleActive] = useState<boolean>(false);
  const [confirmationButton, setConfirmationButton] = useState<string>('Copy');
  const [selectedSwitchValue, setSelectedSwitchValue] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileNameInputRef = useRef<HTMLInputElement>(null);

  const dialogTypes = ['testFile'];
  useEffect(() => {
    if (data?.data?.name) {
      setInputData(`${data.data.name} - copy`);
    } else {
      setInputData('');
    }

    if (data?.confirmButton || data?.confirmationButton) {
      setConfirmationButton(data.confirmButton || data.confirmationButton || 'Copy');
    }

    // Initialize switch value when data changes
    if (data?.inputType === 'switch' && data?.data) {
      // Convert boolean to string for RadioGroup
      const initialValue = String(data.data.hardDelete ?? false);
      setSelectedSwitchValue(initialValue);
    }
  }, [data]);

  const confirmation = () => {
    if (data.confirmation && typeof data.confirmation === 'function') {
      data.confirmation(data.data);
    }
  };

  const confirmationWithData = () => {
    if (
      data.confirmationWithData &&
      typeof data.confirmationWithData === 'function'
    ) {
      // For switch type, convert string back to boolean and update data
      if (data?.inputType === 'switch' && data?.data) {
        data.data.hardDelete = selectedSwitchValue === 'true';
      }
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
      return 'px-3.5 py-2.5 rounded font-medium text-xs leading-5 text-[--md-sys-color-on-surface]  border border-[#0b4a87] cursor-not-allowed opacity-50';
    }
    return 'px-3.5 py-2.5 rounded font-medium text-xs leading-5 text-[--md-sys-color-on-surface] border border-[#0b4a87]';
  };

  const cssStringToObject = (cssString: string) => {
    if (!cssString || typeof cssString !== 'string') return {};
    
    return cssString.split(';').reduce((acc: any, style) => {
      const trimmedStyle = style.trim();
      if (!trimmedStyle) return acc;
      
      const colonIndex = trimmedStyle.indexOf(':');
      if (colonIndex === -1) return acc;
      
      let property = trimmedStyle.substring(0, colonIndex).trim();
      let value = trimmedStyle.substring(colonIndex + 1).trim();
      
      if (!property || !value) return acc;

      // Convert kebab-case to camelCase
      property = property.replace(/-([a-z])/g, (_, char) => char.toUpperCase());
      acc[property] = value;
      return acc;
    }, {});
  };

  return (
    <div className="p-0 px-1">
      <div className="delete-modal">
        {!data?.getInput ? (
          <div>
            <div className="flex justify-between items-center pt-2">
              <div className="title w-[500px]">
                <strong>{data?.schema}</strong>
              </div>
              <div className="cursor-pointer" onClick={() => onClose()}>
                <X />
              </div>
            </div>

            {!data?.type && (
              <div
                className="font-normal text-sm leading-6 text-[#1d2939] py-4 pb-4"
                dangerouslySetInnerHTML={{ __html: data?.content || '' }}
              ></div>
            )}

            {data?.listView && (
              <div className="font-normal text-sm leading-6 text-[#1d2939] py-4 pb-4">
                {data?.arrayList?.map((list, index) => (
                  <div key={index} className="ml-4">
                    {list !== '...' && <span>&bull;</span>} {list}
                  </div>
                ))}
              </div>
            )}

            {data?.formView && (
              <div className="font-normal text-sm leading-6 text-[#1d2939] py-4 pb-4">
                {data?.data?.map((row: any[], rowIndex: number) => (
                  <div key={rowIndex} className="flex mb-4">
                    {row.map((field: Field, fieldIndex: number) => (
                      <div
                        key={fieldIndex}
                        className={`${fieldIndex === 0 ? 'w-[45%]' : 'w-[55%]'
                          } ${row.length === 1 ? 'w-full' : ''}`}
                      >
                        <div className="font-bold">{field.field}</div>
                        <div
                          style={
                            field.css ? cssStringToObject(field.css) : {}
                          }
                        >
                          {field.value}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {data?.type === 'errorDialog' && (
              <div className="font-normal text-sm leading-6 text-[#1d2939] py-4 pb-4">
                {data?.content?.map((option: ErrorOption, index: number) => (
                  <div key={index} className="text-[#912018]">
                    <span className="font-bold">
                      Error {option.value?.statusCode}:{' '}
                      {option.value?.errorCode}
                    </span>
                    <br />
                    {option.value?.connection}
                  </div>
                ))}
              </div>
            )}

            {data?.type === 'successDialog' && (
              <div className="font-normal text-sm leading-6 text-[#1d2939] py-4 pb-4">
                {data?.message}
              </div>
            )}

            <div className="flex justify-end py-2">
              <div className="flex gap-4">
                {!data?.disableCancelButton && (
                  <Button
                    variant="outlined"
                    onClick={() => {
                      if (data?.cancelAction) {
                        data?.cancelAction();
                      }
                      onClose();
                    }}
                  >
                    {data?.cancelButton}
                  </Button>
                )}
                <Button
                  onClick={() => {
                    confirmation();
                    onClose(true);
                  }}
                  autoFocus
                >
                  {' '}
                  {data?.confirmButton}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center pt-2">
              <div className="title">{data?.header}</div>
              <Button size="icon" onClick={() => onClose()}>
                <X />
              </Button>
            </div>

            <div className="font-normal text-sm leading-6 text-[#1d2939] py-4 pb-4">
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
                        onChange={e => setInputData(e.target.value)}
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
                          endAdornment={<Upload className="mr-2" />}
                          className="w-full !cursor-pointer"
                        />
                        <input
                          type="file"
                          hidden
                          ref={fileInputRef}
                          onChange={onFileSelected}
                        />
                      </div>
                    </FormControl>
                    {data?.fileSize && (
                      <div className="mt-4 mb-2.5 text-[#667085] italic flex items-center text-xs">
                        <Info className="h-4 w-4 mr-1 text-[#667085]" />
                        <small>Maximum file size: {data.fileSize}</small>
                      </div>
                    )}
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
                        {/* Currently the Switch does not look UI ready so keeping the button as is, once it is up we can update it with below code */}
                        <Switch
                          id="test"
                          label=""
                          checked={isToggleActive}
                          onChange={() => setIsToggleActive(!isToggleActive)}
                        />
                        {/* <button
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
                          </button> */}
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
                    <div className="flex flex-col">
                      {data?.content?.map((value: any, index: number) => (
                        <div key={index} className="flex items-center mt-[-16px] first:mt-0">
                          <Radio
                            id={`switch-option-${index}`}
                            name="switch-options"
                            label={value.key}
                            value={String(value.value)}
                            checked={selectedSwitchValue === String(value.value)}
                            onChange={() => {
                              setSelectedSwitchValue(String(value.value));
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end py-2">
              <div className="flex gap-4">
                <Button variant="outlined" onClick={() => onClose()}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    confirmationWithData();
                    onClose(true);
                  }}
                  disabled={!inputData && data?.dialogType === 'testFile'}
                  autoFocus
                >
                  {confirmationButton}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConfirmationDialog;
