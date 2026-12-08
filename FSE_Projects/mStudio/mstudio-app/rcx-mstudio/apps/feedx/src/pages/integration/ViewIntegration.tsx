import React, { useState, useEffect } from 'react';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import { FiArrowLeft, FiEdit } from 'react-icons/fi';
import FormHeader from './common/FormHeader';
import IntegrationPropertiesMenu from './common/IntegrationPropertiesMenu';
import DeleteButton from '@/components/common/DeleteButton/DeleteButton';

const ViewIntegrationComponent = () => {
  const [options] = useState(['Option 1', 'Option 2', 'Option 3']);
  const [showProperties, setShowProperties] = useState(
    'integration_properties'
  );
  const [menuCallback, setMenuCallback] = useState(() => {});
  const navigate = useAppNavigate();

  const headerData = {
    headerName: 'Integration',
    status: 'Published',
    lastUpdateBy: 'John Doe',
    date: '09 Apr 2023',
    time: '8:15 am',
  };

  useEffect(() => {
    setMenuCallback(() => onMenuClick);
  }, []);

  const onMenuClick = (value: any) => {
    setShowProperties(value);
  };

  const goBack = () => {
    navigate('/integrations/list');
  };

  return (
    <div className="integration-view-template">
      {/* Header Container */}
      <div className="flex justify-between items-center h-[52px] px-7 py-[15px] border-b border-gray-200 bg-[--md-sys-color-surface]">
        <div className="flex items-center">
          <div>
            <button
              onClick={goBack}
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center mr-4 cursor-pointer"
            >
              <FiArrowLeft className="text-gray-700" />
            </button>
          </div>
          <div>
            <div className="text-sm font-medium text-gray-900">
              Integration / <span>Integration Details</span>
            </div>
            <div className="text-xl font-semibold flex items-center">
              Integration 123
            </div>
          </div>
        </div>
        <div>
          <button
            className="bg-orange-500 text-white px-4 py-2 rounded flex items-center"
            aria-label="Edit"
          >
            <FiEdit className="mr-1" />
            Edit
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <FormHeader headerData={headerData} />

        <div className="flex rounded-b">
          {/* Left Panel */}
          <div className="w-[262px] border border-gray-200 border-r-0 rounded-bl-md bg-[--md-sys-color-surface]">
            <IntegrationPropertiesMenu
              onMenuClick={() => {
                menuCallback;
              }}
              properties={{}}
              isvalidForm={true}
              isView={true}
              validateForm={() => {}}
            />
          </div>

          {/* Right Panel */}
          <div className="w-[calc(100%-262px)] border border-gray-200 rounded-br-md bg-[--md-sys-color-surface]">
            <div>
              <div className="form">
                <div className="border-b border-gray-200 mx-8 py-4 flex">
                  <div className="self-start">
                    <div className="text-base font-semibold text-gray-900">
                      <p className="tproperties">Integration Properties</p>
                    </div>
                  </div>
                </div>

                <div className="p-3.5">
                  <div className="flex w-full">
                    <div className="w-1/2">
                      <div className="p-5 pt-5">
                        <div className="mb-1">
                          <label className="text-sm font-medium text-gray-600">
                            Name *
                          </label>
                        </div>
                        <span className="text-base font-medium text-gray-900 pb-2.5 block">
                          Integration 123
                        </span>
                      </div>
                    </div>
                    <div className="w-1/2">
                      <div className="p-5 pt-5">
                        <div className="mb-1">
                          <label className="text-sm font-medium text-gray-600">
                            Partner *
                          </label>
                        </div>
                        <span className="text-base font-medium text-gray-900 pb-2.5 block">
                          Hertz
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex w-full">
                    <div className="w-1/2">
                      <div className="p-5 pt-5">
                        <div className="mb-1">
                          <label className="text-sm font-medium text-gray-600">
                            Template *
                          </label>
                        </div>
                        <span className="text-base font-medium text-gray-900 pb-2.5 block">
                          Template 123
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex w-full">
                    <div className="w-full">
                      <div className="p-5 pt-5">
                        <div className="mb-1">
                          <label className="text-sm font-medium text-gray-600">
                            Description
                          </label>
                        </div>
                        <span className="text-base font-medium text-gray-900 pb-2.5 block">
                          This is Description for the integration
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex w-full">
                    <div className="w-1/2">
                      <div className="p-5 pt-5">
                        <div className="mb-1">
                          <label className="text-sm font-medium text-gray-600">
                            Error Map *
                          </label>
                        </div>
                        <span className="text-base font-medium text-gray-900 pb-2.5 block">
                          Error Map 1
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DeleteButton />
      </div>
    </div>
  );
};

export default ViewIntegrationComponent;
