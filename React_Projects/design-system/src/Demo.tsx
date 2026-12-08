import { BasicTreeView, type TreeNode } from "./components/common";

export function Demo() {
    const customTreeData = [
        {
            id: '1',
            label: 'Member Management',
            type: 'folder',
            children: [
                {
                    id: '2',
                    label: 'Members',
                    type: 'file',
                    children: [
                        { id: '3', label: 'Account', type: 'document', badge: 'Core' },
                        { id: '4', label: 'Member', type: 'document', badge: 'Core' },
                        { id: '5', label: 'User', type: 'document', badge: 'Core' },
                        { id: '6', label: 'MemberPreference', type: 'document', badge: 'Config' },
                        { id: '7', label: 'MemberSegment', type: 'folder', badge: 'Group' },
                    ],
                },
                {
                    id: '8',
                    label: 'Identification',
                    type: 'folder',
                    children: [
                        { id: '9', label: 'LoyaltyCard', type: 'document', badge: 'Core' },
                        { id: '10', label: 'LoyaltyID', type: 'document', badge: 'Core' },
                    ],
                },
                {
                    id: '11',
                    label: 'Segmentation',
                    type: 'folder',
                    children: [
                        { id: '12', label: 'Segment', type: 'folder', badge: 'Core' },
                        { id: '13', label: 'DMA', type: 'document', badge: 'Geo' },
                    ],
                },
            ],
        },
        {
            id: '14',
            label: 'Rewards & Offers',
            type: 'folder',
            children: [
                {
                    id: '15',
                    label: 'Rewards',
                    type: 'file',
                    children: [
                        { id: '16', label: 'Reward', type: 'document', badge: 'Core' },
                        { id: '17', label: 'RewardPolicy', type: 'document', badge: 'Policy' },
                        { id: '18', label: 'Badge', type: 'document', badge: 'Core' },
                    ],
                },
                {
                    id: '19',
                    label: 'Offers & Promotions',
                    type: 'folder',
                    children: [
                        { id: '20', label: 'Offer', type: 'document', badge: 'Core' },
                        { id: '21', label: 'Referral', type: 'document', badge: 'Core' },
                    ],
                },
                {
                    id: '22',
                    label: 'Goals & Streaks',
                    type: 'folder',
                    children: [
                        { id: '23', label: 'Goal', type: 'document', badge: 'Core' },
                        { id: '24', label: 'GoalPolicy', type: 'document', badge: 'Policy' },
                        { id: '25', label: 'Streak', type: 'document', badge: 'Core' },
                        { id: '26', label: 'StreakPolicy', type: 'document', badge: 'Policy' },
                    ],
                },
            ],
        },
        {
            id: '27',
            label: 'Program Management',
            type: 'folder',
            children: [
                {
                    id: '28',
                    label: 'Programs',
                    type: 'folder',
                    children: [
                        { id: '29', label: 'Program', type: 'folder', badge: 'Core' },
                        { id: '30', label: 'Tier', type: 'document', badge: 'Core' },
                        { id: '31', label: 'TierPolicy', type: 'document', badge: 'Policy' },
                    ],
                },
                {
                    id: '32',
                    label: 'Purse Management',
                    type: 'folder',
                    children: [
                        { id: '33', label: 'Purse', type: 'document', badge: 'Core' },
                        { id: '34', label: 'PursePolicy', type: 'document', badge: 'Policy' },
                    ],
                },
                {
                    id: '35',
                    label: 'Partners',
                    type: 'folder',
                    children: [
                        { id: '36', label: 'Partner', type: 'document', badge: 'Core' },
                    ],
                },
            ],
        },
        {
            id: '37',
            label: 'Transaction & Activity',
            type: 'folder',
            children: [
                {
                    id: '38',
                    label: 'Transactions',
                    type: 'folder',
                    children: [
                        { id: '39', label: 'LineItem', type: 'document', badge: 'Core' },
                        { id: '40', label: 'TenderItem', type: 'document', badge: 'Core' },
                    ],
                },
                {
                    id: '41',
                    label: 'Activity Tracking',
                    type: 'folder',
                    children: [
                        { id: '42', label: 'Activity', type: 'document', badge: 'Core' },
                    ],
                },
            ],
        },
        {
            id: '43',
            label: 'Product & Location',
            type: 'folder',
            children: [
                {
                    id: '44',
                    label: 'Products',
                    type: 'folder',
                    children: [
                        { id: '45', label: 'Product', type: 'document', badge: 'Core' },
                    ],
                },
                {
                    id: '46',
                    label: 'Locations',
                    type: 'folder',
                    children: [
                        { id: '47', label: 'Location', type: 'document', badge: 'Core' },
                    ],
                },
            ],
        },
        {
            id: '48',
            label: 'Rules & Configuration',
            type: 'folder',
            children: [
                {
                    id: '49',
                    label: 'Rules Engine',
                    type: 'folder',
                    children: [
                        { id: '50', label: 'Rule', type: 'document', badge: 'Core' },
                        { id: '51', label: 'RuleFolder', type: 'folder', badge: 'Core' },
                    ],
                },
                {
                    id: '52',
                    label: 'Custom Data',
                    type: 'folder',
                    children: [
                        { id: '53', label: 'CustomData', type: 'document', badge: 'Core' },
                        { id: '54', label: 'CustomExpression', type: 'document', badge: 'Core' },
                    ],
                },
                {
                    id: '55',
                    label: 'Enumerations',
                    type: 'folder',
                    children: [
                        { id: '56', label: 'Enum', type: 'document', badge: 'Core' },
                    ],
                },
            ],
        },
    ] as TreeNode[]
    return (
        <>
            <BasicTreeView
                data={customTreeData}
                multiSelect={true}
                defaultExpanded={['1', '14']}
                defaultSelected={['3']}
                onNodeSelect={(nodeIds) => console.log('Selected:', nodeIds)}
                onNodeToggle={(nodeIds) => console.log('Expanded:', nodeIds)}
            />
        </>
    );
}