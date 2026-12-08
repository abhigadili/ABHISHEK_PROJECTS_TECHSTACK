import React, { useState, useEffect, useRef, FC } from 'react';
import { FiSearch, FiPlus } from 'react-icons/fi';
import DynamicTable from '@/components/common/DynamicTable/DynamicTable';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import CreateEditDependency from './CreateEditDependency';

interface Dependency {
  name: string;
  type: string;
  list: string[];
  status?: string;
}

interface Integration {
  id: string;
  name: string;
}

interface HandlerFunctions {
  edit?: (row: Dependency) => void;
  delete?: (row: Dependency, rowNum: number) => void;
  getEnumsByType?: (type: string) => { label: string; value: string }[];
  handleIsModifiedChange?: (modified: boolean) => void;
}

interface DependenciesPropertiesProps {
  data?: Dependency[];
  handlers: HandlerFunctions;
  integrations?: Integration[];
  isView?: boolean;
  dataChange: (data: Dependency[]) => void;
}

const DependenciesProperties: FC<DependenciesPropertiesProps> = ({
  data = [],
  handlers,
  integrations = [],
  isView = false,
  dataChange,
}) => {
  const [innerData, setInnerData] = useState<Dependency[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [listData, setListData] = useState<Dependency[]>([]);
  const [dataCollection, setDataCollection] = useState<Dependency[]>([]);
  const [searchedValue, setSearchedValue] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentRow, setCurrentRow] = useState<Dependency | null>(null);
  const [mappedIntegrations, setMappedIntegrations] = useState<Integration[]>([]);

  const sortRef = useRef(null);
  const uiConfigService = useUiConfig();

  const handler: HandlerFunctions = {
    edit: handleEdit,
    delete: handleDelete,
  };

  useEffect(() => {
    const initializeComponent = async () => {
      const mappedInts: any[] = integrations.map((i) => ({
        name: i.name,
        id: i.id,
      }));
      setMappedIntegrations(mappedInts);

      const configData = await uiConfigService.getListViewConfig('dependencies') || {};
      setConfig(configData);

      setInnerData([...data]);
      setInitialData(data, mappedInts);
    };

    initializeComponent();
  }, []);

  useEffect(() => {
    setInnerData([...data]);
    if (mappedIntegrations.length) {
      setInitialData(data, mappedIntegrations);
    }
  }, [data]);

  function setInitialData(dataToProcess: Dependency[] = [], ints = mappedIntegrations) {
    const temp = dataToProcess.map((d) => {
      const list = ints.filter((i: any) => d.list.includes(i.id)).map((i) => i.name);
      return { ...d, list };
    });
    setListData(temp);
    setDataCollection([...temp]);
  }

  function announceSortChange(sortState: any) {
    console.log(`Sorted ${sortState.direction ? sortState.direction + 'ending' : 'cleared'}`);
  }

  function openDialog(row: Dependency | null = null) {
    setCurrentRow(row);
    setDialogOpen(true);
  }

  function closeDialog(result: Dependency | null) {
    setDialogOpen(false);

    if (result) {
      if (currentRow) {
        const newData = innerData.map((dependency) =>
          dependency.name === currentRow.name ? result : dependency
        );
        updateData(newData);
      } else {
        const newData = [...innerData, result];
        updateData(newData);
      }
    }

    setCurrentRow(null);
  }

  function create() {
    setCurrentRow(null);
    setDialogOpen(true);
  }

  function updateData(newData: Dependency[]) {
    setInnerData(newData);
    dataChange(newData);
    setInitialData(newData);
  }

  function handleEdit(row: Dependency) {
    const editRow = { ...row };
    const found = innerData.find(
      (d) =>
        d.name === row.name &&
        d.type === row.type &&
        d.list.length === row.list.length
    );

    if (found && found.list) {
      editRow.list = [...found.list];
    }

    setCurrentRow(editRow);
    setDialogOpen(true);
  }

  function handleDelete(row: Dependency, rowNum: number) {
    const index = innerData.findIndex((dependency, ind) => {
      if (!dependency.name && !row.name) {
        return ind === rowNum;
      }
      return dependency.name === row.name;
    });

    if (index > -1) {
      const newData = [
        ...innerData.slice(0, index),
        ...innerData.slice(index + 1),
      ];
      setInnerData(newData);
      dataChange(newData);
      setInitialData(newData);
    }
  }

  function getClassName(statusParam: string) {
    return `status-${statusParam.toLowerCase()}`;
  }

  function getString(input: string) {
    return `${
      input.charAt(0).toUpperCase() + input.slice(1).replace('_', ' ')
    }`;
  }

  function transform(value: Set<any> | any[]) {
    return Array.from(value);
  }

  function normalField(item: string) {
    return !actionField(item) && !statusField(item);
  }

  function actionField(item: string) {
    return item === 'actions';
  }

  function statusField(item: string) {
    return item === 'status';
  }

  function formatLabel(totalMinutes?: number) {
    if (totalMinutes) {
      if (totalMinutes > 60) {
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        return `${hours} hr ${minutes} min`;
      } else {
        return totalMinutes === 60 ? `${totalMinutes} hr` : `${totalMinutes} min`;
      }
    }
    return '';
  }

  function onSearchInputValueChange(event: React.ChangeEvent<HTMLInputElement>) {
    const value = event.target.value.toLowerCase();
    setSearchedValue(value);

    if (value.length) {
      const filtered = dataCollection.filter(
        (el) => el.name?.toLowerCase().includes(value)
      );
      setListData(filtered);
    } else {
      setListData([...dataCollection]);
    }
  }

  return (
    <div className="w-full">
      <div className="border-b border-gray-200 px-6 py-4">
        <div className="text-base font-semibold text-gray-900">
          <p className="text-base font-semibold text-gray-900">Dependencies</p>
        </div>
      </div>

      <div className="p-3.5">
        <div className="mx-3 border border-gray-200 rounded">
          <div className="flex justify-between items-center p-4 border-b border-gray-200">
            <div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiSearch className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="search"
                  className="block w-[370px] pl-10 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Search by Dependency Name"
                  onChange={onSearchInputValueChange}
                  value={searchedValue}
                />
              </div>
            </div>

            {!isView && (
              <button
                className="bg-[#0b4a87] hover:bg-[#093a6b] text-white px-4 py-2 rounded flex items-center"
                onClick={create}
              >
                <FiPlus className="mr-2 h-4 w-4" />
                Create New
              </button>
            )}
          </div>

          <div className="w-full overflow-x-auto">
            {config && (
              <DynamicTable
                config={config}
                data={listData}
                isView={isView}
                handlers={handler}
              />
            )}
          </div>
        </div>
      </div>

      {dialogOpen && (
        <CreateEditDependency
          open={dialogOpen}
          onClose={closeDialog}
          data={{
            row: currentRow,
            handlers: handlers,
            integrations: mappedIntegrations,
          }}
        />
      )}
    </div>
  );
};

export default DependenciesProperties;
