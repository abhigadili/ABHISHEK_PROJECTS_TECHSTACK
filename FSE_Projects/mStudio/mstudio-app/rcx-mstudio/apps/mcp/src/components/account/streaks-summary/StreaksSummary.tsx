import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Pagination,
  InputAdornment
} from '@mui/material';
import {Box, Typography, TextField, Chip, Paper, Divider} from '@lm-org/rds';
import { Search as SearchIcon } from '@mui/icons-material';
import moment from 'moment';
import Banner from '../../../shared/layout/banner/Banner';
import { useMemberAccount, useMember, useMembersDataSource, useAlert, useUiConfig } from '@/hooks';

const StreaksSummary: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  const [quickFilters, setQuickFilters] = useState<any[]>([]);
  const [currentFilter, setCurrentFilter] = useState<any>(null);
  const [programChoosen, setProgramChoosen] = useState<string>('');
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [sortField, setSortField] = useState<string>('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [tabName, setTabName] = useState<string>('Streaks Summary');
  const [configurations, setConfigurations] = useState<any>({});
  
  const { getMemberPrograms, generateProgramDetails } = useMemberAccount();
  const { getChildConfig } = useUiConfig();
  const { getMemberStreakHistories } = useMember();
  const dataSource = useMembersDataSource();
  const { errorAlert } = useAlert();

  useEffect(() => {
    const initialize = async () => {
      const configs = await getChildConfig('configurations', 'streaks-summary') || {};
      setConfigurations(configs);
      setTabName(configs.tabName || 'Streaks Summary');
      
      if (memberId) {
        await fetchMemberinfo();
      }
    };
    
    initialize();
  }, [memberId, getChildConfig]);

  useEffect(() => {
    if (currentFilter) {
      populateStreaks();
    }
  }, [currentFilter, page, rowsPerPage, sortField, sortDirection, searchFilter]);

  const fetchMemberinfo = async (): Promise<any> => {
    let programs = getMemberPrograms();
    if (!programs.length) {
      await generateProgramDetails(memberId!);
      programs = getMemberPrograms() || [];
    }
    setQuickFilters(programs);
    
    programs.forEach((filter: any) => {
      filter.currentPage = 'streaks';
      if (filter.active) {
        const activeFilter = JSON.parse(JSON.stringify(filter));
        setCurrentFilter(activeFilter);
        populateStreaks();
      }
    });
  };

  const populateStreaks = (streakName?: string): void => {
    if (!currentFilter) return;
    
    let filter = currentFilter;
    setProgramChoosen(filter.programName);
    let params = {
      sortField: sortField || 'createdAt',
      sortDirection: sortDirection || 'desc',
      page: page || 0,
      size: rowsPerPage || 10,
      returnPageInfo: true,
      memberId: currentFilter.memberIds,
      streakCodeLike: streakName || searchFilter || ''
    };
    dataSource.loadMemberStreaks(params);
  };

  const applyFilter = (filterValue: string): void => {
    if (searchFilter !== filterValue) {
      setSearchFilter(filterValue);
      setPage(0);
      populateStreaks(filterValue);
    }
  };

  const applyProgramFilter = (filter: any): void => {
    setCurrentFilter(JSON.parse(JSON.stringify(filter)));
    setPage(0);
    populateStreaks();
  };

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value - 1);
  };

  const handleChipClick = (filter: any) => {
    applyProgramFilter(filter);
  };

  return (
    <Box>
      <Banner memberId={memberId} name="streaks-summary" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography {...({ variant: "title-large", sx: { m:0 } } as any)} className="host-large-title">{tabName}</Typography>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Paper variant="outlined">
          <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Typography {...({ variant: "title-medium", sx: { color: 'primary.main' } } as any)}>Quick Info:</Typography>
              {quickFilters && quickFilters.length > 0 && (
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {quickFilters.map((filter: any) => (
                    <Chip
                      key={filter.programName}
                      label={filter.programName}
                      color={programChoosen === filter.programName ? 'primary' : undefined}
                      onClick={() => handleChipClick(filter)}
                    />
                  ))}
                </Box>
              )}
            </Box>
            <TextField
              id="streak-code-filter"
              label="Filter by Streak Code"
              size="small"
              value={searchFilter}
              onChange={(e) => applyFilter(e.target.value)}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Box>
          <Divider />
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Streak Code</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Count</TableCell>
                  <TableCell>Created At</TableCell>
                  <TableCell>Updated At</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {dataSource.data.map((row: any, index: number) => (
                  <TableRow key={index}>
                    <TableCell>{row.streakCode}</TableCell>
                    <TableCell>{row.status}</TableCell>
                    <TableCell>{row.count}</TableCell>
                    <TableCell>{moment(row.createdAt).format('MM/DD/YYYY HH:mm')}</TableCell>
                    <TableCell>{moment(row.updatedAt).format('MM/DD/YYYY HH:mm')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 2 }}>
            <Pagination
              count={Math.ceil(dataSource.totalElements / rowsPerPage)}
              page={page + 1}
              onChange={handlePageChange}
              color="primary"
            />
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default StreaksSummary;

