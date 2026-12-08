import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Typography,
  Button
} from '@lm-org/rds';
import { Add as AddIcon } from '@mui/icons-material';
import { saveAs } from 'file-saver';
import { useSidenav } from '../../../contexts/SidenavContext';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import DynamicForm from '../../../shared/layout/dynamic-form/DynamicForm';
import { useAlert, useFiles, useMemberAccount,  useUiConfig } from '@/hooks';

const FileUploads: React.FC = () => {
  const [config, setConfig] = useState<any>(null);
  const [data, setData] = useState<any[]>([]);
  const [showTable, setShowTable] = useState<boolean>(false);
  const [formRefKey, setFormRefKey] = useState<string>('');
  const [quickFolderFilters, setQuickFolderFilters] = useState<any[]>([]);
  const [currentFolderFilter, setCurrentFolderFilter] = useState<any>({});
  const [permissions, setPermissions] = useState<any>({});
  const [configurations, setConfigurations] = useState<any>({});
  const [tabName, setTabName] = useState<string>('File Uploads');
  const [permissionsLoaded, setPermissionsLoaded] = useState<boolean>(false);

  const { getListViewConfig, getChildConfig } = useUiConfig();
  const { getFiles, submitFile, downloadFile } = useFiles();
  const { userPermissions, getUserPermissions } = useMemberAccount();
  const { openSidenav, setSidenavContent } = useSidenav();
  const { errorAlert } = useAlert();

  const permsMap: Record<string, string> = {
    'Group Tier Force': 'MCP_GroupForceTier',
    'Group Rewards Points': 'MCP_GroupRP',
    'Group Tier Credits': 'MCP_GroupTC'
  };

  const fetchData = useCallback(async () => {
    if (!currentFolderFilter || !currentFolderFilter.name) {
      return;
    }
    let params = {
      source: 'incoming',
      type: currentFolderFilter.name
    };
    try {
      let incomingFiles: any = await getFiles(params);
      params.source = 'archive';
      let archiveFiles: any = await getFiles(params);
      incomingFiles = [...new Set([...incomingFiles, ...archiveFiles])];
      params.source = 'outgoing';
      let outgoingFiles: any = await getFiles(params);
      const processedData = incomingFiles.map((x: string) => {
        let obj: any = {};
        obj.fileName = x;
        let splitArray = x.split('_');
        let type = splitArray[1];
        obj.jobType = type;
        if (type !== 'GroupForceTier') {
          obj.siteId = splitArray[splitArray.length - 2];
        }
        obj.submissionDate = splitArray[splitArray.length - 1].split('.').shift() + 'Z';
        obj.respFileName = outgoingFiles.find((file: string) => file === x.slice(0, x.length - 4) + '-resp.csv');
        obj.status = 'Pending';
        if (obj.respFileName) {
          obj.status = 'Processed';
        }
        return obj;
      });
      setData(processedData);
    } catch (err: any) {
      setData([]);
      errorAlert(err.errorMessage || 'Error fetching the files');
    }
  }, [currentFolderFilter, getFiles, errorAlert]);

  const applyProgramFilter = useCallback((filter: any) => {
    setQuickFolderFilters(prev => prev.map(x => ({ ...x, active: false })));
    const updatedFilter = { ...filter, active: true };
    setCurrentFolderFilter(updatedFilter);
    setQuickFolderFilters(prev => prev.map(x => 
      x.name === filter.name ? updatedFilter : x
    ));
    fetchData();
  }, [fetchData]);

  const filterOptions = useCallback((options: any[]): any[] => {
    if (!permissionsLoaded) {
      return [];
    }
    if (!permissions || Object.keys(permissions).length === 0) {
      return [];
    }
    return options.filter(opt => permissions[permsMap[opt]] && permissions[permsMap[opt]].create);
  }, [permissions, permissionsLoaded]);

  const submitFileHandler = useCallback(async (data: any) => {
    let form = new FormData();
    form.append('file', data.file, data.file.name);
    form.append('fields', data.fileType);
    form.append('fields', data.property);
    return await submitFile(form);
  }, [submitFile]);

  const downloadFileHandler = useCallback(async (fileName: string) => {
    try {
      let fileData = await downloadFile({params: null, fileName: fileName});
      let blob = new Blob([fileData], {type: 'text/csv;charset=utf-8'});
      saveAs(blob, fileName);
    } catch (e: any) {
      errorAlert(e.errorMessage || 'Error downloading file');
    }
  }, [downloadFile, errorAlert]);

  const handlers = useMemo(() => ({
    fetchData,
    applyProgramFilter,
    submitFile: submitFileHandler,
    downloadFile: downloadFileHandler,
    filterOptions
  }), [
    fetchData,
    applyProgramFilter,
    submitFileHandler,
    downloadFileHandler,
    filterOptions
  ]);
  

  const openSideNav = useCallback((refKey: string) => {
    if (!permissionsLoaded) {
      errorAlert('Please wait while permissions are loading.');
      return;
    }
    setFormRefKey(refKey || '');
    setSidenavContent(
      <DynamicForm
        refKey={refKey}
        handlers={handlers}
      />
    );
    openSidenav();
  }, [setSidenavContent, openSidenav, handlers, permissionsLoaded]);

  useEffect(() => {
    const initialize = async () => {
      try {
        const listConfig = await getListViewConfig('file-uploads');
        const configs = await getChildConfig('file-uploads', 'configurations') || {};
        setConfigurations(configs);
        setTabName(configs.tabName || 'File Uploads');
        setConfig(listConfig);

        const perms = await getUserPermissions();
        setPermissions(perms || {});
        setPermissionsLoaded(true);

        if (listConfig && listConfig.quickFolderFilterNames) {
          const folderFilters: any[] = [];
          for (let filter of listConfig.quickFolderFilterNames) {
            if (perms[permsMap[filter]] && perms[permsMap[filter]].read) {
              folderFilters.push({name: filter, active: false});
            }
          }
          if (folderFilters.length > 0) {
            folderFilters[0].active = true;
            setCurrentFolderFilter(folderFilters[0]);
          }
          setQuickFolderFilters(folderFilters);
        }

        await fetchData();
        setShowTable(true);
      } catch (err: any) {
        setPermissionsLoaded(true);
        setShowTable(true);
        errorAlert(err.errorMessage || 'Error initializing file uploads');
      }
    };

    initialize();
  }, []);

  useEffect(() => {
    if (currentFolderFilter && currentFolderFilter.name) {
      fetchData();
    }
  }, [currentFolderFilter, fetchData]);

  return (
    <Box sx={{ ml: 5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography {...({ variant: "title-large", sx: { m: 0 } } as any)} className="host-large-title">File Uploads</Typography>
        {permissionsLoaded && permissions && permissions.MCP_FileUploads && permissions.MCP_FileUploads.create && (
          <Box sx={{ display: 'flex', gap: 2, mr: 2 }}>
            <Button
              variant="filled"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() => openSideNav('submit-file')}
            >
              Submit File
            </Button>
          </Box>
        )}
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {showTable && (
          <DynamicTable
            rows={data}
            config={config}
            handlers={handlers}
            quickFolderFilters={quickFolderFilters}
            currentFolderFilter={currentFolderFilter}
          />
        )}
      </Box>
    </Box>
  );
};

export default FileUploads;

