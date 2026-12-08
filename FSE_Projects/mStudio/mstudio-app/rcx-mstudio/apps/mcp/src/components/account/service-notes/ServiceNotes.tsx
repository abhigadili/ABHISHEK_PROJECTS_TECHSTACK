import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Drawer
} from '@lm-org/rds';
import { Add as AddIcon } from '@mui/icons-material';
import moment from 'moment';
import DateRange from '../../../shared/layout/date-range/DateRange';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import AddNote from '../add-note/AddNote';
import Banner from '../../../shared/layout/banner/Banner';
import { useMemberAccount, useMember, useUiConfig, useAlert } from '@/hooks';

const ServiceNotes: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  const [ELEMENT_DATA, setELEMENT_DATA] = useState<any[]>([]);
  const [programChoosen, setProgramChoosen] = useState<string>('');
  const [currentFilter, setCurrentFilter] = useState<any>(null);
  const [currentMember, setCurrentMember] = useState<string>('');
  const [quickFilters, setQuickFilters] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [permissions, setPermissions] = useState<any>({});
  const [fromDate, setFromDate] = useState<any>(moment().subtract(30, 'days').startOf('day'));
  const [toDate, setToDate] = useState<any>(moment().endOf('day'));
  const [tabName, setTabName] = useState<string>('Service Notes');
  const [configurations, setConfigurations] = useState<any>({});
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [drawerContent, setDrawerContent] = useState<React.ReactNode>(null);
  const [drawerTitle, setDrawerTitle] = useState<string>('');

  const { getMemberPrograms, generateProgramDetails, getUserPermissions } = useMemberAccount();
  const { getListViewConfig, getChildConfig } = useUiConfig();
  const { populateNotes } = useMember();
  const { errorAlert } = useAlert();

  useEffect(() => {
    const initialize = async () => {
      const listConfig = await getListViewConfig('service-notes');
      setConfig(listConfig);
      const configs = await getChildConfig('configurations', 'service-notes') || {};
      setConfigurations(configs);
      setTabName(configs.tabName || 'Service Notes');

      const perms = await getUserPermissions();
      setPermissions(perms['Note'] || {});

      if (memberId) {
        await fetchMemberinfo();
      }
    };

    initialize();
  }, [memberId]);

  useEffect(() => {
    if (currentFilter && fromDate && toDate) {
      populateNotesData();
    }
  }, [currentFilter, fromDate, toDate]);

  const fetchMemberinfo = async (): Promise<any> => {
    let programs = await getMemberPrograms();
    if (!programs.length) {
      const programDtls = await generateProgramDetails(memberId!);
      programs = getMemberPrograms();
      programs = (programs.length ? programs : programDtls?.programs) || [];
    }
    setQuickFilters(programs);
    programs = programs.map((program: any) => ({ ...program, currentPage: 'notes' }));
    let activeFilter: any = programs.find((e: any) => e.active);
    if (activeFilter) {
      setCurrentFilter(activeFilter);
    }
  };

  const populateNotesData = useCallback(async () => {
    if (!currentFilter) return;

    let filter = currentFilter;
    setProgramChoosen(filter.programName);
    let memberIds: string[] = [];

    if (Array.isArray(filter.memberIds[0])) {
      filter.memberIds.forEach((ele: string[]) => {
        memberIds = memberIds.concat(ele);
      });
    }

    if (filter.programName === "ALL") {
      setCurrentMember(memberId!);
    } else {
      if (filter.memberIds[0].length > 1) {
        setCurrentMember(memberId!);
      } else {
        setCurrentMember(filter.memberIds[0].toString());
      }
    }

    let params = {
      query: JSON.stringify({
        memberId: { $in: memberIds },
        createdAt: {
          $gte: moment(fromDate).startOf('day').toISOString(),
          $lte: moment(toDate).endOf('day').toISOString()
        }
      }),
      populate: JSON.stringify([{ path: 'createdBy', model: 'User', select: { email: 1, login: 1 } }]),
      sort: JSON.stringify({ createdAt: -1 })
    };

    try {
      const notes = await populateNotes(params);
      setELEMENT_DATA(notes);
    } catch (err: any) {
      const errMsg = err.errorMessage || 'Error while fetching service notes';
      errorAlert(errMsg);
    }
  }, [currentFilter, fromDate, toDate, memberId, populateNotes, errorAlert]);

  const applyProgramFilter = (filter: any): void => {
    setCurrentFilter(JSON.parse(JSON.stringify(filter)));
  };

  const openSideNav = () => {
    setDrawerContent(
      <AddNote 
        currentMember={currentMember} 
        handlers={handlers}
        onClose={closeDrawer}
      />
    );
    setDrawerTitle('Add Note');
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setDrawerContent(null);
    setDrawerTitle('');
  };

  const populateData = (data: { fromDate: any; toDate: any }) => {
    setFromDate(data.fromDate);
    setToDate(data.toDate);
  };

  const updateData = () => {
    setELEMENT_DATA([]);
  };

  const handlers = {
    applyProgramFilter,
    populateNotes: populateNotesData
  };

  return (
    <Box>
      <Banner memberId={memberId} name="service-notes" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography {...({ variant: "title-large", sx: { m: 0 } } as any)} className="host-large-title">{tabName}</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mr: 2 }}>
          <DateRange
            inputData={{ fromDate, toDate }}
            onPopulateData={populateData}
            onUpdateTable={updateData}
          />
          {permissions && permissions.create && (
            <span className='mt-[20px]'>
            <Button
              variant="filled"
              color="primary"
              startIcon={<AddIcon />}
              onClick={openSideNav}
            >
              Add Note
            </Button></span>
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
          />
        )}
      </Box>

      {/* Drawer for Add Note */}
      <Drawer
        open={isDrawerOpen}
        onClose={closeDrawer}
        title={drawerTitle}
        showCloseButton={true}
        showBackdrop={true}
        closeOnBackdropClick={false}
        className="!rounded-none mcp-drawer-component bg-[--md-sys-color-surface] !min-w-[40rem]"
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
};

export default ServiceNotes;

