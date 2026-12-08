import DeleteButton from '@/components/common/DeleteButton/DeleteButton';
import React from 'react';
import { Link } from 'react-router-dom';

const ConnectionDetail: React.FC = () => {
  const options: string[] = ['Select', 'Option1', 'Option2', 'Option3'];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-gray-200 h-[52px] px-7 py-4 bg-[--md-sys-color-surface]">
        <div className="flex items-center">
          <div className="mr-4">
            <Link
              to="/connections/list"
              className="flex items-center justify-center w-10 h-10 rounded-full border border-gray-200"
            >
              <span className="material-icons text-gray-500">arrow_back</span>
            </Link>
          </div>
          <div>
            <div className="font-medium text-xs leading-[18px] text-gray-900">
              Connections / <span>View Connection</span>
            </div>
            <div className="flex items-center text-xl font-semibold">
              Connection Details
            </div>
          </div>
        </div>
        <div>
          <Link
            to="/connections/create"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-[--md-sys-color-on-surface] rounded-md font-medium"
          >
            <span className="material-icons mr-1 text-[--md-sys-color-on-surface] text-base">
              edit
            </span>
            Edit
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 pt-6 pb-0 w-[calc(100%-48px)] mb-5">
        {/* Section Header */}
        <div className="flex justify-between items-center h-[80px] px-5 bg-[--md-sys-color-surface] border border-gray-200 border-b-0 rounded-t-md">
          <div className="flex">
            <div className="flex gap-[15px]">
              <div className="text-lg font-semibold">Connection Details</div>
            </div>
          </div>
        </div>

        {/* Main Form Container */}
        <div className="flex bg-[--md-sys-color-surface] border border-gray-200 min-h-[600px] rounded-b-none">
          <div className="w-full py-2.5">
            {/* Connection Name & Partner */}
            <div className="flex w-full">
              <div className="w-1/3">
                <div className="px-5 pt-5">
                  <div className="mb-1">
                    <label className="text-sm font-medium leading-5 text-gray-500">
                      Connection Name *
                    </label>
                  </div>
                  <label className="font-medium text-base leading-6 text-gray-900 pb-2.5 block">
                    Connection 123
                  </label>
                </div>
              </div>
              <div className="w-1/3">
                <div className="px-5 pt-5">
                  <div className="mb-1">
                    <label className="text-sm font-medium leading-5 text-gray-500">
                      Partner *
                    </label>
                  </div>
                  <label className="font-medium text-base leading-6 text-gray-900 pb-2.5 block">
                    Hertz
                  </label>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="flex w-full">
              <div className="w-2/3">
                <div className="px-5 pt-5">
                  <div className="mb-1">
                    <label className="text-sm font-medium leading-5 text-gray-500">
                      Description *
                    </label>
                  </div>
                  <label className="font-medium text-base leading-6 text-gray-900 pb-2.5 block">
                    This is an example description that is exceptionally long
                    and keeps going no matter what you keep typing
                  </label>
                </div>
              </div>
            </div>

            {/* Connection Type & URL */}
            <div className="flex w-full">
              <div className="w-1/3">
                <div className="px-5 pt-5">
                  <div className="mb-1">
                    <label className="text-sm font-medium leading-5 text-gray-500">
                      Connection Type *
                    </label>
                  </div>
                  <label className="font-medium text-base leading-6 text-gray-900 pb-2.5 block">
                    AWS S3
                  </label>
                </div>
              </div>
              <div className="w-2/3">
                <div className="px-5 pt-5">
                  <div className="mb-1">
                    <label className="text-sm font-medium leading-5 text-gray-500">
                      URL *
                    </label>
                  </div>
                  <label className="font-medium text-base leading-6 text-gray-900 pb-2.5 block">
                    s3://abc.com
                  </label>
                </div>
              </div>
            </div>

            {/* Access Key & Secret */}
            <div className="flex w-full">
              <div className="w-1/3">
                <div className="px-5 pt-5">
                  <div className="mb-1">
                    <label className="text-sm font-medium leading-5 text-gray-500">
                      Access Key ID *
                    </label>
                  </div>
                  <label className="font-medium text-base leading-6 text-gray-900 pb-2.5 block">
                    ASIA25ZZONFD2DMRGH5Z
                  </label>
                </div>
              </div>
              <div className="w-2/3">
                <div className="px-5 pt-5">
                  <div className="mb-1">
                    <label className="text-sm font-medium leading-5 text-gray-500">
                      Secret Access Key *
                    </label>
                  </div>
                  <label className="font-medium text-base leading-6 text-gray-900 pb-2.5 block">
                    twTeMQsc6EXSw/qM9wafUTRM7bJDpusLCYtH8G3H
                  </label>
                </div>
              </div>
            </div>

            {/* Region */}
            <div className="flex w-full">
              <div className="w-1/3">
                <div className="px-5 pt-5">
                  <div className="mb-1">
                    <label className="text-sm font-medium leading-5 text-gray-500">
                      Region *
                    </label>
                  </div>
                  <label className="font-medium text-base leading-6 text-gray-900 pb-2.5 block">
                    Example Region here
                  </label>
                </div>
              </div>
            </div>

            {/* Encryption Section */}
            <div className="w-full">
              <div className="border-t border-gray-200 text-gray-900 text-base font-semibold leading-6 mt-[22px] pt-8 pb-1 px-5 flex items-center">
                <span className="material-icons w-6 h-6 mr-1">lock</span>
                Encryption
              </div>
              <div className="flex w-full">
                <div className="w-1/3">
                  <div className="px-5 pt-5">
                    <div className="mb-1">
                      <label className="text-sm font-medium leading-5 text-gray-500">
                        Encryption Algorithm *
                      </label>
                    </div>
                    <label className="font-medium text-base leading-6 text-gray-900 pb-2.5 block">
                      Algorithm123
                    </label>
                  </div>
                </div>
                <div className="w-2/3">
                  <div className="px-5 pt-5">
                    <div className="mb-1">
                      <label className="text-sm font-medium leading-5 text-gray-500">
                        Encryption Key *
                      </label>
                    </div>
                    <label className="font-medium text-base leading-6 text-gray-900 pb-2.5 block">
                      file123
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Compression Section */}
            <div className="w-full">
              <div className="border-t border-gray-200 text-gray-900 text-base font-semibold leading-6 mt-[22px] pt-8 pb-1 px-5 flex items-center">
                <span className="material-icons w-6 h-6 mr-1">compress</span>
                Compression
              </div>
              <div className="flex w-full">
                <div className="w-1/3">
                  <div className="px-5 pt-5">
                    <div className="mb-1">
                      <label className="text-sm font-medium leading-5 text-gray-500">
                        Compression Algorithm *
                      </label>
                    </div>
                    <label className="font-medium text-base leading-6 text-gray-900 pb-2.5 block">
                      Algorithm123
                    </label>
                  </div>
                </div>
                <div className="w-2/3">
                  <div className="px-5 pt-5">
                    <div className="mb-1">
                      <label className="text-sm font-medium leading-5 text-gray-500">
                        Compression Level *
                      </label>
                    </div>
                    <label className="font-medium text-base leading-6 text-gray-900 pb-2.5 block">
                      3
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Button */}
        <DeleteButton />
      </div>
    </div>
  );
};

export default ConnectionDetail;
