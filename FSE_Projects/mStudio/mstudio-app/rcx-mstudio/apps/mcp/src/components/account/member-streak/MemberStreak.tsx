import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography
} from '@lm-org/rds';
import _ from 'lodash';
import moment from 'moment';
import { useSidenav } from '../../../contexts/SidenavContext';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import DynamicForm from '../../../shared/layout/dynamic-form/DynamicForm';
import Banner from '../../../shared/layout/banner/Banner';
import { useAuth, useMemberAccount, useAlert, useMember, useUiConfig, useUtils } from '@/hooks';

const MemberStreak: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  const [data, setData] = useState<any[]>([]);
  const [memberData, setMemberData] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);
  const [selectedInput, setSelectedInput] = useState<any>({});
  const [formRefKey, setFormRefKey] = useState<string>('');
  const [permissions, setPermissions] = useState<any>({});
  const [deadlineParam, setDeadlineParam] = useState<string>('');
  const [serverInfo, setServerInfo] = useState<any>(null);
  const [currentFilter, setCurrentFilter] = useState<any>(null);
  const [programChoosen, setProgramChoosen] = useState<string>('');
  const [quickFilters, setQuickFilters] = useState<any[]>([]);
  const [showCurrentMemberStreaks, setShowCurrentMemberStreaks] = useState<boolean>(false);
  const [parentConfig, setParentConfig] = useState<string>('streaks-summary');
  const [tabName, setTabName] = useState<string>('Member Streak');
  const [configurations, setConfigurations] = useState<any>({});

  const { getMemberPrograms, generateProgramDetails, getUserPermissions } = useMemberAccount();
  const { getListViewConfig, getChildConfig } = useUiConfig();
  const { populateMember, getMemberStreakHistories, populateStreakEventLogs, getEnums, getMemberHistory, getEarnDataLogs, memberActivity } = useMember();
  const { getServerInfo } = useAuth();
  const { errorAlert } = useAlert();
  const { openSidenav, setSidenavContent } = useSidenav();
  const { pointsCalculation } = useUtils();

  useEffect(() => {
    const initialize = async () => {
      const sinfo = getServerInfo();
      setServerInfo(sinfo);
      const listConfig = await getListViewConfig('streaks-summary');
      const configurationsValue = await getChildConfig('configurations', 'member-streak') || {};
      const tabNameValue = configurationsValue.tabName || 'Member Streak';
      setConfigurations(configurationsValue);
      setTabName(tabNameValue);
      setConfig(listConfig);
      setDeadlineParam(listConfig && listConfig.deadlineParam);
      setShowCurrentMemberStreaks(listConfig && listConfig.showCurrentMemberStreaks || false);

      const perms = await getUserPermissions();
      setPermissions({
        cancelStreak: perms['MCP_CancelStreak'] || {}
      });

      if (memberId) {
        await fetchMemberinfo();
      }
    };

    initialize();
  }, [memberId]);

  useEffect(() => {
    if (currentFilter && config) {
      populateStreaks();
    }
  }, [currentFilter, config]);

  const loadGoalDetails = (streak: any) => {
    return streak.goals;
  };

  const loadStreakEventLogs = async (goal: any) => {
    let params = {
      query: JSON.stringify({ goalId: goal._id}),
      populate: JSON.stringify([{path: 'actLocationId'}]),
    };
    let streakEventLogs = await populateStreakEventLogs(params);
    let enums: string[] = [];
    streakEventLogs.forEach((eventLog: any) => {
      if (eventLog.actReasonCode) {
        enums.push(eventLog.actReasonCode);
      }
      if (eventLog.actSubReasonCode) {
        enums.push(eventLog.actSubReasonCode);
      }
    });
    let enumMap: Record<string, string> = {};
    if(enums.length) {
      let enumValues = await getEnums({query: JSON.stringify({value:{$in:[...new Set(enums)]}})});
      enumValues.forEach((val: any) => {
        enumMap[val.value] = val.label;
      });
    }
    streakEventLogs = streakEventLogs.map((eventLog: any) => {
      eventLog.goalChange = eventLog.goalNewValue - eventLog.goalPrevValue;
      eventLog.currencyCode = eventLog.actCurrencyCode;
      eventLog.actReasonCode = enumMap[eventLog.actReasonCode];
      eventLog.actSubReasonCode = enumMap[eventLog.actSubReasonCode];
      eventLog.locationId = eventLog.actLocationId && eventLog.actLocationId._id;
      return eventLog;
    });
    return streakEventLogs;
  };

  const fetchStreakEventAct = async (data: any) => {
    let params = {
      query: JSON.stringify({_id: data.actId})
    };
    let oldData = JSON.parse(JSON.stringify(data));
    let recordData = await getMemberHistory(params);
    recordData = recordData.map((rd: any) => {
      rd = pointsCalculation(rd);
      return rd;
    });
    data = (recordData && recordData[0]) || {};
    if (data.createdBy) {
      let users = await getEnums({query: JSON.stringify({_id:data.createdBy})});
      data.user = users[0];
    }
    data.reasonCode = oldData.actReasonCode;
    data.subReasonCode = oldData.actSubReasonCode;
    data.location = oldData.actLocationId;
    return data;
  };

  const populateAccrualESLogs = async (data: any) => {
    let tempData = await getEarnDataLogs(data);
    let result: any[] = [];
    let insertedAccruals: string[] = [];
    tempData.forEach((d: any) => {
      if (!insertedAccruals.includes(d.AccrualId.toString())) {
        if (d.EarnDate && d.EscrowDate && moment(d.EarnDate).isBefore(moment(d.EscrowDate))) {
          d.vesting = 'Pending';
        } else {
          d.vesting = 'Immediate';
        }
        insertedAccruals.push(d.AccrualId.toString());
        result.push(d);
      }
    });
    return result;
  };

  const postStreakProgressActivity = async (data: any) => {
    const currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm:ss.SSS');
    const activity = {
      type: 'Streak Progress',
      srcChannelType: 'MCP',
      srcChannelID: 'Corporate',
      date: currentDate,
      value: 0,
      memberID: memberId!,
      couponCode: data._id
    };
    try {
      let activityRes = await memberActivity(activity, 'persist=false');
      const streakProgress = activityRes && activityRes.data && activityRes.data.streakProgress || {};
      streakProgress.header = !Object.keys(streakProgress).length && !streakProgress.header ?
       'There are no additional details for the streak.' : streakProgress.header;
      streakProgress.disclaimer = (data.policyId && data.policyId.ext && 
        (data.policyId.ext.disclaimer || (data.policyId.goalPolicies[0].ext && data.policyId.goalPolicies[0].ext.disclaimer))) || '';
      return streakProgress;
    } catch (error: any) {
      const errorMessage = error.errorMessage || 'Unable to process Activity';
      errorAlert(errorMessage);
      throw error;
    }
  };

  const cancelStreak = (data: any, action: any) => {
    setSelectedInput(data);
    setFormRefKey(action && action.ref ? action.ref : '');
    setSidenavContent(
      <DynamicForm
        refKey={formRefKey || action.ref}
        record={data}
        memberId={memberId}
        handlers={handlers}
        parentConfig={parentConfig}
      />
    );
    openSidenav();
  };

  const applyProgramFilter = (filter: any) => {
    setCurrentFilter(JSON.parse(JSON.stringify(filter)));
  };

  const populateStreaks = async () => {
    if (!currentFilter) return;

    let filter = currentFilter;
    setProgramChoosen(filter.programName);
    const { CTL_GROUPS } = serverInfo || {};    
    let ctlGroups = CTL_GROUPS ? CTL_GROUPS.split(',') : "";
    let memberIds: string[] = [];
    
    if (showCurrentMemberStreaks) {
      memberIds.push(memberId!);
    } else if (Array.isArray(filter.memberIds[0])) {
      filter.memberIds.forEach((ele: string[]) => {
        memberIds = memberIds.concat(ele);
      });
    }
    
    let memberStreaks: any[] = [];
    for (let memberIdValue of memberIds) {
      let memberParams = {
        populate: JSON.stringify([{path: "program", select: "name"},{path: "streaks.policyId"}]),
        query: JSON.stringify({ _id: memberIdValue })
      };
      let queryParams = {
        populate: JSON.stringify([{path: "policyId"}]),
        query: JSON.stringify({memberId: memberIdValue})
      };
      let streakhistories: any[] = [];
      // streakhistories = await getMemberStreakHistories(queryParams);
      let member = await populateMember(memberParams);
      member = member[0];
      member.streaks = member.streaks.concat(streakhistories);
      member.streaks.forEach((streak: any) => {
        if (streak.ctlGroup && ctlGroups && !ctlGroups.includes(streak.ctlGroup)) {
          return;
        }
        let streakPolicy = streak.policyId;
        let param: any;
        if(deadlineParam){
          param = _.get(streak, deadlineParam);
          var isoDateRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?([+-]\d{2}:\d{2}|Z)$/;
          if(!isoDateRegex.test(param)){
            param = null;
          }
        }
        streak.goals.forEach((goal: any) => {
          let startDate = streak.startedAt;
          let goalPolicy = streakPolicy.goalPolicies.find((x: any) => x.name === goal.name);
          if(goalPolicy) { 
            if(goalPolicy.timeLimit){
              if(param){
                goal.goalDeadline = param;
              }else{
                if(goalPolicy.timeLimitSnap === "Start of Streak"){
                  goal.goalDeadline = moment(startDate).add(goalPolicy.timeLimit, 'minute').toDate();
                } else {
                  if(goal.status !== "Not Started"){
                    startDate = goal.startedAt;
                    goal.goalDeadline = moment(startDate).add(goalPolicy.timeLimit, 'minute').toDate();
                  }
                }
              }
            }   
            goal.desc = goalPolicy.description;
            goal.disclaimer = goalPolicy.ext && goalPolicy.ext.disclaimer;
            goal.bonusValue = goal.ext && goal.ext.bonusValue;
            if (!streakPolicy.memLevelOverride) {
              goal.target = goalPolicy.target;
              goal.bonusValue = goalPolicy.ext && goalPolicy.ext.bonusValue;
            }
          }
        });
        memberStreaks.push(streak);
      });
    }
    setData(memberStreaks);
  };

  const fetchMemberinfo = async (): Promise<any> => {
    let programs = await getMemberPrograms();
    if (!programs.length) {
      const programDtls = await generateProgramDetails(memberId!);
      programs = getMemberPrograms();
      programs = (programs.length? programs : programDtls?.programs) || [];
    }
    setQuickFilters(programs);
     programs = programs.map((e: any)=> ({...e, currentPage : 'streaks'}));
    let activeFilter: any = programs.find((e: any)=>e.active);
    if (activeFilter) {
      setCurrentFilter(activeFilter);
    }
  };

  const handlers = {
    fetchData: loadGoalDetails,
    populateStreaks,
    populateESLogs: loadStreakEventLogs,
    populateAccrualESLogs,
    fetchSideNavData: fetchStreakEventAct,
    postStreakProgressActivity,
    streakCancel: cancelStreak,
    applyProgramFilter
  };

  return (
    <Box>
      <Banner memberId={memberId} name="memberstreak" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography {...({ variant: "title-large", sx: { m: 0 } } as any)} className="host-large-title">{tabName}</Typography>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {config && (
          <DynamicTable
            rows={data}
            config={config}
            handlers={handlers}
            permissions={permissions}
            currentFilters={currentFilter}
            currentProgram={programChoosen}
            quickFilters={quickFilters}
            parentConfig={parentConfig}
          />
        )}
      </Box>
    </Box>
  );
};

export default MemberStreak;

