import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Button
} from '@lm-org/rds';
import { Add as AddIcon } from '@mui/icons-material';
import DialogBox from '../../../shared/layout/dialog-box/DialogBox';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import DynamicForm from '../../../shared/layout/dynamic-form/DynamicForm';
import Banner from '../../../shared/layout/banner/Banner';
import { useSidenav } from '../../../contexts/SidenavContext';
import { useMemberAccount, useMember, useUiConfig, useAlert, useProgram } from '@/hooks';

const Segments: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  const [ELEMENT_DATA, setELEMENT_DATA] = useState<any[]>([]);
  const [programChoosen, setProgramChoosen] = useState<string>('');
  const [currentFilter, setCurrentFilter] = useState<any>(null);
  const [quickFilters, setQuickFilters] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [formRefKey, setFormRefKey] = useState<string>('');
  const [permissions, setPermissions] = useState<any>({});
  const [memberHasDisabledSegment, setMemberHasDisabledSegment] = useState<boolean>(false);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [dialogData, setDialogData] = useState<any>(null);
  const [tabName, setTabName] = useState<string>('Segments');
  const [configurations, setConfigurations] = useState<any>({});
  const parentConfig = 'segments';

  const { getMemberPrograms, generateProgramDetails, getUserPermissions, hasDisabledSegment } = useMemberAccount();
  const { getListViewConfig, getChildConfig } = useUiConfig();
  const { populateMemberSegments, addSegment, removeSegment } = useMember();
  const { populateSegments } = useProgram();
  const { successAlert, errorAlert } = useAlert();
  const { openSidenav, setSidenavContent, closeSidenav } = useSidenav();
  const { setHasDisabledSegmentValue } = useMemberAccount();
  useEffect(() => {
    const initialize = async () => {
      const listConfig = await getListViewConfig('segments');
      setConfig(listConfig);
      const configs = await getChildConfig('configurations', 'segments') || {};
      setConfigurations(configs);
      setTabName(configs.tabName || 'Segments');

      await getMemberPermissions();

      if (memberId) {
        await fetchMemberinfo();
      }
    };

    initialize();
  }, [memberId]);

  useEffect(() => {
    setMemberHasDisabledSegment(hasDisabledSegment);
  }, [hasDisabledSegment]);

  const getMemberPermissions = async () => {
    const perms = await getUserPermissions();
    setPermissions({
      memberSegment: perms['MemberSegment'] || {},
      mcpSegment: perms['MCP_Segment'] || {}
    });
  };

  const hasPermissions = (permName: string, permValue: string): boolean => {
    return permissions && permissions[permName] && permissions[permName][permValue] ? true : false;
  };

  const fetchMemberinfo = async (): Promise<any> => {
    let programs = await getMemberPrograms();
    if (!programs.length) {
      const programDtls = await generateProgramDetails(memberId!, true);
      programs = getMemberPrograms();
      programs = (programs.length ? programs : programDtls?.programs) || [];
    }
    setQuickFilters(programs);
    programs = programs.map((e: any) => ({ ...e, currentPage: 'segments' }));
    let activeFilter: any = programs.find((e: any) => e.active);
    if (activeFilter) {
      setCurrentFilter(activeFilter);
    }
  };

  const populateSegmentsData = useCallback(async () => {
    if (!currentFilter) return;

    let filter = currentFilter;
    setProgramChoosen(filter.programName);
    let memberIds: string[] = [];

    if (Array.isArray(filter.memberIds[0])) {
      filter.memberIds.forEach((ele: string[]) => {
        memberIds = memberIds.concat(ele);
      });
    }

    let params = {
      query: JSON.stringify({
        member: { $in: memberIds }
      }),
      populate: JSON.stringify([{ path: 'segment' }]),
      sort: JSON.stringify({ createdAt: -1 })
    };

    try {
      const segments = await populateMemberSegments(params);
      const processedData = segments.map((segment: any) => {
        var data = segment.segment;
        data.createdAt = segment.createdAt;
        data._id = segment._id;
        return data;
      });
      setELEMENT_DATA(processedData);
    } catch (err: any) {
      const errMsg = err.errorMessage || 'Error while fetching Member Segments';
      errorAlert(errMsg);
    }
  }, [populateMemberSegments, errorAlert, currentFilter]);

  useEffect(() => {
    if (currentFilter) {
      populateSegmentsData();
    }
  }, [currentFilter, populateSegmentsData]);

  const applyProgramFilter = (filter: any): void => {
    setCurrentFilter(JSON.parse(JSON.stringify(filter)));
  };

  const openSideNav = (refKey: string) => {
    setFormRefKey(refKey || '');
    setSidenavContent(
      <DynamicForm
        refKey={refKey}
        currentFilter={currentFilter}
        memberId={memberId}
        handlers={handlers}
        parentConfig={parentConfig}
      />
    );
    openSidenav();
  };

  const updateMemberStatus = async (flag: boolean): Promise<void> => {
    quickFilters.forEach((program: any) => {
      let memberIds = program.memberIds.length && program.memberIds[0];
      memberIds.forEach((member: string) => {
        if (program.memberIds.length === 1) {
          let segmentToManage = "";
          if (program.programName === 'SEI US') {
            segmentToManage = "US Disabled Members";
          }
          if (program.programName === 'SEI Canada') {
            segmentToManage = "CA Disabled Members";
          }
          let params = {
            query: JSON.stringify({
              name: segmentToManage
            }),
          };
          if (flag) {
            populateSegments(params).then((segments: any) => {
              let options = {
                segment: segments.length && segments[0]._id,
                member
              };
              addSegments(options, segmentToManage);
            }).catch((err: any) => {
              const errMsg = err.errorMessage || 'Error while fetching Segments';
              errorAlert(errMsg);
            });
          } else {
            removeSegments(member, segmentToManage);
          }
        }
      });
    });
  };

  const addSegments = async (options: any, name: string) => {
    let segmentExits = false;
    if (name) {
      ELEMENT_DATA.forEach((data: any) => {
        if (data.name === name) {
          segmentExits = true;
        }
      });
    }
    if (!segmentExits) {
      try {
        await addSegment(options);
        await populateSegmentsData();
        if (name) {
          setHasDisabledSegmentValue(true);
        }
      } catch (err: any) {
        const errMsg = err.errorMessage || 'Error while adding member Segments';
        errorAlert(errMsg);
      }
    }
  };

  const showRemoveSegmentConfirm = (segment: any) => {
    if (!segment || !segment.memberSegmentId) {
      return;
    }
    const removeSegmentOptions = config && config['remove-segment'];
    const confirmDialogOptions = removeSegmentOptions && removeSegmentOptions['confirm-dialog'];
    setDialogData({
      title: confirmDialogOptions?.header,
      data: confirmDialogOptions?.message + "'" + segment.name + "' segment?",
      enableBtn: true,
      viewType: confirmDialogOptions?.viewType,
      config: confirmDialogOptions,
      confirmParam: { ...segment, memberSegmentId: segment.memberSegmentId }
    });
    setDialogOpen(true);
  };

  const removeSegmentById = async (id: string, setHasDisable = false) => {
    const removeSegmentConfig = config && config['remove-segment'];
    try {
      await removeSegment(id);
      await populateSegmentsData();
      if (setHasDisable) {
        setHasDisabledSegmentValue(false);
      } else {
        successAlert(removeSegmentConfig?.successMessage);
      }
      setDialogOpen(false);
    } catch (err: any) {
      const errMsg = err.errorMessage || removeSegmentConfig?.errorMessage || 'Error while deleting member Segments';
      errorAlert(errMsg);
    }
  };

  const confirmRemoveSegment = async (options: any) => {
    await removeSegmentById(options.memberSegmentId);
  };

  const removeSegments = async (member: string, name: string) => {
    let params = {
      query: JSON.stringify({
        member
      }),
      populate: JSON.stringify([{ path: 'segment' }]),
      sort: JSON.stringify({ createdAt: -1 })
    };
    try {
      const segments = await populateMemberSegments(params);
      segments.forEach((segment: any) => {
        if (segment.segment.name.toLowerCase() === name.toLowerCase()) {
          removeSegmentById(segment._id, true);
        }
      });
    } catch (err: any) {
      const errMsg = err.errorMessage || 'Error while fetching Member Segments';
      errorAlert(errMsg);
    }
  };

  const filterMemberSegments = (data: any[]) => {
    return data.filter((segment: any) => !ELEMENT_DATA.find((x: any) => x.name === segment.name));
  };

  const handlers = {
    applyProgramFilter,
    populateSegments: populateSegmentsData,
    filterMemberSegments,
    addSegments,
    showRemoveSegmentConfirm,
    confirmAction: confirmRemoveSegment
  };

  return (
    <Box>
      <Banner memberId={memberId} name="segments" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography variant="title-large" as="h3" className="host-large-title">{tabName}</Typography>
        <Box sx={{ display: 'flex', mr: 2, gap: 1 }}>
          {!memberHasDisabledSegment && config && !config.hideDisableMember && (
            <Button
              variant="filled"
              color="primary"
              onClick={() => updateMemberStatus(true)}
            >
              Disable Member
            </Button>
          )}
          {memberHasDisabledSegment && config && !config.hideDisableMember && (
            <Button
              variant="filled"
              color="primary"
              onClick={() => updateMemberStatus(false)}
            >
              Enable Member
            </Button>
          )}
          {config && config.showAddSegments && hasPermissions('memberSegment', 'create') && hasPermissions('mcpSegment', 'create') && (
            <Button
              variant="filled"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() => openSideNav('add-segment')}
            >
              Add Segment
            </Button>
          )}
        </Box>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {config && (
          <DynamicTable
            rows={ELEMENT_DATA}
            config={config}
            handlers={handlers}
            quickFilters={quickFilters}
            currentProgram={programChoosen}
            permissions={permissions}
            currentFilters={currentFilter}
            parentConfig={parentConfig}
          />
        )}
      </Box>
      <DialogBox
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        handlers={handlers}
        header={dialogData?.title}
        data={dialogData}
        viewType={dialogData?.viewType}
        enableOkBtn={dialogData?.enableBtn}
        config={dialogData?.config}
      />
    </Box>
  );
};

export default Segments;

