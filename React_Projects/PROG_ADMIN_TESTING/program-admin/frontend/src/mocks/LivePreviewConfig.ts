import LivePreviewModel from "../interfaces/LivePreviewModel";

const LivePreviewConfig: LivePreviewModel[] = [
    {
        configName: "General Configuration",
        showPreview: true,
        previewId:'generalConfig',
        config: [
            { keyName: "name", DisplayName: "Rule Name" },
            { keyName: "ruleExecutionType", DisplayName: "Rule Type" },
            { keyName: "bonusType", DisplayName: "Bonus Type" },
            { keyName: "bonusValue", DisplayName: "Bonus Value" },
            { keyName: "ruleFolder", DisplayName: "Promo Folder" }
        ]
    },
    {
        configName: "Schedule",
        showPreview: true,
        previewId:'schedule',
        config: [
            { keyName: "effectiveFrom", DisplayName: "Start Date" },
            { keyName: "effectiveTo", DisplayName: "End Date" },
            { keyName: "coolOffPeriod", DisplayName: "Cool Off Period (mins)" }
        ]
    },
    {
        configName: "Limits & Budgets",
        showPreview: true,
        previewId:'limitsAndBudgets',
        config: [
            { keyName: "perDayLimit", DisplayName: "Usage Limits - Per Day" },
            { keyName: "perWeekLimit", DisplayName: "Usage Limits - Per Week" },
            { keyName: "perOfferLimit", DisplayName: "Usage Limits - Per Offer" }
        ]
    }
];
export default LivePreviewConfig;