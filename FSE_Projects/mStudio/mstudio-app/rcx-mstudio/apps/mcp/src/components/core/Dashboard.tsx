import React, { useState, useEffect } from 'react'
import {
  Box,
  TextField,
  Button,
  Card,
  Chip,
  Typography,
  Divider,
  DatePicker,
  Tooltip
} from '@lm-org/rds';
import { History } from '@mui/icons-material';
import moment from 'moment';
import _ from 'lodash';
import SearchResults from './SearchResults';
import DialogBox from '../../shared/layout/dialog-box/DialogBox';
import { useAuth, useAlert, useMember, useMemberAccount, useUiConfig, useUtils } from '@/hooks';

const Dashboard: React.FC = () => {
  const [searchHistory, setSearchHistory] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState<any>({
    loyaltyId: '',
    username: '',
    email: '',
    cellPhone: '',
    firstName: '',
    lastName: ''
  });
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [msfConfig, setMsfConfig] = useState<any>(null);
  const [ignoreSearchLid, setIgnoreSearchLid] = useState<any>(null);
  const [cardTypes, setCardTypes] = useState<any>(null);
  const [searchType, setSearchType] = useState<any>(null);
  const [hasMemberPerms, setHasMemberPerms] = useState<boolean>(false);
  const [hasMCPPerms, setHasMCPPerms] = useState<boolean>(false);
  const [isLoyaltyActive, setIsLoyaltyActive] = useState<boolean>(false);
  const [nextFetchOpts, setNextFetchOpts] = useState<any>({});
  const [disableRCXProfileSearch, setDisableRCXProfileSearch] = useState<boolean>(false);
  const [mandatoryFields, setMandatoryFields] = useState<any[]>([]);
  const [searchOrder, setSearchOrder] = useState<any[]>([]);
  const [ignoreDeletedMembers, setIgnoreDeletedMembers] = useState<boolean>(false);
  const [discreetPlayerAlert, setDiscreetPlayerAlert] = useState<any>(null);
  const [mismatchCountAlert, setMismatchCountAlert] = useState<boolean>(false);
  const [cardNumberSearch, setCardNumberSearch] = useState<any>(null);
  const [permissions, setPermissions] = useState<any>({});
  const [showMemberEnrollButton, setShowMemberEnrollButton] = useState<boolean>(false);
  const [mefconfig, setMefconfig] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);

  const { populateAccount, populateLoyaltyIds } = useMember();
  const { errorAlert, infoAlert, closeAlert, openSnackBar } = useAlert();
  const { getMemberSearchConfig, getEnrollForm, getConfig } = useUiConfig();
  const { getUserPermissions, isAllowed } = useMemberAccount();
  const { fetchProfile } = useUtils();
  const [triggerPreviousSearch, setTriggerPreviousSearch] = useState(false);
  const [configurations, setConfigurations] = useState<any>({});


  useEffect(() => {
    const initialize = async () => {
      await initialDefaults();
      populateSearchHistory();
      const mcpStatus = await isAllowed('MCPUI');
      setHasMCPPerms(mcpStatus);
      const memberStatus = await isAllowed('Member');
      setHasMemberPerms(memberStatus);
      document.title = 'Search';
      const perms = await getUserPermissions();
      setPermissions(perms);
      
      const configs = await getConfig('configurations');
      setConfigurations(configs || {});

      if (showMemberEnrollButton) {
        const enrollFormConfig = await getEnrollForm() || {};
        setMefconfig(enrollFormConfig);
      }
    }
    initialize();
  }, []);

  useEffect(()=>{
    const triggerEnrollForm = async () => {
      if (showMemberEnrollButton) {
        const enrollFormConfig = await getEnrollForm();
        setMefconfig(enrollFormConfig);
      }
    };
    triggerEnrollForm();
  },[showMemberEnrollButton]);

  useEffect(() => {
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        if (isSearchValid()) {
          quickSearch();
        }
      }
    }
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keyup', handleKeyUp);
    }
  }, [])
  useEffect(() => {
    if (!triggerPreviousSearch) return; 

    const filled = Object.values(searchQuery).some(v => v);
    if (filled) quickSearch(searchQuery);

    setTriggerPreviousSearch(false); // reset flag
  }, [searchQuery]);
  const initialDefaults = async () => {
    setSearchHistory([]);
    setSearchResults([]);
    setSearchQuery({
      loyaltyId: '',
      username: '',
      email: '',
      cellPhone: '',
      firstName: '',
      lastName: ''
    });
    const msConfig = await getMemberSearchConfig() || {};
    const configs = await getConfig('configurations') || {};
    setConfigurations(configs);
    setCardNumberSearch(msConfig['card-number-search']);
    setShowMemberEnrollButton(configs['member-enrollment']?.enabled || false);
    setIgnoreSearchLid(msConfig.ignoreSearchLid);
    setSearchOrder(msConfig.searchOrder);
    setSearchType(msConfig.searchType);
    setMandatoryFields(msConfig.mandatoryFields || []);
    setMsfConfig(msConfig.form || []);
    setCardTypes(msConfig['card-types']);
    setDisableRCXProfileSearch(msConfig.disableRCXProfileSearch === true);
    setIgnoreDeletedMembers(msConfig.ignoreDeletedMembers === true);
    setDiscreetPlayerAlert(msConfig.discreetPlayerAlert);
    setMismatchCountAlert(msConfig.mismatchCountAlert);
  }

  const isSearchValid = (): boolean => {
    if (searchType === 'COMBINED') {
      if (!mandatoryFields.length) {
        return true;
      }
      for (let f of mandatoryFields) {
        let rcfg = msfConfig?.find((x: any) => x.type === f);
        if (rcfg && rcfg.cells.map((x: any) => x.field).every((field: string) => !!searchQuery[field])) {
          return true;
        }
      }
      return false;
    }
    let validQueryCount = 0;
    if (!hasMemberPerms) {
      return false;
    }
    for (const rcfg of msfConfig || []) {
      let validRowQuery = true;
      let hasQuery = false;
      for (const cfg of rcfg.cells) {
        if (!searchQuery[cfg.field]) {
          validRowQuery = false;
        } else {
          hasQuery = true;
        }
        if (hasQuery && validQueryCount > 0) {
          return false;
        }
      }
      validQueryCount += validRowQuery ? 1 : 0;
      if (validQueryCount > 1 || (!validRowQuery && hasQuery)) {
        return false;
      }
    }
    if (validQueryCount !== 0) {
      return true;
    }
    return false;
  }

  const getSearchValue = (search: any, order: any[]): string => {
    if (!order) {
      return Object.values(search).filter(Boolean).join(', ');
    }
    return order.map((k: string) => search[k]).filter((e: any) => e).filter(Boolean).join(',');
  }

  const quickSearch = async (forcedQuery?: any): Promise<void> => {
    closeAlert();
    const effectiveQuery = forcedQuery || searchQuery;
    if (!hasMemberPerms || !isSearchValid()) {
      return;
    }

    let processedQuery: any = {};
    for (let field in effectiveQuery) {
      if (effectiveQuery.hasOwnProperty(field)) {
        if (typeof effectiveQuery[field] === 'string') {
          processedQuery[field] = effectiveQuery[field].trim();
        }
        if (field === 'dob' && processedQuery[field]) {
          let dt = processedQuery[field];
          if (typeof dt === 'string') {
            dt = dt.replace(/\-/g, '/');
            if (!/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dt) && !/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(dt)) {
              errorAlert('Invalid date');
              return;
            }
          }
          dt = new Date(processedQuery[field]);
          if (isNaN(dt.getTime())) {
            errorAlert('Invalid date');
            return;
          }
          processedQuery[field] = moment(dt).format('YYYY-MM-DD');
        }
        if (!processedQuery[field]) {
          delete processedQuery[field];
        }
      }
    }

    await fetchMemberInfo(processedQuery);
  }

  const populateSearchHistory = (): void => {
    const history = localStorage.getItem('searchHistories');
    if (history && history.length) {
      try {
        setSearchHistory(JSON.parse(history));
      } catch (e) {
        setSearchHistory([]);
      }
    } else {
      setSearchHistory([]);
    }
  }

  const checkIfExistsInHistory = (s: any): boolean => {
    let exists = false;
    for (let h of searchHistory) {
      if (_.isEqual(h, s)) {
        exists = true;
        break;
      }
    }
    return exists;
  }
  const normalizeQuery = (query: any) => {
    const cleaned: any = {};
    Object.keys(query).forEach(key => {
      if (query[key] && query[key].trim() !== '') {
        cleaned[key] = query[key].trim();
      }
    });
    return cleaned;
  };
  const updateSearchHistory = (searchQuery: any): void => {
    const cleanedQuery = normalizeQuery(searchQuery);
    if (!checkIfExistsInHistory(searchQuery)) {
      const updatedHistory = [Object.assign({}, searchQuery), ...searchHistory];
      const limitedHistory = updatedHistory.slice(0, 5);
      setSearchHistory(limitedHistory);
      localStorage.setItem('searchHistories', JSON.stringify(limitedHistory));
    }
  }

  const populatePreviousSearch = async (search: any): Promise<void> => {
    const newSearch = { ...search };

    setIsLoyaltyActive(!!newSearch.loyaltyId);

    setTriggerPreviousSearch(true);
    setSearchQuery({ ...newSearch });
  }

  const fetchMemberInfo = async (query?: any): Promise<void> => {
    let currentQuery = query || JSON.parse(JSON.stringify(searchQuery));

    if (
      cardNumberSearch &&
      cardNumberSearch.enableCardNumberSearch &&
      new RegExp(cardNumberSearch.loyaltyIdRegex).test(currentQuery.loyaltyId)
    ) {
      let cardNumberPrefix = parseInt(currentQuery.loyaltyId.substring(0, 3));
      let cardNumberPrefixSum = String(cardNumberPrefix + cardNumberSearch.baseValue) + '0';
      let cardNumberSuffix = currentQuery.loyaltyId.substring(3, currentQuery.loyaltyId.length - 1);
      currentQuery.loyaltyId = cardNumberPrefixSum + cardNumberSuffix;
    }

    setSearchResults([]);

    const caseInsensitiveFields = (msfConfig || [])
      .filter((x: any) => x.caseInsensitive === true)
      .flatMap((fields: any) => fields.cells.map((cell: any) => cell.field));

    let isCollation = false;
    caseInsensitiveFields.forEach((name: string) => {
      if (currentQuery[name]) {
        isCollation = true;
        return;
      }
    });
    
    const prefixMatchRegexFields = (msfConfig || [])
      .filter((x: any) => x.prefixMatchRegex)
      .flatMap((fields: any) => fields.cells.map((cell: any) => cell.field));
    prefixMatchRegexFields.forEach((name: string) => {
      if (currentQuery[name]) {
        currentQuery[name] = {$regex: `^${currentQuery[name]}`, $options: 'i'};
      }
    });

    if (currentQuery.username) {
      currentQuery['ext.userName'] = currentQuery.username;
      delete currentQuery.username;
    }

    let params: any = {
      populate: JSON.stringify([{ path: 'program', select: 'name' }]),
      query: '',
      disableRCXProfileSearch: disableRCXProfileSearch
    }

    if (isCollation) {
      params.collation = JSON.stringify({ locale: 'en', strength: 2 });
    }

    params.query = JSON.stringify(currentQuery);
    let { members, rcxCount }: any = await fetchProfile(params);

    if (mismatchCountAlert && rcxCount === 0) {
      openSnackBar('newPlayer', '', 'info');
    }

    if (members && members.length) {
      let discreetPlayer = members.some((member: any) => member.isMasked);
      if (discreetPlayerAlert && discreetPlayer) {
        openSnackBar('discreetPlayer', '', 'info');
      }
      if (ignoreDeletedMembers) {
        members = members.filter((x: any) => x.status !== 'Deleted');
      }
      if (members && members.length) {
        await buildActiveMembersData(members);
      } else {
        infoAlert('Unable to find members with given criteria');
      }
    }
  }

  const buildActiveMembersData = async (membersData: any[]): Promise<void> => {
    let params: any = {};
    let memberIds: string[] = [];
    membersData.forEach((mem: any) => {
      memberIds.push(mem._id);
    });

    let memberAccountInfo: any[] = [];
    let iterations = Math.ceil(memberIds.length / 50);
    try {
      for (let i = 0; i < iterations; i++) {
        params = {};
        params['query'] = JSON.stringify({ activeMember: { $in: memberIds.slice(i * 50, i * 50 + 50) } });
        if (permissions['Account'] && permissions['Account'].read) {
          const accountInfo = await populateAccount(params);
          memberAccountInfo = memberAccountInfo.concat(accountInfo);
        }
      }
    } catch (err: any) {
      const errorMsg = err.errorMessage || 'Unable to fetch member account';
      setErrorMessage(errorMsg);
      errorAlert(errorMsg);
    }

    if (memberAccountInfo) {
      let inactiveids = findInactiveMemberIds(memberAccountInfo);
      membersData = membersData.filter((x: any) => inactiveids.indexOf(x._id) === -1);
      await fetchMembersLoyaltyInfo(membersData);
    }
  }

  const fetchMembersLoyaltyInfo = async (membersData: any[]): Promise<void> => {
    let params: any = {};
    let memberIds: string[] = [];
    membersData.forEach((mem: any) => {
      memberIds.push(mem._id);
    });

    let iterations = Math.ceil(memberIds.length / 50);
    let membersLoyaltyInfo: any[] = [];
    try {
      for (let i = 0; i < iterations; i++) {
        params = {};
        params['query'] = JSON.stringify({
          memberId: { $in: memberIds.slice(i * 50, i * 50 + 50) },
          name: { $in: Object.values(cardTypes) }
        })
        const loyaltyInfo = await populateLoyaltyIds(params);
        membersLoyaltyInfo = membersLoyaltyInfo.concat(loyaltyInfo);
      }
    } catch (err: any) {
      const errorMsg = err.errorMessage || 'Unable to fetch member loyalty id info';
      setErrorMessage(errorMsg);
      errorAlert(errorMsg);
    }

    membersData = membersData.map((member: any) => {
      member.altLid = null;
      member.lid = null;
      let searchedLoyaltyID = searchQuery && searchQuery.loyaltyId;
      membersLoyaltyInfo.forEach((lid: any) => {
        if (lid.memberId === member._id) {
          if (lid.name === cardTypes.lid) {
            if (searchedLoyaltyID === lid.loyaltyId) {
              member.lid = lid.loyaltyId;
            } else if (lid.primary && !member.lid) {
              member.lid = lid.loyaltyId;
            }
          }
          if (lid.name === cardTypes.altLid) {
            member.altLid = lid.loyaltyId;
          }
        }
      })
      if (!member.lid) {
        member.lid = !ignoreSearchLid ? searchedLoyaltyID || 'No ID' : 'No ID';
      }
      if (!member.altLid) {
        member.altLid = !ignoreSearchLid ? searchedLoyaltyID || 'No ID' : 'No ID';
      }
      return member;
    })

    setSearchResults(membersData);
    if (membersData.length) {
      updateSearchHistory(searchQuery);
    }
  }

  const findInactiveMemberIds = (accounts: any[]): string[] => {
    let ids: string[] = [];
    accounts.forEach((x: any) => {
      x.members.forEach((m: any) => {
        if (m.member !== x.activeMember) {
          ids.push(m.member);
        }
      });
    })
    return ids;
  }

  const clearSearch = (): void => {
    setIsLoyaltyActive(false);
    setSearchQuery({
      loyaltyId: '',
      username: '',
      email: '',
      cellPhone: '',
      firstName: '',
      lastName: ''
    });
  }

  const clearSearchHistory = (index: number): void => {
    const updatedHistory = [...searchHistory];
    updatedHistory.splice(index, 1);
    setSearchHistory(updatedHistory);
    localStorage.setItem('searchHistories', JSON.stringify(updatedHistory));
  }

  const onInputChange = (cfg: any, event: React.ChangeEvent<HTMLInputElement>): void => {
    if (cfg.field !== 'loyaltyId') {
      return;
    }
    setIsLoyaltyActive(event.target.value !== '' ? true : false);
    if (event.target.value !== '') {
      const newQuery: any = {};
      for (const key in searchQuery) {
        newQuery[key] = key !== 'loyaltyId' ? '' : searchQuery[key];
      }
      newQuery.loyaltyId = event.target.value;
      setSearchQuery(newQuery);
    }
  }

  const canShowMemberEnrollButton = (): boolean => {
    return (
      showMemberEnrollButton &&
      Object.keys(mefconfig || {}).length > 0 &&
      permissions &&
      permissions.Member &&
      permissions.Member.create &&
      permissions.MCP_Enroll_Member &&
      permissions.MCP_Enroll_Member.update
    );
  }

  const enrollMember = (): void => {
    setDialogOpen(true);
  }

  const handleDialogClose = (): void => {
    setDialogOpen(false);
  }

  if (!hasMCPPerms) {
    return null;
  }

  return (
    <>
      <div className="h-full">
        <div className="flex flex-row h-full w-full">
          <div className="flex flex-row gap-[20px] py-[24px] px-[16px] max-w-[26%] w-[26%] border-r !border-gray-200 overflow-y-auto">
            <div className="flex flex-col w-full">
              <div className="flex flex-col w-full items-center">
                <Typography variant="title-medium" as="h4" className="header-title-color host-medium-title pb-4">Member Search</Typography>
              </div>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '12px' }} className="member-search">
                {msfConfig &&
                  msfConfig.map((rcfg: any, rcfgIndex: number) => {
                    if (rcfg.hide) return null
                    return (
                      <Box key={rcfgIndex} sx={{ display: 'flex', flexDirection: 'row', gap: '8px', marginBottom: '1px' }}>
                        {rcfg.cells.map((cfg: any, cfgIndex: number) => {
                          if (cfg.type === 'date') {
                            return (
                              <Tooltip
                                key={cfgIndex}
                                title={cfg.label}
                                placement="top">
                                <div className="flex-1">
                                  <DatePicker
                                    label=''
                                    value={searchQuery[cfg.field] ? (searchQuery[cfg.field] instanceof Date ? searchQuery[cfg.field] : new Date(searchQuery[cfg.field])) : null}
                                    onChange={(newValue) => {
                                      setSearchQuery({
                                        ...searchQuery,
                                        [cfg.field]: newValue ? moment(newValue).format('YYYY-MM-DD') : ''
                                      })
                                    }}
                                    disabled={isLoyaltyActive}
                                    className="!flex-1 !h-[48px] dashboard-date-picker"
                                  />
                                </div>
                              </Tooltip>
                            )
                          } else {
                            return (
                              <TextField
                                id={`search-${cfg.field}-${cfgIndex}`}
                                label=""
                                key={`key_${cfg.field}`}
                                value={searchQuery[cfg.field] || ''}
                                onChange={e => {
                                  onInputChange(cfg, e);
                                  setSearchQuery({ ...searchQuery, [cfg.field]: e.target.value })
                                }}
                                placeholder={cfg.label}
                                disabled={cfg.field !== 'loyaltyId' && isLoyaltyActive}
                                autoComplete="off"
                                fullWidth
                                className="!h-[46px] w-full"
                                suffix={cfg.icon ? (<span className={`mdi ${cfg.icon} mdi-18px`}></span>) : <></>}
                              // onKeyPress={()=>{console.log('config data', msfConfig)}}
                              />
                            )
                          }
                        })}
                      </Box>
                    )
                  })}

                <div className="py-2 flex flex-col gap-2 w-full">
                  <Button
                    id= "btnSearchMemner"
                    onClick={() => quickSearch(searchQuery)}
                    disabled={!isSearchValid()}
                    variant="filled" className="!h-[44px] w-full"
                    tabIndex={8}
                    leftIcon={<span className="mdi mdi-magnify mdi-18px flex">
                      <span className="ml-2">Search</span>
                    </span>}></Button>

                  <div className="flex items-center justify-center">
                    <Button className="w-10" variant="text" onClick={clearSearch} tabIndex={9}>Clear</Button>
                  </div>
                </div>

                {hasMemberPerms && searchHistory && searchHistory.length > 0 && (
                  <Box sx={{
                    marginTop: '14px', background: '#fff', border: '1px solid #0000001f', padding: '18px',
                    borderRadius: '4px',
                  }}>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: '8px',
                        marginBottom: '12px'
                      }}
                    >
                      <History sx={{ fontSize: '18px', color: '#6b7280' }} />
                      <Typography variant="body-large" as="p" className="host-text-font-medium">Previous Searches</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }} className="search-history-chips">
                      {searchHistory.map((search: any, searchIndex: number) => (
                        <Chip
                          key={searchIndex}
                          label={getSearchValue(search, searchOrder)}
                          onClick={() => populatePreviousSearch(search)}
                          onDelete={() => clearSearchHistory(searchIndex)}
                        />
                      ))}
                    </Box>
                  </Box>
                )}
              </Box>
            </div>
          </div>

          <div className="flex flex-row gap-[20px] max-w-[74%] w-[74%] py-[24px] px-[16px] overflow-y-auto">
            <div className="flex flex-col w-full">
              <div className="flex flex-row w-full">
                <div className="flex flex-col w-full items-center">
                  <Typography variant="title-medium" as="h4" className="header-title-color host-medium-title pb-4">Search Results</Typography>
                </div>
                {canShowMemberEnrollButton() && (
                  <Button variant="filled" onClick={()=>{enrollMember();}} className="!min-w-[140px]">
                    Enroll Member
                  </Button>
                )}
              </div>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '12px' }} className="search-results py-4">
                <SearchResults data={searchResults} />
              </Box>
            </div>
          </div>

        </div>

        {/* Dialog for Member Enroll */}
        <DialogBox
          open={dialogOpen}
          onClose={handleDialogClose}
          viewType="form"
          header="Member Enroll"
          config={mefconfig}
          create={true}
        />

      </div>
    </>
  )
}

export default Dashboard;

