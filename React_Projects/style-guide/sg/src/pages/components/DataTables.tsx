import { Table as TableIcon } from "lucide-react";
import React, { useState, useEffect } from "react";
// import { Button, Drawer } from '@lm-org/rds';

import { AccessibilitySection } from "../../components/AccessibilitySection";
import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { PageHeader } from "../../components/PageHeader";
import { PageNavigation } from "../../components/PageNavigation";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import {
  Accordion, AccountAvatar,
  SelectableDataGrid,
  Card,
  CardContent,
  CardDescription,
  CardTitle,
  Checkbox,
  DetailsDataGrid,
  DragDropDataGrid,
  Drawer,
  type GridColDef,
  HierarchicalDataGrid,
  Card as M3Card,
  NestedDataGrid,
  SectionHeader,
  SimpleDataGrid,
  Skeleton,
  StatusChip
} from "../../index";
import { GridRowSelectionModel } from "@mui/x-data-grid";

// --- Loyalty Solutions Sample Data ---
const sampleCustomers = Array.from({ length: 20 }).map((_, i) => ({
  id: i + 1,
  businessName: `Loyalty Partner ${i + 1}`,
  contactEmail: `partner${i + 1}@loyalty.com`,
  accountManager: `Manager ${(i % 5) + 1}`,
  status: ["active", "inactive", "pending", "trial", "suspended"][i % 5],
  plan: ["Enterprise", "Premium", "Standard", "Basic", "Starter"][i % 5],
  location: ["New York", "San Francisco", "London", "Berlin", "Tokyo"][i % 5],
  engagement: Math.floor(Math.random() * 100),
  monthlyRevenue: Math.floor(Math.random() * 100000),
  memberCount: Math.floor(Math.random() * 5000000),
  joinDate: new Date(2020, i % 12, ((i * 2) % 28) + 1),
  tags: ["Retail", "Restaurant", "Travel", "Finance", "Healthcare"].slice(0, (i % 3) + 1),
  lastActivity: new Date(2024, 6, 20 - (i % 20)),
  totalRevenue: Math.floor(Math.random() * 5000000),
  programsCount: (i % 4) + 1,
  apiCalls: Math.floor(Math.random() * 10000000),
  points: Math.floor(Math.random() * 100000),
  highlight: i % 4 === 0, // Every 4th row will be highlighted
}));

const treeRows = [
  {
    id: 1,
    path: ["Loyalty Partner 1"],
    businessName: "Loyalty Partner 1",
    status: "active",
    plan: "Enterprise",
  },
  {
    id: 2,
    path: ["Loyalty Partner 1", "Rewards Program"],
    businessName: "Rewards Program",
    status: "active",
    plan: "Enterprise",
  },
  {
    id: 3,
    path: ["Loyalty Partner 1", "Rewards Program", "Points System"],
    businessName: "Points System",
    status: "active",
    plan: "Enterprise",
  },
  {
    id: 4,
    path: ["Loyalty Partner 1", "Rewards Program", "Tier System"],
    businessName: "Tier System",
    status: "active",
    plan: "Enterprise",
  },
  {
    id: 5,
    path: ["Loyalty Partner 2"],
    businessName: "Loyalty Partner 2",
    status: "inactive",
    plan: "Premium",
  },
  {
    id: 6,
    path: ["Loyalty Partner 2", "Loyalty Program"],
    businessName: "Loyalty Program",
    status: "inactive",
    plan: "Premium",
  },
  {
    id: 7,
    path: ["Loyalty Partner 2", "Loyalty Program", "Rewards Engine"],
    businessName: "Rewards Engine",
    status: "inactive",
    plan: "Premium",
  },
  {
    id: 8,
    path: ["Loyalty Partner 3"],
    businessName: "Loyalty Partner 3",
    status: "pending",
    plan: "Standard",
  },
  {
    id: 9,
    path: ["Loyalty Partner 3", "Customer Rewards"],
    businessName: "Customer Rewards",
    status: "pending",
    plan: "Standard",
  },
  {
    id: 10,
    path: ["Loyalty Partner 3", "Customer Rewards", "Gamification"],
    businessName: "Gamification",
    status: "pending",
    plan: "Standard",
  },
];

const reorderRows = [
  {
    id: 1,
    brand: "Reward Plus",
    country: "USA",
    founded: 2012,
    revenue: "$18.4M",
    ceo: "Alex Morgan",
  },
  {
    id: 2,
    brand: "Member Max",
    country: "Canada",
    founded: 2010,
    revenue: "$12.2M",
    ceo: "Jamie Lee",
  },
  {
    id: 3,
    brand: "Loyalty Hub",
    country: "UK",
    founded: 2014,
    revenue: "$9.6M",
    ceo: "Sam Parker",
  },
  {
    id: 4,
    brand: "Perks Club",
    country: "Germany",
    founded: 2011,
    revenue: "$7.8M",
    ceo: "Riley Chen",
  },
  {
    id: 5,
    brand: "Points Pro",
    country: "India",
    founded: 2015,
    revenue: "$6.3M",
    ceo: "Jordan Patel",
  },
  {
    id: 6,
    brand: "Tier Works",
    country: "Japan",
    founded: 2013,
    revenue: "$8.1M",
    ceo: "Taylor Kim",
  },
  {
    id: 7,
    brand: "Engage Now",
    country: "Australia",
    founded: 2016,
    revenue: "$5.2M",
    ceo: "Avery Scott",
  },
  {
    id: 8,
    brand: "Perk Path",
    country: "Brazil",
    founded: 2017,
    revenue: "$4.4M",
    ceo: "Casey Rivera",
  },
  {
    id: 9,
    brand: "Reward Loop",
    country: "France",
    founded: 2009,
    revenue: "$10.0M",
    ceo: "Morgan Blake",
  },
  {
    id: 10,
    brand: "Loyalty Cloud",
    country: "Singapore",
    founded: 2018,
    revenue: "$11.6M",
    ceo: "Drew Collins",
  },
];

