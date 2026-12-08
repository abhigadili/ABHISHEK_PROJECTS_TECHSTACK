import { DaySchedule } from "../components/Schedule";

interface CreateRule {
    actions: ActionOrCondition[];
    addToLog?: boolean;
    applicableMemberStatus: string[];
    availability?: Availabity;
    availableBudget?: number;
    availableRedemptions?: number;
    bonusType: string;
    bonusValue: number;
    budget?: number;
    canPreview?: boolean;
    conditions: ActionOrCondition[];
    controlGroups: Groups[];
    coolOffPeriod?: number;
    countLimit?: number;
    createdAt?: string;
    createdBy?: string;
    desc: string;
    divisions: Groups[];
    effectiveFrom: Date | null;
    effectiveTo?: Date | null;
    excludedExpectedQty?: number;
    //ext: string;
    isGateRule?: boolean;
    locations?: LocationConfig;
    mandatoryExpectedQty?: number;
    mandatoryProducts: ProductConfig;
    mandatorySegments: Groups[];
    maxActivityAge: string;
    name: string;
    org: string;
    perDayLimit?: number;
    perOfferLimit?: number;
    perWeekLimit?: number;
    primaryExpectedQty?: number;
    primaryProducts?: ProductConfig;
    priority?: number;
    program: string;
    ruleExecutionType?: string;
    ruleFolder: string;
    secondaryExpectedQty?: number;
    secondaryProducts?: ProductConfig;
    segments: Groups[];
    tertiaryExpectedQty?: number;
    tertiaryProducts?: ProductConfig;
    tierPolicyLevels: TierPolicy[];
    updatedAt?: string;
    updatedBy?: string;
    isPromo?: boolean;
}

export interface Availabity {
    sunday: DaySchedule;
    monday: DaySchedule;
    tuesday: DaySchedule;
    wednesday: DaySchedule;
    thursday: DaySchedule;
    friday: DaySchedule;
    saturday: DaySchedule;
}

interface DaywiseAvailabity {
    isEnabled: boolean;
    startHours: number;
    startMins: number;
    endHours: number;
    endMins: number;
}

interface LocationConfig {
    name: string;
    isIncluded: boolean;
    inclusionParams: string;
    isWildCardSearch: boolean;
    query: string;
}

interface ProductConfig {
    name: string;
    isDisabled: boolean;
    isIncluded: boolean;
    inclusionParams: string;
    isWildCardSearch: boolean;
    query: string;
    count?: number;
    isORQuery?: boolean;
    namedList?: string;
}

export interface ActionOrCondition {
    name: string;
    logicJSON: string;
    _id?: string;
}

interface Groups {
    _id: string;
}

interface TierPolicy {
    level: string;
    policyId: string;
}

export default CreateRule;