interface EnrollSettings {
    autoEnroll: boolean;
    maxActivityAge: number;
    generateEnrollmentBonus: boolean;
    trashVisibility: boolean;
    defaultUTCOffset: number;
    activityBasedExpFilter: any[];
    enableCardValidation: boolean;
    cardTypesToValidate: any[];
    weekStartDay: string;
    isMultiNational: boolean;
    shareIds: boolean;
    isMergeAnActivity: boolean;
    redemptionOrder: string;
    accountingTypeOrder: string;
    restictManualAddsToAppeasements: boolean;
    checkDuplicateTxn: boolean;
    mergeConfig: string;
    gracePeriod: number;
    effectiveGracePeriod: number;
    locationOverride: boolean;
    disOriginalMemIdHisLookup: boolean;
    overrideSaveOnActivity: boolean;
    raiseActivityLogEvent: boolean;
    optimizeActLog: boolean;
    disableEsLogsLookUp: boolean;
    raiseMetricEventPerInstance: boolean;
  }
  
  interface Program {
    name: string;
    org: string;
    enrollSettings: EnrollSettings;
    structureVersion: number;
    version: number;
    rules: string;
    streaks: string;
    flow: string;
    lastPublished: string;
    hasChanges: boolean;
    divisions: string[];
    _id: string;
    createdAt: string;
    updatedAt: string;
    createdBy: string;
    updatedBy: string;
  }
  