// --- Advanced Data Table Mock Data ---
const mockRunHistoryData = [
  {
    id: '1',
    _id: '677abc123def456',
    integrationId: { _id: 'int_1', name: 'Customer Data Sync' },
    partner: { _id: 'partner_1', name: 'Enterprise Corp' },
    status: 'published',
    startTime: '2024-01-15T10:30:00Z',
    endTime: '2024-01-15T10:45:30Z',
    duration: 15.5,
    recordsProcessed: 1250,
    filesProcessed: 3,
    rcxProcess: 'customerImport',
    rcxProcessLabel: 'Customer Import',
    isHostingPartner: true,
    executionId: 'exec_001',
    errorMessage: null,
    lastUpdatedBy: { _id: 'user_1', login: 'jdoe', name: 'John Doe', email: 'john.doe@example.com' },
    lastUpdatedAt: '2025-03-10T11:08:00Z',
    actions: [
      {
        iconname: "FileText",
        toolTip: "View Execution Log",
        clickHandler: "log"
      },
      {
        iconname: "Eye",
        toolTip: "View Details",
        clickHandler: "info",
      },
      {
        iconname: "Trash2",
        toolTip: "Delete Run History",
        clickHandler: "delete",
        className: "text-[--md-sys-color-error]",
        condition: (row: any) => row.status !== 'running'
      }
    ]
  },
  {
    id: '2',
    _id: '677abc789def012',
    integrationId: { _id: 'int_2', name: 'Product Catalog Sync' },
    partner: { _id: 'partner_2', name: 'Retail Solutions Ltd Retail Solutions Ltd Retail Solutions LtdRetail Solutions LtdRetail Solutions LtdRetail Solutions Ltd' },
    status: 'revision',
    startTime: '2024-01-15T09:15:00Z',
    endTime: '2024-01-15T09:17:45Z',
    duration: 2.75,
    recordsProcessed: 0,
    filesProcessed: 1,
    rcxProcess: 'productSync',
    rcxProcessLabel: 'Product Synchronization',
    isHostingPartner: false,
    executionId: 'exec_002',
    errorMessage: 'Connection timeout after 30 seconds',
    lastUpdatedBy: { _id: 'user_2', login: 'jdoe', name: 'John Doe', email: 'john.doe@example.com' },
    lastUpdatedAt: '2025-03-10T11:09:00Z',
    actions: [
      {
        iconname: "FileText",
        toolTip: "View Execution Log",
        clickHandler: "log"
      },
      {
        iconname: "Eye",
        toolTip: "View Details",
        clickHandler: "info",
      },
      {
        iconname: "Play",
        toolTip: "Retry Integration",
        clickHandler: "retry",
        condition: (row: any) => row.status === 'failed'
      },
      {
        iconname: "Trash2",
        toolTip: "Delete Run History",
        clickHandler: "delete",
        className: "text-[--md-sys-color-error]",
        condition: (row: any) => row.status !== 'running'
      }
    ]
  },
  {
    id: '3',
    _id: '677abc345def678',
    integrationId: { _id: 'int_3', name: 'Invoice Processing' },
    partner: { _id: 'partner_3', name: 'Finance Systems Inc' },
    status: 'processing',
    startTime: '2024-01-15T11:00:00Z',
    endTime: null,
    duration: null,
    recordsProcessed: 450,
    filesProcessed: 2,
    rcxProcess: 'invoiceProcess',
    rcxProcessLabel: 'Invoice Processing',
    isHostingPartner: false,
    executionId: 'exec_003',
    errorMessage: null,
    lastUpdatedBy: { _id: 'user_3', username: 'jdoe', name: 'John Doe', email: 'john.doe@example.com' },
    lastUpdatedAt: '2025-03-10T11:09:00Z',
    actions: [
      {
        iconname: "FileText",
        toolTip: "View Execution Log",
        clickHandler: "log"
      },
      {
        iconname: "Eye",
        toolTip: "View Details",
        clickHandler: "info",
      },
      {
        iconname: "Pause",
        toolTip: "Stop Integration",
        clickHandler: "stop",
        condition: (row: any) => row.status === 'running'
      }
    ]
  },
  {
    id: '4',
    _id: '677abc901def234',
    integrationId: { _id: 'int_1', name: 'Customer Data Sync' },
    partner: { _id: 'partner_4', name: 'Global Trading Co' },
    status: 'succeeded',
    startTime: '2024-01-15T08:20:00Z',
    endTime: '2024-01-15T08:35:12Z',
    duration: 15.2,
    recordsProcessed: 890,
    filesProcessed: 2,
    rcxProcess: 'customerImport',
    rcxProcessLabel: 'Customer Import',
    isHostingPartner: true,
    executionId: 'exec_004',
    errorMessage: null,
    lastUpdatedBy: { _id: 'user_4', displayName: 'davidb', name: 'David Brown', email: 'david.brown@example.com' },
    lastUpdatedAt: '2025-03-10T11:08:00Z',
    actions: [
      {
        iconname: "FileText",
        toolTip: "View Execution Log",
        clickHandler: "log"
      },
      {
        iconname: "Eye",
        toolTip: "View Details",
        clickHandler: "info",
      },
      {
        iconname: "Trash2",
        toolTip: "Delete Run History",
        clickHandler: "delete",
        className: "text-[--md-sys-color-error]",
        condition: (row: any) => row.status !== 'running'
      }
    ]
  },
  {
    id: '5',
    _id: '677abc567def890',
    integrationId: { _id: 'int_4', name: 'Inventory Update' },
    partner: { _id: 'partner_5', name: 'Warehouse Systems' },
    status: 'paused',
    startTime: null,
    endTime: null,
    duration: null,
    recordsProcessed: 0,
    filesProcessed: 0,
    rcxProcess: 'inventorySync',
    rcxProcessLabel: 'Inventory Synchronization',
    isHostingPartner: false,
    executionId: 'exec_005',
    errorMessage: null,
    lastUpdatedBy: { _id: 'user_5', fullName: 'asmith', name: 'Alice Smith', email: 'alice.smith@example.com' },
    lastUpdatedAt: '2025-10-01T11:15:00Z',
    actions: [
      {
        iconname: "FileText",
        toolTip: "View Execution Log",
        clickHandler: "log"
      },
      {
        iconname: "Eye",
        toolTip: "View Details",
        clickHandler: "info",
      },
      {
        iconname: "Trash2",
        toolTip: "Delete Run History",
        clickHandler: "delete",
        className: "text-[--md-sys-color-error]",
        condition: (row: any) => row.status !== 'running'
      }
    ]
  },
  {
    id: '6',
    _id: '677abc999def111',
    integrationId: { _id: 'int_5', name: 'Order Management System' },
    partner: { _id: 'partner_6', name: 'E-commerce Solutions' },
    status: 'published',
    startTime: '2024-01-15T14:20:00Z',
    endTime: '2024-01-15T14:28:15Z',
    duration: 8.25,
    recordsProcessed: 2100,
    filesProcessed: 5,
    rcxProcess: 'orderSync',
    rcxProcessLabel: 'Order Synchronization',
    isHostingPartner: false,
    executionId: 'exec_006',
    errorMessage: null,
    actions: [
      {
        iconname: "FileText",
        toolTip: "View Execution Log",
        clickHandler: "log"
      },
      {
        iconname: "Eye",
        toolTip: "View Details",
        clickHandler: "info",
      },
      {
        iconname: "Trash2",
        toolTip: "Delete Run History",
        clickHandler: "delete",
        className: "text-[--md-sys-color-error]",
        condition: (row: any) => row.status !== 'running'
      }
    ]
  },
  {
    id: '7',
    _id: '677abc888def222',
    integrationId: { _id: 'int_6', name: 'Payment Gateway Integration' },
    partner: { _id: 'partner_7', name: 'FinTech Partners' },
    status: 'publishfailed',
    startTime: '2024-01-15T16:45:00Z',
    endTime: '2024-01-15T16:47:30Z',
    duration: 2.5,
    recordsProcessed: 0,
    filesProcessed: 1,
    rcxProcess: 'paymentSync',
    rcxProcessLabel: 'Payment Processing',
    isHostingPartner: true,
    executionId: 'exec_007',
    errorMessage: 'Invalid API credentials provided',
    actions: [
      {
        iconname: "FileText",
        toolTip: "View Execution Log",
        clickHandler: "log"
      },
      {
        iconname: "Eye",
        toolTip: "View Details",
        clickHandler: "info",
      },
      {
        iconname: "Play",
        toolTip: "Retry Integration",
        clickHandler: "retry",
        condition: (row: any) => row.status === 'failed'
      },
      {
        iconname: "Trash2",
        toolTip: "Delete Run History",
        clickHandler: "delete",
        className: "text-[--md-sys-color-error]",
        condition: (row: any) => row.status !== 'running'
      }
    ]
  },
  {
    id: '8',
    _id: '677abc777def333',
    integrationId: { _id: 'int_7', name: 'Analytics Data Pipeline' },
    partner: { _id: 'partner_8', name: 'Data Insights Corp' },
    status: 'publishpending',
    startTime: '2024-01-15T18:00:00Z',
    endTime: null,
    duration: null,
    recordsProcessed: 15600,
    filesProcessed: 12,
    rcxProcess: 'analyticsSync',
    rcxProcessLabel: 'Analytics Data Sync',
    isHostingPartner: false,
    executionId: 'exec_008',
    errorMessage: null,
    actions: [
      {
        iconname: "FileText",
        toolTip: "View Execution Log",
        clickHandler: "log"
      },
      {
        iconname: "Eye",
        toolTip: "View Details",
        clickHandler: "info",
      },
      {
        iconname: "Pause",
        toolTip: "Stop Integration",
        clickHandler: "stop",
        condition: (row: any) => row.status === 'running'
      }
    ]
  },
];

// --- Custom Renderers ---
const renderAvatar = (params: any) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      height: 24,
    }}
  >
    <AccountAvatar name={params.value} />
  </div>
);
const renderStatus = (params: any) => (
  <div style={{ display: "flex", alignItems: "center", height: 24 }}>
    <StatusChip status={params.value} />
  </div>
);
const renderTier = (params: any) => (
  <div style={{ display: "flex", alignItems: "center", height: 24 }}>
    <span>{params.value}</span>
  </div>
);

// --- Column Definitions ---
const basicColumns: GridColDef[] = [
  {
    field: "id",
    headerName: "ID",
    width: 120,
    minWidth: 110,
    headerAlign: "center",
    align: "center",
    type: "number",
  },
  {
    field: "businessName",
    headerName: "Partner Name",
    flex: 1,
    minWidth: 180,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
  {
    field: "contactEmail",
    headerName: "Email",
    flex: 1,
    minWidth: 180,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
  {
    field: "status",
    headerName: "Status",
    width: 120,
    renderCell: renderStatus,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
  {
    field: "plan",
    headerName: "Tier",
    width: 120,
    renderCell: renderTier,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
  {
    field: "points",
    headerName: "Points",
    width: 120,
    type: "number",
    align: "left",
    headerAlign: "left",
  },
];

const treeColumns: GridColDef[] = [
  {
    field: "businessName",
    headerName: "Partner Name",
    flex: 1,
    minWidth: 180,
    type: "string",
    align: "left",
    headerAlign: "left",
  },
  {
    field: "status",
    headerName: "Status",
    width: 120,
    renderCell: (params: any) => <StatusChip status={params.value} />,
    type: "string",
    align: "left",
    headerAlign: "left",
  },
  {
    field: "plan",
    headerName: "Plan",
    width: 120,
    type: "string",
    align: "left",
    headerAlign: "left",
  },
];

const expandableColumns: GridColDef[] = [
  {
    field: "id",
    headerName: "ID",
    width: 120,
    minWidth: 110,
    headerAlign: "center",
    align: "center",
    type: "number",
  },
  {
    field: "businessName",
    headerName: "Partner Name",
    flex: 1,
    minWidth: 180,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
  {
    field: "contactEmail",
    headerName: "Email",
    flex: 1,
    minWidth: 180,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
  {
    field: "status",
    headerName: "Status",
    width: 120,
    renderCell: renderStatus,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
  {
    field: "plan",
    headerName: "Tier",
    width: 120,
    renderCell: renderTier,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
  {
    field: "accountManager",
    headerName: "Manager",
    flex: 1,
    minWidth: 140,
    renderCell: renderAvatar,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
];

const columns: GridColDef[] = [
  {
    field: "brand",
    headerName: "Program Name",
    flex: 1,
    minWidth: 140,
    type: "string",
    align: "left",
    headerAlign: "left",
  },
  {
    field: "country",
    headerName: "Country",
    width: 120,
    type: "string",
    align: "left",
    headerAlign: "left",
  },
  {
    field: "founded",
    headerName: "Founded",
    width: 100,
    type: "number",
    align: "left",
    headerAlign: "left",
  },
  {
    field: "revenue",
    headerName: "Revenue",
    width: 120,
    type: "string",
    align: "left",
    headerAlign: "left",
  },
  {
    field: "ceo",
    headerName: "CEO",
    flex: 1,
    minWidth: 140,
    type: "string",
    align: "left",
    headerAlign: "left",
  },
];


const DataTables: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  // Row reordering state
  const [reorderRowsState, setReorderRowsState] = useState(reorderRows);
  const [reorderColumns, setReorderColumnsState] = useState(columns);

  // Enhanced table state
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [showCheckboxes, setShowCheckboxes] = useState(true);
   const [selection, setSelection] = useState<GridRowSelectionModel>({ type: "include", ids: new Set([]) });

  const [showDrawer, setShowDrawer] = useState(false);
  const [selectedDescription, setSelectedDescription] = useState('');

  // --- Nested Data Table Sample Data ---
  const showSelectedColDescription = (row: any, value: any) => {
    console.log('Clicked row:', row, 'Value:', value);
    // alert(`Clicked: ${value}`);
    setSelectedDescription(value);
    setShowDrawer(true);
  };

  const programPolicyColumns: (GridColDef & { triggerClickAction?: (row: any, value: any) => void })[] = [
    {
      field: "id",
      headerName: "ID",
      width: 120,
      minWidth: 110,
      headerAlign: "center",
      align: "center",
      type: "number",
    },
    {
      field: "programName",
      headerName: "Program Name",
      width: 150,
      minWidth: 120,
      headerAlign: "left",
      align: "left",
      type: "string",
    },
    {
      field: "policyName",
      headerName: "Policy Name",
      flex: 1,
      minWidth: 180,
      headerAlign: "left",
      align: "left",
      type: "string",
    },
    {
      field: "policyDescription",
      headerName: "Policy Description",
      flex: 1,
      minWidth: 300,
      headerAlign: "left",
      align: "left",
      type: "string",
      triggerClickAction: showSelectedColDescription
    },
    {
      field: "createdBy",
      headerName: "Created By",
      flex: 1,
      minWidth: 190,
      // cellClassName:'!w-[100%]',
      // cellClassName:'MuiDataGrid-last-cell',
      headerAlign: "left",
      align: "left",
      type: "string"
    },
  ];

  const nestedColumns: (GridColDef & { triggerClickAction?: (row: any, value: any) => void })[] = [
    {
      field: "name",
      headerName: "Name",
      flex: 1,
      minWidth: 180,
      headerAlign: "left",
      align: "left",
      type: "string",
    },
    {
      field: "description",
      headerName: "Description",
      flex: 1,
      minWidth: 200,
      headerAlign: "left",
      align: "left",
      type: "string",
    },
    {
      field: "discount",
      headerName: "Discount",
      width: 120,
      headerAlign: "left",
      align: "left",
      type: "number",
    },
    {
      field: "currency",
      headerName: "Currency",
      width: 120,
      headerAlign: "left",
      align: "left",
      type: "string",
    },
    {
      field: "createdBy",
      headerName: "Created By",
      flex: 1,
      minWidth: 150,
      headerAlign: "left",
      align: "left",
      type: "string",
    },
  ];

  const sampleProgramPolicies = ['Reward Policies 1', 'Promo Policies 1', 'Streak Policies 1', 'Purse Policies 1', 'Tier Policies 1', 'Partners 1', 'Promo Code 1', 'Aggregate Policies 1', 'Reward Policies 2', 'Promo Policies 2', 'Streak Policies 2', 'Purse Policies 2', 'Tier Policies 2', 'Partners 2', 'Promo Code 2', 'Aggregate Policies 2'].map((pol, i) => ({
    id: i + 1,
    programName: `Program ${i + 1}`,
    policyName: `${pol}`,
    policyDescription: `This Program policy ${pol} is created by User${i + 1}@example.com`,
    createdBy: `User${i + 1}@example.com`,
    // Nested policies data
    nestedPolicies: Array.from({ length: (i + 1) }).map((_, j) => ({
      id: `${i + 1}-${j + 1}`,
      policyName: `Policy ${j + 1} for ${pol}`,
      name: `Policy Name ${j + 1}`,
      description: `Description for Policy ${j + 1} under ${pol}`,
      discount: Math.floor(Math.random() * 50) + 10,
      currency: ['USD', 'EUR', 'GBP', 'JPY'][j % 4],
      createdBy: `User${j + 1}@example.com`,
    })),
  }));

  const getNestedRows = (parentRow: any) => {
    return parentRow.nestedPolicies || [];
  };

  // Nested Data Table Example Component
  const NestedDataGridExample: React.FC = () => {
    return (
      <NestedDataGrid
        title="Program Policies"
        description="Expand rows to see associated policies. Click on Program Name or Policy Name columns to trigger actions."
        rows={[]}
        columns={programPolicyColumns}
        nestedColumns={nestedColumns}
        getNestedRows={getNestedRows}
        showNestedTable={true}
        showColumnFilters={true}
        emptyRowsMessage="No program policies found"
      />
    );
  };

  // Status class mapping function - centralized in DataTables
  const getStatusClass = (status: string) => {
    const normalizedStatus = status.toLowerCase().replace(/\s+/g, '');
    switch (normalizedStatus) {
      case 'revision':
      case 'publishpending':
      case 'failed':
      case 'publishfailed':
        return 'status-revision';
      case 'paused':
      case 'processing':
        return 'status-paused';
      case 'published':
      case 'succeeded':
        return 'status-published';
      default:
        return 'status-revision'; // Default fallback
    }
  };

  // Add CSS styles for status badges
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .status {
        height: 25px !important;
        border-radius: 5px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        padding: 2px 4px !important;
        font-size: 12px !important;
        font-weight: 500 !important;
        width: max-content;
      }

      .status-revision {
        border: 1px solid var(--md-sys-color-warning) !important;
        color: var(--md-sys-color-warning) !important;
        background-color: var(--md-sys-color-warning-container) !important;
      }

      .status-publishpending {
        border: 1px solid var(--md-sys-color-warning) !important;
        color: var(--md-sys-color-warning) !important;
        background-color: var(--md-sys-color-warning-container) !important;
      }

      .status-paused {
        border: 1px solid var(--md-sys-color-primary) !important;
        color: var(--md-sys-color-primary) !important;
        background-color: var(--md-sys-color-primary-container) !important;
      }

      .status-published {
        border: 1px solid var(--md-sys-color-success) !important;
        color: var(--md-sys-color-success) !important;
        background-color: var(--md-sys-color-success-container) !important;
      }

      .status-failed {
        border: 1px solid var(--md-sys-color-error) !important;
        color: var(--md-sys-color-error) !important;
        background-color: var(--md-sys-color-error-container) !important;
      }

      .status-publishfailed {
        border: 1px solid var(--md-sys-color-error) !important;
        color: var(--md-sys-color-error) !important;
        background-color: var(--md-sys-color-error-container) !important;
      }

      .status-succeeded {
        border: 1px solid var(--md-sys-color-success) !important;
        color: var(--md-sys-color-success) !important;
        background-color: var(--md-sys-color-success-container) !important;
      }

      .status-processing {
        border: 1px solid var(--md-sys-color-primary) !important;
        color: var(--md-sys-color-primary) !important;
        background-color: var(--md-sys-color-primary-container) !important;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Handler for row order change
  const handleRowOrderChange = (params: any) => {
    const { row, targetIndex } = params;
    const oldIndex = reorderRowsState.findIndex((r) => r.id === row.id);
    if (oldIndex === -1 || oldIndex === targetIndex) return;
    const updated = [...reorderRowsState];
    updated.splice(oldIndex, 1);
    updated.splice(targetIndex, 0, row);
    setReorderRowsState(updated);
  };


  // Enhanced table column definitions
  const enhancedColumns: any[] = [
    {
      name: 'integrationId',
      label: 'Integration Name / Run ID',
      type: 'nameWithTS',
      timestampField: 'startTime',
      clickable: true,
      linkPath: '/integrations/{id}',
      flex: 1,
      minWidth: 300
    },
    {
      name: 'partner',
      label: 'Partner',
      type: 'routerLink',
      clickable: true,
      linkPath: '/partners/{id}',
      width: 180,
      ellipsisMaxLength: 15
    },
    {
      name: 'status',
      label: 'Status',
      type: 'status',
      width: 120
    },
    {
      name: 'isHostingPartner',
      label: 'Hosting Partner',
      type: 'fieldLabel',
      width: 200,
      onCheckboxChange: (checked: boolean, row: any) => {
        row.isHostingPartner = checked;
        setSelectedRow({ ...selectedRow });
      },
      disableCheckbox: (row: any) => row.status === 'processing' || row.status === 'running',
      showCheckboxLabel: true
    },
    {
      name: 'rcxProcessLabel',
      label: 'Process Type',
      type: 'string',
      width: 160
    },
    {
      name: 'duration',
      label: 'Duration',
      type: 'number',
      width: 100
    },
    {
      name: 'recordsProcessed',
      label: 'Records',
      type: 'number',
      width: 100
    },
    {
      name: 'filesProcessed',
      label: 'Files',
      type: 'number',
      width: 80
    },
    {
      name: 'startTime',
      label: 'Start Time',
      type: 'date',
      width: 180
    },
    {
      name: 'endTime',
      label: 'End Time',
      type: 'date',
      width: 180
    },
    {
      name: 'executionId',
      label: 'Execution ID',
      type: 'copy',
      width: 200
    },
    {
      name: 'lastUpdatedBy',
      label: 'Last Updated By',
      type: 'TextWithLabel',
      timestampField: 'lastUpdatedAt',
      width: 200
    },
    {
      name: 'actions',
      label: 'Actions',
      type: 'actions',
      width: 150,
      actions: [
        {
          name: 'view',
          label: 'View Details',
          iconname: 'Eye',
          clickHandler: (row: any) => {
            console.log('View details for:', row.integrationId.name);
            alert(`Viewing details for: ${row.integrationId.name}`);
          },
          toolTip: 'View integration details'
        },
        {
          name: 'edit',
          label: 'Edit',
          iconname: 'SquarePen',
          clickHandler: (row: any) => {
            console.log('Edit integration:', row.integrationId.name);
            alert(`Editing integration: ${row.integrationId.name}`);
          },
          toolTip: 'Edit integration',
          disabled: (row: any) => row.status === 'processing' || row.status === 'running'
        },
        {
          name: 'retry',
          label: 'Retry',
          iconname: 'RotateCcw',
          clickHandler: (row: any) => {
            console.log('Retry integration:', row.integrationId.name);
            alert(`Retrying integration: ${row.integrationId.name}`);
          },
          toolTip: 'Retry integration',
          disabled: (row: any) => row.status !== 'failed' && row.status !== 'publishfailed'
        },
        {
          name: 'pause',
          label: 'Pause',
          iconname: 'Pause',
          clickHandler: (row: any) => {
            console.log('Pause integration:', row.integrationId.name);
            alert(`Pausing integration: ${row.integrationId.name}`);
          },
          toolTip: 'Pause integration',
          disabled: (row: any) => row.status !== 'processing' && row.status !== 'running'
        },
        {
          name: 'delete',
          label: 'Delete',
          iconname: 'Trash2',
          clickHandler: (row: any) => {
            console.log('Delete integration:', row.integrationId.name);
            alert(`Deleting integration: ${row.integrationId.name}`);
          },
          toolTip: 'Delete integration',
          disabled: (row: any) => row.status === 'running' || row.status === 'processing'
        }
      ]
    }
  ];

  // Handle row click
  const handleRowClick = (params: any) => {
    setSelectedRow(params.row);
  };

  // Handle navigation
  const handleNavigate = (path: string) => {
    alert(`Navigate to: ${path}`);
  };

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}

      <PageHeader
        title="Data Tables"
        description="Comprehensive data table components for business apps. Includes filtering, sorting, selection, and more."
        icon={<TableIcon />}
      />

      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">
          <section id="variants" className="mb-12">
            <SectionHeader title="Variants" variant="h2" />

          {/* Simple Data Display */}
          <section id="basic-table" className="mb-12">
            <M3Card className="mb-8">
              <div className="p-6">
                <SectionHeader
                  title="Simple Data Display"
                  description="Displays static data with no interactivity. User for read-only lists."
                />
                <SimpleDataGrid
                  title="Member Summary"
                  description="Simple, readable table for quick scanning. No selection, actions, or filters. Perfect for displaying static data that doesn't require user interaction."
                  rows={[]}
                  columns={basicColumns}
                  showColumnFilters={true}
                />

                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { SimpleDataGrid, StatusChip, type GridColDef } from '@lm-org/rds';`}
                  />
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code above the &apos;return&apos; statement in{" "}
                    <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const renderStatus = (params: any) => (
  <div style={{ display: "flex", alignItems: "center", height: 24 }}>
    <StatusChip status={params.value} />
  </div>
);
const renderTier = (params: any) => (
  <div style={{ display: "flex", alignItems: "center", height: 24 }}>
    <span>{params.value}</span>
  </div>
);
const sampleCustomers = Array.from({ length: 20 }).map((_, i) => ({
  id: i + 1,
  businessName: \`Business \${i + 1}\`,
  contactEmail: \`contact\${i + 1}@example.com\`,
  accountManager: \`Manager \${(i % 5) + 1}\`,
  status: ["active", "inactive", "pending", "trial", "suspended"][i % 5],
  plan: ["Platinum", "Gold", "Silver", "Bronze", "Bronze"][i % 4],
  location: ["New York", "San Francisco", "London", "Berlin", "Tokyo"][i % 5],
  engagement: Math.floor(Math.random() * 100),
  monthlyRevenue: Math.floor(Math.random() * 100000),
  memberCount: Math.floor(Math.random() * 5000000),
  joinDate: new Date(2020, i % 12, ((i * 2) % 28) + 1),
  tags: ["Tag1", "Tag2", "Tag3"].slice(0, (i % 3) + 1),
  lastActivity: new Date(2024, 6, 20 - (i % 20)),
  totalRevenue: Math.floor(Math.random() * 5000000),
  programsCount: (i % 4) + 1,
  apiCalls: Math.floor(Math.random() * 10000000),
  points: Math.floor(Math.random() * 100000),
  highlight: i % 4 === 0, // Every 4th row will be highlighted
}));

// --- Column Definitions ---
const basicColumns: GridColDef[] = [
  {
    field: "id",
    headerName: "ID",
    width: 120,
    minWidth: 110,
    headerAlign: "center",
    align: "center",
    type: "number",
  },
  {
    field: "businessName",
    headerName: "Business name",
    flex: 1,
    minWidth: 180,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
  {
    field: "contactEmail",
    headerName: "Email",
    flex: 1,
    minWidth: 180,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
  {
    field: "status",
    headerName: "Status",
    width: 120,
    renderCell: renderStatus,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
  {
    field: "plan",
    headerName: "Tier",
    width: 120,
    renderCell: renderTier,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
  {
    field: "points",
    headerName: "Points",
    width: 120,
    type: "number",
    align: "left",
    headerAlign: "left",
  },
];`}
                  />
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<SimpleDataGrid
  title="Loyalty Partners"
  description="Simple, readable table for quick scanning. No selection, actions, or filters. Perfect for displaying static data that doesn't require user interaction."
  rows={sampleCustomers}
  columns={basicColumns}
  showColumnFilters={true}
  className='m-6'
/>`}
                  />
                </Accordion>
              </div>
            </M3Card>
          </section>

          {/* Nested Data Table */}
          <section id="nested-table" className="mb-12">
            <M3Card className="mb-8">
              <div className="p-6">
                <SectionHeader
                  title="Nested Data Table"
                  description="Display nested data tables with expandable rows. Click on a row to expand and see associated nested data."
                />
                <NestedDataGridExample />

                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { NestedDataGrid, type GridColDef, Drawer, Card, CardContent, CardDescription, CardTitle } from '@lm-org/rds';`}
                  />
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code above the &apos;return&apos; statement in{" "}
                    <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [showDrawer, setShowDrawer] = useState(false);
const [selectedDescription, setSelectedDescription] = useState('');
const showSelectedColDescription = (row: any, value: any) => {
  console.log('Clicked row:', row, 'Value:', value);
  setSelectedDescription(value);
  setShowDrawer(true);
};

const programPolicyColumns: (GridColDef & { triggerClickAction?: (row: any, value: any) => void })[] = [
  {
    field: "id",
    headerName: "ID",
    width: 120,
    minWidth: 110,
    headerAlign: "center",
    align: "center",
    type: "number",
  },
  {
    field: "programName",
    headerName: "Program Name",
    width: 150,
    minWidth: 120,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
  {
    field: "policyName",
    headerName: "Policy Name",
    flex: 1,
    minWidth: 180,
    headerAlign: "left",
    align: "left",
    type: "string"
  },
  {
    field: "policyDescription",
    headerName: "Policy Description",
    flex: 1,
    minWidth: 300,
    headerAlign: "left",
    align: "left",
    type: "string",
    triggerClickAction: showSelectedColDescription
  },
  {
    field: "createdBy",
    headerName: "Created By",
    flex: 1,
    minWidth: 190,
    headerAlign: "left",
    align: "left",
    type: "string"
  },
];

const nestedColumns: (GridColDef & { triggerClickAction?: (row: any, value: any) => void })[] = [
  {
    field: "name",
    headerName: "Name",
    flex: 1,
    minWidth: 180,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
  {
    field: "description",
    headerName: "Description",
    flex: 1,
    minWidth: 200,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
  {
    field: "discount",
    headerName: "Discount",
    width: 120,
    headerAlign: "left",
    align: "left",
    type: "number",
  },
  {
    field: "currency",
    headerName: "Currency",
    width: 120,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
  {
    field: "createdBy",
    headerName: "Created By",
    flex: 1,
    minWidth: 150,
    headerAlign: "left",
    align: "left",
    type: "string",
  },
];

const sampleProgramPolicies = ['Reward Policies 1','Promo Policies 1','Streak Policies 1','Purse Policies 1','Tier Policies 1','Partners 1', 'Promo Code 1', 'Aggregate Policies 1','Reward Policies 2','Promo Policies 2','Streak Policies 2','Purse Policies 2','Tier Policies 2','Partners 2', 'Promo Code 2', 'Aggregate Policies 2'].map((pol, i) => ({
  id: i + 1,
  programName: \`Program \${i + 1}\`,
  policyName: \`\${pol}\`,
  policyDescription: \`This Program policy \${pol} is created by User\${i + 1}@example.com\`,
  createdBy: \`User\${i + 1}@example.com\`,
  // Nested policies data
  nestedPolicies: Array.from({ length: (i+1) }).map((_, j) => ({
    id: \`\${i + 1}-\${j + 1}\`,
    policyName: \`Policy \${j + 1} for \${pol}\`,
    name: \`Policy Name \${j + 1}\`,
    description: \`Description for Policy \${j + 1} under \${pol}\`,
    discount: Math.floor(Math.random() * 50) + 10,
    currency: ['USD', 'EUR', 'GBP', 'JPY'][j % 4],
    createdBy: \`User\${j + 1}@example.com\`,
  })),
}));

const getNestedRows = (parentRow: any) => {
  return parentRow.nestedPolicies || [];
};`}
                  />
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<NestedDataGrid
  title="Program Policies"
  description="Expand rows to see associated policies. Click on Program Name or Policy Name columns to trigger actions."
  rows={sampleProgramPolicies}
  columns={programPolicyColumns}
  nestedColumns={nestedColumns}
  getNestedRows={getNestedRows}
  showNestedTable={true}
  showColumnFilters={true}
  emptyRowsMessage="No program policies found"
/>

<Drawer
        open={showDrawer}
        onClose={() => setShowDrawer(false)}
        title="Open Description"
        showCloseButton={true}
        showBackdrop={true}
        closeOnBackdropClick={true}
        className="bg-[--md-sys-color-surface]"
      >
        <div className="space-y-4 text-[--md-sys-color-on-surface-variant]">
          <p>This is a drawer component. It's useful for displaying content when click on row cell.</p>
          <div className="space-y-2">
            <Card tabIndex={0} sx={{ bgcolor: 'var(--md-sys-color-surface-container)' }}>
              <CardContent>
                <div className="flex gap-2">
                  <CardTitle>Description</CardTitle>

                </div>
                <CardDescription className="mt-5">
                  {selectedDescription}
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </Drawer>

`}
                  />
                </Accordion>
              </div>
            </M3Card>
          </section>

          {/* Hierarchical Data */}
          <section id="tree-table" className="mb-12">
            <M3Card className="mb-8">
              <div className="p-6">
                <SectionHeader
                  title="Hierarchical Data"
                  description="Display hierarchical data with expandable rows. Supports multiple levels."
                />
                <HierarchicalDataGrid
                  title="Program Summary"
                  description="Display hierarchical data with expandable rows. Now supports 3 levels. Click anywhere on a row to expand/collapse."
                  rows={[]}
                  columns={treeColumns}
                  showColumnFilters={true}
                />

                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { HierarchicalDataGrid, StatusChip, type GridColDef } from '@lm-org/rds';`}
                  />
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code above the &apos;return&apos; statement in{" "}
                    <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const renderStatus = (params: any) => (
  <div style={{ display: "flex", alignItems: "center", height: 24 }}>
    <StatusChip status={params.value} />
  </div>
);

const treeRows = [
  { id: 1, path: ['Loyalty Partner 1'], businessName: 'Loyalty Partner 1', status: 'active', plan: 'Enterprise' },
  { id: 2, path: ['Loyalty Partner 1', 'Rewards Program'], businessName: 'Rewards Program', status: 'active', plan: 'Enterprise' },
  { id: 3, path: ['Loyalty Partner 1', 'Rewards Program', 'Points System'], businessName: 'Points System', status: 'active', plan: 'Enterprise' },
  { id: 4, path: ['Loyalty Partner 1', 'Rewards Program', 'Tier System'], businessName: 'Tier System', status: 'active', plan: 'Enterprise' },
  { id: 5, path: ['Loyalty Partner 2'], businessName: 'Loyalty Partner 2', status: 'inactive', plan: 'Premium' },
  { id: 6, path: ['Loyalty Partner 2', 'Loyalty Program'], businessName: 'Loyalty Program', status: 'inactive', plan: 'Premium' },
  { id: 7, path: ['Loyalty Partner 2', 'Loyalty Program', 'Rewards Engine'], businessName: 'Rewards Engine', status: 'inactive', plan: 'Premium' },
  { id: 8, path: ['Loyalty Partner 3'], businessName: 'Loyalty Partner 3', status: 'pending', plan: 'Standard' },
  { id: 9, path: ['Loyalty Partner 3', 'Customer Rewards'], businessName: 'Customer Rewards', status: 'pending', plan: 'Standard' },
  { id: 10, path: ['Loyalty Partner 3', 'Customer Rewards', 'Gamification'], businessName: 'Gamification', status: 'pending', plan: 'Standard' },
];

const treeColumns: GridColDef[] = [
  { field: 'businessName', headerName: 'Partner Name', flex: 1, minWidth: 180, type: 'string', align: 'left', headerAlign: 'left' },
  { field: 'status', headerName: 'Status', width: 120, renderCell: renderStatus, type: 'string', align: 'left', headerAlign: 'left' },
  { field: 'plan', headerName: 'Plan', width: 120, type: 'string', align: 'left', headerAlign: 'left' },
];`}
                  />
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<HierarchicalDataGrid 
  title="Program Summary"
  description="Display hierarchical data with expandable rows. Supports multiple levels. Click anywhere on a row to expand/collapse."
  rows={treeRows}
  columns={treeColumns}
  showColumnFilters={true}
  className='m-6'
/>`}
                  />
                </Accordion>
              </div>
            </M3Card>
          </section>

          {/* Details on Demand */}
          <section id="expandable-table" className="mb-12">
            <M3Card className="mb-8">
              <div className="p-6">
                <SectionHeader
                  title="Details on Demand"
                  description="Expandable rows for viewing additional details on demand."
                />
                <DetailsDataGrid
                  title="Member Detailed Summary"
                  description="Expandable rows for details on demand. Click anywhere on a row to expand/collapse. More fields and better layout."
                  rows={[]}
                  columns={expandableColumns}
                  showColumnFilters={true}
                />

                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { DetailsDataGrid, StatusChip, AccountAvatar, type GridColDef } from '@lm-org/rds';`}
                  />
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code above the &apos;return&apos; statement in{" "}
                    <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const renderAvatar = (params: any) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 24 }}>
    <AccountAvatar name={params.value} />
  </div>
);
const renderStatus = (params: any) => (
  <div style={{ display: "flex", alignItems: "center", height: 24 }}>
    <StatusChip status={params.value} />
  </div>
);
const renderTier = (params: any) => (
  <div style={{ display: "flex", alignItems: "center", height: 24 }}>
    <span>{params.value}</span>
  </div>
);


const sampleCustomers = Array.from({ length: 20 }).map((_, i) => ({
  id: i + 1,
  businessName: \`Loyalty Partner \${i + 1}\`,
  contactEmail: \`partner\${i + 1}@loyalty.com\`,
  accountManager: \`Manager \${(i % 5) + 1}\`,
  status: ["active", "inactive", "pending", "trial", "suspended"][i % 5],
  plan: ["Enterprise", "Premium", "Standard", "Basic", "Starter"][i % 5],
  location: ["New York", "San Francisco", "London", "Berlin", "Tokyo"][i % 5],
  engagement: Math.floor(Math.random() * 100),
  monthlyRevenue: Math.floor(Math.random() * 100000),
  memberCount: Math.floor(Math.random() * 5000000),
  joinDate: new Date(2020, i % 12, ((i * 2) % 28) + 1),
  tags: ["Retail", "Restaurant", "Travel", "Finance", "Healthcare"].slice(0, (i % 3) + 1),
  lastActivity: new Date(2024, 6, 20 - (i % 20)),
  totalRevenue: Math.floor(Math.random() * 5000000),
  programsCount: (i % 4) + 1,
  apiCalls: Math.floor(Math.random() * 10000000),
  points: Math.floor(Math.random() * 100000),
  highlight: i % 4 === 0, // Every 4th row will be highlighted
}));

const expandableColumns: GridColDef[] = [
  { field: 'id', headerName: 'ID', width: 120, minWidth: 110, headerAlign: 'center', align: 'center', type: 'number' },
  { field: 'businessName', headerName: 'Partner Name', flex: 1, minWidth: 180, headerAlign: 'left', align: 'left', type: 'string' },
  { field: 'contactEmail', headerName: 'Email', flex: 1, minWidth: 180, headerAlign: 'left', align: 'left', type: 'string' },
  { field: 'status', headerName: 'Status', width: 120, renderCell: renderStatus, headerAlign: 'left', align: 'left', type: 'string' },
  { field: 'plan', headerName: 'Tier', width: 120, renderCell: renderTier, headerAlign: 'left', align: 'left', type: 'string' },
  { field: 'accountManager', headerName: 'Manager', flex: 1, minWidth: 140, renderCell: renderAvatar, headerAlign: 'left', align: 'left', type: 'string' },
];`}
                  />
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<DetailsDataGrid 
  title="Member Detailed Summary"
  description="Expandable rows for details on demand. Click anywhere on a row to expand/collapse. More fields and better layout."
  rows={sampleCustomers}
  columns={expandableColumns}
  showColumnFilters={true}
  className='m-6'
/>`}
                  />
                </Accordion>
              </div>
            </M3Card>
          </section>

          {/* Drag-and-Drop Row Sorting */}
          <section id="row-reordering-table" className="mb-12">
            <M3Card className="mb-8">
              <div className="p-6">
                <SectionHeader
                  title="Drag-and-Drop Row Sorting"
                  description="Reorder rows by dragging and dropping. Useful for prioritizing or custom ordering."
                />

                {/* Enhanced error handling for column reordering to prevent crashes */}
                <DragDropDataGrid
                  title="Adjust Row Order"
                  description="Easily reorder rows by dragging and dropping. This is great for prioritizing items or letting users define a custom order. Fully keyboard accessible and visually clear."
                  rows={[]}
                  columns={reorderColumns}
                  onRowOrderChange={handleRowOrderChange}
                  onColumnOrderChange={(params) => {
                    try {
                      if (params && params.columnFields && Array.isArray(params.columnFields)) {
                        const newOrder = params.columnFields;

                        setReorderColumnsState((prev) => {
                          if (!prev || !Array.isArray(prev)) {
                            console.warn("Previous columns state is invalid, resetting to default");
                            return columns;
                          }

                          return newOrder.map((field: string) => {
                            const found = prev.find((col) => col.field === field);
                            if (!found) {
                              console.warn(`Column with field '${field}' not found in previous state`);
                              return null;
                            }
                            return found;
                          }).filter(Boolean);
                        });
                      } else {
                        console.warn("Invalid column order change params:", params);
                      }
                    } catch (error) {
                      console.error("Error handling column order change:", error);
                      // Reset to default columns if there's an error
                      setReorderColumnsState(columns);
                    }
                  }}
                  showColumnFilters={true}
                />

                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { useState } from 'react';
import { DragDropDataGrid, type GridColDef } from '@lm-org/rds';`}
                  />
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Store the active selection using useState by adding the
                    below code before the &apos;return&apos; statement of
                    component:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const reorderRows = [
  { id: 1, brand: "Reward Plus", country: "USA", founded: 2012, revenue: "$18.4M", ceo: "Alex Morgan" },
  { id: 2, brand: "Member Max", country: "Canada", founded: 2010, revenue: "$12.2M", ceo: "Jamie Lee" },
  { id: 3, brand: "Loyalty Hub", country: "UK", founded: 2014, revenue: "$9.6M", ceo: "Sam Parker" },
  { id: 4, brand: "Perks Club", country: "Germany", founded: 2011, revenue: "$7.8M", ceo: "Riley Chen" },
  { id: 5, brand: "Points Pro", country: "India", founded: 2015, revenue: "$6.3M", ceo: "Jordan Patel" },
  { id: 6, brand: "Tier Works", country: "Japan", founded: 2013, revenue: "$8.1M", ceo: "Taylor Kim" },
  { id: 7, brand: "Engage Now", country: "Australia", founded: 2016, revenue: "$5.2M", ceo: "Avery Scott" },
  { id: 8, brand: "Perk Path", country: "Brazil", founded: 2017, revenue: "$4.4M", ceo: "Casey Rivera" },
  { id: 9, brand: "Reward Loop", country: "France", founded: 2009, revenue: "$10.0M", ceo: "Morgan Blake" },
  { id: 10, brand: "Loyalty Cloud", country: "Singapore", founded: 2018, revenue: "$11.6M", ceo: "Drew Collins" },
];

const columns: GridColDef[] = [
  { field: 'brand', headerName: 'Program Name', flex: 1, minWidth: 140, type: 'string', align: 'left', headerAlign: 'left' },
  { field: 'country', headerName: 'Country', width: 120, type: 'string', align: 'left', headerAlign: 'left' },
  { field: 'founded', headerName: 'Founded', width: 100, type: 'number', align: 'left', headerAlign: 'left' },
  { field: 'revenue', headerName: 'Revenue', width: 120, type: 'string', align: 'left', headerAlign: 'left' },
  { field: 'ceo', headerName: 'CEO', flex: 1, minWidth: 140, type: 'string', align: 'left', headerAlign: 'left' },
];

const [reorderRowsState, setReorderRowsState] = useState(reorderRows);
const [reorderColumns, setReorderColumnsState] = useState(columns);

const handleRowOrderChange = (params: any) => {
  const { row, targetIndex } = params;
  const oldIndex = reorderRowsState.findIndex((r) => r.id === row.id);
  if (oldIndex === -1 || oldIndex === targetIndex) return;
  const updated = [...reorderRowsState];
  updated.splice(oldIndex, 1);
  updated.splice(targetIndex, 0, row);
  setReorderRowsState(updated);
};`}
                  />
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags. Note the enhanced error handling for column reordering:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<DragDropDataGrid 
  title="Adjust Row Order"
  description="Easily reorder rows by dragging and dropping. This is great for prioritizing items or letting users define a custom order. Fully keyboard accessible and visually clear."
  rows={reorderRowsState}
  columns={reorderColumns}
  onRowOrderChange={handleRowOrderChange}
  onColumnOrderChange={(params) => {
    try {
      if (params && params.columnFields && Array.isArray(params.columnFields)) {
        const newOrder = params.columnFields;
        
        setReorderColumnsState((prev) => {
          if (!prev || !Array.isArray(prev)) {
            console.warn("Previous columns state is invalid, resetting to default");
            return columns;
          }
          
          return newOrder.map((field: string) => {
            const found = prev.find((col) => col.field === field);
            if (!found) {
              console.warn(\`Column with field '\${field}' not found in previous state\`);
              return null;
            }
            return found;
          }).filter(Boolean);
        });
      } else {
        console.warn("Invalid column order change params:", params);
      }
    } catch (error) {
      console.error("Error handling column order change:", error);
      // Reset to default columns if there's an error
      setReorderColumnsState(columns);
    }
  }}
  showColumnFilters={true}
  className='m-6'
/>`}
                  />
                </Accordion>
              </div>
            </M3Card>
          </section>

          {/* Enhanced Advanced Data Table */}
          <section id="enhanced-advanced-table" className="mb-12">
            <M3Card className="mb-8">
              <div className="p-6">
                <SectionHeader
                  title="Enhanced Advanced Data Table"
                  description="Type-driven data table with centralized rendering logic. Toggle checkboxes to see both variations!"
                />

                {/* Checkbox Toggle */}
                <div className="mb-4 p-4 bg-[--md-sys-color-surface-container] rounded-lg border border-[--md-sys-color-outline-variant]">
                  <div className="flex items-center gap-3">
                    <Checkbox
                      id="show-checkboxes"
                      checked={showCheckboxes}
                      onChange={(checked) => setShowCheckboxes(checked)}
                      label="Show Checkboxes"
                    />
                    <span className="text-sm text-[--md-sys-color-on-surface-variant]">
                      {showCheckboxes ? 'Checkbox selection enabled' : 'Row selection only (click to select)'}
                    </span>
                  </div>
                </div>

                <SelectableDataGrid
                  title="Integration Run History"
                  description="Monitor and manage your integration execution history with type-driven column rendering"
                  rows={[]}
                  columns={enhancedColumns}
                  checkboxSelection={showCheckboxes}
                  rowSelectionModel={showCheckboxes ? selection : undefined}
                  onRowSelectionModelChange={showCheckboxes ? (newSelection: any) => {
                    setSelection({
                      type: newSelection.type,
                      ids: new Set(newSelection.ids),
                    });
                    // Your Implementation Logic Here
                  } : undefined}
                  selectedRow={selectedRow?.id}
                  onRowClick={handleRowClick}
                  showPagination={true}
                  pageSizeOptions={[5, 10, 20]}
                  paginationModel={{ page: 0, pageSize: 5 }}
                  getRowClassName={(params) => {
                    let className = '';
                    if (params.row.isHostingPartner) {
                      className += 'border-l-4 border-[--md-sys-color-primary] ';
                    } else {
                      className += 'border-l-4 border-l-white border-t border-t-1 border-t-gray-50';
                    }
                    if (selectedRow && selectedRow.id === params.row.id) {
                      className += 'bg-blue-50 ';
                    }
                    return className.trim();
                  }}
                  rowHeight={64}
                  className="rounded-lg"
                  autoHeight={false}
                  iconSize="large"
                  onNavigate={handleNavigate}
                  customStatusRenderer={(status) => (
                    <span className={`status ${getStatusClass(status)}`}>
                      {status}
                    </span>
                  )}
                />


                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { SelectableDataGrid, Checkbox, type EnhancedColumnConfig } from '@lm-org/rds';
import { useState } from 'react';`}
                  />
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code above the &apos;return&apos; statement in{" "}
                    <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [selectedRows, setSelectedRows] = useState([]);
const [selectedRow, setSelectedRow] = useState(null);
const [showCheckboxes, setShowCheckboxes] = useState(true);
const [selection, setSelection] = useState<any>({ type: "include", ids: new Set([]) });

// Sample data with various status types and user patterns
const mockRunHistoryData = [
  {
    id: '1',
    integrationId: { _id: 'int_1', name: 'Customer Data Sync' },
    partner: { _id: 'partner_1', name: 'Enterprise Corp' },
    status: 'published',
    startTime: '2024-01-15T10:30:00Z',
    endTime: '2024-01-15T10:45:30Z',
    duration: 15.5,
    recordsProcessed: 1250,
    filesProcessed: 3,
    rcxProcessLabel: 'Customer Import',
    executionId: 'exec_001',
    isHostingPartner: true,
    lastUpdatedBy: { _id: 'user_1', login: 'jdoe', name: 'John Doe', email: 'john.doe@example.com' },
    lastUpdatedAt: '2025-03-10T11:08:00Z'
  },
  {
    id: '2',
    integrationId: { _id: 'int_2', name: 'Product Catalog Sync' },
    partner: { _id: 'partner_2', name: 'Retail Solutions Ltd' },
    status: 'revision',
    startTime: '2024-01-15T09:15:00Z',
    endTime: '2024-01-15T09:17:45Z',
    duration: 2.75,
    recordsProcessed: 0,
    filesProcessed: 1,
    rcxProcessLabel: 'Product Synchronization',
    executionId: 'exec_002',
    isHostingPartner: false,
    lastUpdatedBy: { _id: 'user_2', username: 'mjohnson', name: 'Mike Johnson', email: 'mike.johnson@example.com' },
    lastUpdatedAt: '2025-03-10T11:09:00Z'
  },
  {
    id: '3',
    integrationId: { _id: 'int_3', name: 'Invoice Processing' },
    partner: { _id: 'partner_3', name: 'Finance Systems Inc' },
    status: 'processing',
    startTime: '2024-01-15T11:00:00Z',
    endTime: null,
    duration: null,
    recordsProcessed: 450,
    filesProcessed: 2,
    rcxProcessLabel: 'Invoice Processing',
    executionId: 'exec_003',
    isHostingPartner: false,
    lastUpdatedBy: { _id: 'user_3', displayName: 'sarahw', name: 'Sarah Wilson', email: 'sarah.wilson@example.com' },
    lastUpdatedAt: '2025-03-10T11:09:00Z'
  }
];

// Enhanced column configuration with all supported types
const enhancedColumns = [
  {
    name: 'integrationId',
    label: 'Integration Name / Run ID',
    type: 'nameWithTS',
    timestampField: 'startTime',
    clickable: true,
    linkPath: '/integrations/{id}',
    flex: 1,
    minWidth: 300
  },
  {
    name: 'partner',
    label: 'Partner',
    type: 'string',
    clickable: true,
    linkPath: '/partners/{id}',
    width: 180
  },
  {
    name: 'status',
    label: 'Status',
    type: 'status',
    width: 120
  },
  {
    name: 'isHostingPartner',
    label: 'Hosting Partner',
    type: 'fieldLabel',
    width: 140,
    onCheckboxChange: (checked: boolean, row: any) => {
      row.isHostingPartner = checked;
      setSelectedRow({ ...selectedRow });
    },
    disableCheckbox: (row: any) => row.status === 'processing' || row.status === 'running',
    showCheckboxLabel: true
  },
  {
    name: 'rcxProcessLabel',
    label: 'Process Type',
    type: 'string',
    width: 160
  },
  {
    name: 'duration',
    label: 'Duration',
    type: 'number',
    width: 100
  },
  {
    name: 'recordsProcessed',
    label: 'Records',
    type: 'number',
    width: 100
  },
  {
    name: 'filesProcessed',
    label: 'Files',
    type: 'number',
    width: 80
  },
  {
    name: 'startTime',
    label: 'Start Time',
    type: 'date',
    width: 140
  },
  {
    name: 'endTime',
    label: 'End Time',
    type: 'date',
    width: 140
  },
  {
    name: 'executionId',
    label: 'Execution ID',
    type: 'copy',
    width: 200
  },
  {
    name: 'lastUpdatedBy',
    label: 'Last Updated By',
    type: 'TextWithLabel',
    timestampField: 'lastUpdatedAt',
    width: 200
  },
  {
    name: 'actions',
    label: 'Actions',
    type: 'actions',
    width: 150,
    actions: [
      {
        name: 'view',
    label: 'View Details',
        iconname: 'Eye',
        clickHandler: (row) => {
          console.log('View details for:', row.integrationId.name);
          alert(\`Viewing details for: \${row.integrationId.name}\`);
        },
        toolTip: 'View integration details'
      },
      {
        name: 'edit',
    label: 'Edit',
        iconname: 'SquarePen',
        clickHandler: (row) => {
          console.log('Edit integration:', row.integrationId.name);
          alert(\`Editing integration: \${row.integrationId.name}\`);
        },
        toolTip: 'Edit integration',
        disabled: (row) => row.status === 'processing' || row.status === 'running'
      },
      {
        name: 'retry',
        label: 'Retry',
        iconname: 'RotateCcw',
        clickHandler: (row) => {
          console.log('Retry integration:', row.integrationId.name);
          alert(\`Retrying integration: \${row.integrationId.name}\`);
        },
        toolTip: 'Retry integration',
        disabled: (row) => row.status !== 'failed' && row.status !== 'publishfailed'
      },
      {
        name: 'pause',
        label: 'Pause',
        iconname: 'Pause',
        clickHandler: (row) => {
          console.log('Pause integration:', row.integrationId.name);
          alert(\`Pausing integration: \${row.integrationId.name}\`);
        },
        toolTip: 'Pause integration',
        disabled: (row) => row.status !== 'processing' && row.status !== 'running'
      },
      {
        name: 'delete',
    label: 'Delete',
        iconname: 'Trash2',
        clickHandler: (row) => {
          console.log('Delete integration:', row.integrationId.name);
          alert(\`Deleting integration: \${row.integrationId.name}\`);
        },
        toolTip: 'Delete integration',
        disabled: (row) => row.status === 'running' || row.status === 'processing'
      }
    ]
  }
];

// Event handlers
const handleRowClick = (params) => {
  setSelectedRow(params.row);
};

const handleNavigate = (path) => {
  console.log('Navigate to:', path);
  alert(\`Navigate to: \${path}\`);
};

// Status class mapping function - centralized for maintainability
const getStatusClass = (status) => {
  const normalizedStatus = status.toLowerCase().replace(/\s+/g, '');
  switch (normalizedStatus) {
    case 'revision':
    case 'publishpending':
    case 'failed':
    case 'publishfailed':
      return 'status-revision';
    case 'paused':
    case 'processing':
      return 'status-paused';
    case 'published':
    case 'succeeded':
      return 'status-published';
    default:
      return 'status-revision';
  }
};`}
                  />
                  <div className="mb-1 mt-3 text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`{/* Add CSS for status badges */}
<style>{\`
  .status {
    height: 25px !important;
    border-radius: 5px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    padding: 2px 4px !important;
    font-size: 12px !important;
    font-weight: 500 !important;
    width: max-content;
  }
  .status-revision {
    border: 1px solid var(--md-sys-color-warning) !important;
    color: var(--md-sys-color-warning) !important;
    background-color: var(--md-sys-color-warning-container) !important;
  }
  .status-publishpending {
    border: 1px solid var(--md-sys-color-warning) !important;
    color: var(--md-sys-color-warning) !important;
    background-color: var(--md-sys-color-warning-container) !important;
  }
  .status-paused {
    border: 1px solid var(--md-sys-color-primary) !important;
    color: var(--md-sys-color-primary) !important;
    background-color: var(--md-sys-color-primary-container) !important;
  }
  .status-published {
    border: 1px solid var(--md-sys-color-success) !important;
    color: var(--md-sys-color-success) !important;
    background-color: var(--md-sys-color-success-container) !important;
  }
  .status-failed {
    border: 1px solid var(--md-sys-color-error) !important;
    color: var(--md-sys-color-error) !important;
    background-color: var(--md-sys-color-error-container) !important;
  }
  .status-publishfailed {
    border: 1px solid var(--md-sys-color-error) !important;
    color: var(--md-sys-color-error) !important;
    background-color: var(--md-sys-color-error-container) !important;
  }
  .status-succeeded {
    border: 1px solid var(--md-sys-color-success) !important;
    color: var(--md-sys-color-success) !important;
    background-color: var(--md-sys-color-success-container) !important;
  }
  .status-processing {
    border: 1px solid var(--md-sys-color-primary) !important;
    color: var(--md-sys-color-primary) !important;
    background-color: var(--md-sys-color-primary-container) !important;
  }
\`}</style>

{/* Checkbox Toggle */}
<div className="mb-4 p-4 bg-[--md-sys-color-surface-container] rounded-lg border border-[--md-sys-color-outline-variant]">
  <div className="flex items-center gap-3">
    <Checkbox
      id="show-checkboxes"
      checked={showCheckboxes}
      onChange={(checked) => setShowCheckboxes(checked)}
      label="Show Checkboxes"
    />
    <span className="text-sm text-[--md-sys-color-on-surface-variant]">
      {showCheckboxes ? 'Checkbox selection enabled' : 'Row selection only (click to select)'}
    </span>
  </div>
</div>

<SelectableDataGrid
  title="Integration Run History"
  description="Monitor and manage your integration execution history with type-driven column rendering"
  rows={mockRunHistoryData}
  columns={enhancedColumns}
  checkboxSelection={showCheckboxes}
  rowSelectionModel={showCheckboxes ? selection : undefined}
  onRowSelectionModelChange={showCheckboxes ? (newSelection: any) => {
    setSelection({
      type: newSelection.type,
      ids: new Set(newSelection.ids),
    });
    // Your Implementation Logic Here
  } : undefined}
  selectedRow={selectedRow?.id}
  onRowClick={handleRowClick}
  showPagination={true}
  pageSizeOptions={[5, 10, 20]}
  paginationModel={{ page: 0, pageSize: 5 }}
  getRowClassName={(params) => {
    let className = '';
    if (params.row.isHostingPartner) {
      className += 'border-l-4 border-[--md-sys-color-primary] ';
    } else {
      className += 'border-l-4 border-l-white border-t border-t-1 border-t-gray-50';
    }
    if (selectedRow && selectedRow.id === params.row.id) {
      className += 'bg-blue-50 ';
    }
    return className.trim();
  }}
  rowHeight={64}
  className="rounded-lg"
  autoHeight={false}
  iconSize="large"
  onNavigate={handleNavigate}
  customStatusRenderer={(status) => (
    <span className={\`status \${getStatusClass(status)}\`}>
      {status}
    </span>
  )}
/>`}
                  />
                </Accordion>
              </div>
            </M3Card>
          </section>
          </section>

          {/* Best Practices */}
          <section id="best-practices" className="mb-12">
            <SectionHeader
              title="Best Practices"
              description="Guidelines for implementing data tables with proper accessibility and user experience."
              variant="h2"
            />
            <BestPractices
              doItems={[
                {
                  text: "Use appropriate table variants for your data and use case",
                },
                {
                  text: "Implement pagination for large datasets to improve performance",
                },
                {
                  text: "Use custom renderers for complex data types like status chips and avatars",
                },
                {
                  text: "Provide clear column headers and align content appropriately",
                },
                {
                  text: "Use expandable rows for additional details to keep tables clean",
                },
              ]}
              dontItems={[
                {
                  text: "Display too many columns without horizontal scrolling options",
                },
                {
                  text: "Forget to implement proper loading states for data fetching",
                },
                {
                  text: "Use tables for simple lists that don't require tabular structure",
                },
                {
                  text: "Ignore accessibility features like keyboard navigation",
                },
                { text: "Overload tables with too many interactive features" },
              ]}
            />
          </section>

          {/* Accessibility */}
          <AccessibilitySection
            componentName="Data Table"
            keyboardShortcuts={[
              { key: 'Arrow Up/Down', description: 'Navigate between rows' },
              { key: 'Arrow Left/Right', description: 'Navigate between cells' },
              { key: 'Enter', description: 'Expand row or activate cell' },
              { key: 'Space', description: 'Toggle row selection' },
              { key: 'Escape', description: 'Close expanded row or cancel edit' }
            ]}
            ariaLabels={[
              'Use aria-label on table for context',
              'Use aria-sort on sortable column headers',
              'Use aria-selected for selected rows'
            ]}
            screenReaderFeatures={[
              'Row and column counts are announced',
              'Sort state is announced when changed',
              'Selection changes are announced'
            ]}
            additionalNotes={[
              'Ensure sufficient color contrast for status indicators',
              'Provide text alternatives for icon-only actions'
            ]}
          />

          <PageNavigation
            previousPage={{
              title: "Containers",
              path: "/docs/components/containers",
            }}
            nextPage={{
              title: "Dialog",
              path: "/docs/components/dialog",
            }}
          />
        </div>
      </div>

      <Drawer
        open={showDrawer}
        onClose={() => setShowDrawer(false)}
        title="Open Description"
        showCloseButton={true}
        showBackdrop={true}
        closeOnBackdropClick={true}
        className="bg-[--md-sys-color-surface]"
      >
        <div className="space-y-4 text-[--md-sys-color-on-surface-variant]">
          <p>This is a drawer component. It's useful for displaying content when click on row cell.</p>
          <div className="space-y-2">
            <Card tabIndex={0} sx={{ bgcolor: 'var(--md-sys-color-surface-container)' }}>
              <CardContent>
                <div className="flex gap-2">
                  <CardTitle>Description</CardTitle>

                </div>
                <CardDescription className="mt-5">
                  {selectedDescription}
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </Drawer>

    </div>
  );
};

export default DataTables;