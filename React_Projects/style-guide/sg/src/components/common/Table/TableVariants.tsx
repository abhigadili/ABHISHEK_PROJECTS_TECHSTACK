import { Avatar, Chip, LinearProgress, Box } from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  User,
  Mail,
  CreditCard,
  Award,
  Edit,
  Eye,
  Trash2,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle
} from 'lucide-react';
import React from 'react';

import { Table, TableColumn, TableAction, RowAction, TableFilter } from './Table';


// Types for SaaS data models
export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  points: number;
  totalSpent: number;
  lastActive: Date;
  status: 'active' | 'inactive' | 'suspended';
  joinDate: Date;
  lifetimeValue: number;
  transactions: number;
}

export interface UserData {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'agent' | 'viewer';
  department: string;
  avatar?: string;
  status: 'active' | 'inactive' | 'pending';
  lastLogin: Date;
  permissions: string[];
  createdAt: Date;
}

export interface Transaction {
  id: string;
  customerId: string;
  customerName: string;
  type: 'purchase' | 'redemption' | 'adjustment' | 'bonus';
  amount: number;
  points: number;
  description: string;
  timestamp: Date;
  status: 'completed' | 'pending' | 'failed' | 'cancelled';
  channel: 'online' | 'in-store' | 'mobile' | 'api';
}

export interface Analytics {
  id: string;
  metric: string;
  value: number;
  previousValue: number;
  change: number;
  changePercent: number;
  trend: 'up' | 'down' | 'stable';
  period: string;
  category: 'engagement' | 'revenue' | 'growth' | 'retention';
}

// Utility functions
const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

const formatNumber = (num: number) =>
  new Intl.NumberFormat('en-US').format(num);

const formatDate = (date: Date) =>
  date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const formatDateTime = (date: Date) =>
  date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

const getTierColor = (tier: string) => {
  switch (tier) {
    case 'platinum': return 'var(--md-sys-color-tertiary)';
    case 'gold': return 'var(--md-sys-color-tier-gold)';
    case 'silver': return 'var(--md-sys-color-tier-silver)';
    case 'bronze': return 'var(--md-sys-color-tier-bronze)';
    default: return 'var(--md-sys-color-outline)';
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'active':
    case 'completed':
      return 'success';
    case 'pending':
      return 'warning';
    case 'inactive':
    case 'failed':
    case 'cancelled':
      return 'error';
    case 'suspended':
      return 'error';
    default:
      return 'default';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'active':
    case 'completed':
      return <CheckCircle className="w-4 h-4" />;
    case 'pending':
      return <Clock className="w-4 h-4" />;
    case 'failed':
    case 'cancelled':
      return <XCircle className="w-4 h-4" />;
    case 'suspended':
      return <AlertCircle className="w-4 h-4" />;
    default:
      return null;
  }
};

// Customer Management Table
export interface CustomerTableProps {
  customers: Customer[];
  onEdit?: (customer: Customer) => void;
  onView?: (customer: Customer) => void;
  onDelete?: (customer: Customer) => void;
  onBulkAction?: (action: string, customers: Customer[]) => void;
  loading?: boolean;
  variant?: 'basic' | 'striped' | 'bordered' | 'compact' | 'elevated' | 'minimal';
}

export const CustomerTable: React.FC<CustomerTableProps> = ({
  customers,
  onEdit,
  onView,
  onDelete,
  onBulkAction,
  loading = false,
  variant = 'elevated'
}) => {
  const columns: TableColumn<Customer>[] = [
    {
      id: 'customer',
      label: 'Customer',
      render: (_, customer) => (
        <div className="flex items-center gap-3">
          <Avatar
            src={customer.avatar}
            sx={{ width: 40, height: 40, bgcolor: 'var(--md-sys-color-primary)' }}
          >
            {customer.name.charAt(0)}
          </Avatar>
          <div>
            <p className="font-medium text-[--md-sys-color-on-surface]">
              {customer.name}
            </p>
            <p className="text-sm text-[--md-sys-color-on-surface-variant]">
              {customer.email}
            </p>
          </div>
        </div>
      ),
      width: 250,
      sticky: true
    },
    {
      id: 'tier',
      label: 'Tier',
      render: (_, customer) => (
        <Chip
          icon={<Award className="w-4 h-4" />}
          label={customer.tier.toUpperCase()}
          size="small"
          sx={{
            bgcolor: getTierColor(customer.tier),
            color: 'var(--md-sys-color-on-primary)',
            fontWeight: 600,
            textTransform: 'uppercase'
          }}
        />
      ),
      sortable: true,
      filterable: true
    },
    {
      id: 'points',
      label: 'Points',
      render: (_, customer) => (
        <div className="text-right">
          <p className="font-medium text-[--md-sys-color-on-surface]">
            {formatNumber(customer.points)}
          </p>
          <p className="text-xs text-[--md-sys-color-on-surface-variant]">
            {customer.transactions} transactions
          </p>
        </div>
      ),
      align: 'right',
      sortable: true
    },
    {
      id: 'totalSpent',
      label: 'Total Spent',
      render: (_, customer) => (
        <div className="text-right">
          <p className="font-medium text-[--md-sys-color-on-surface]">
            {formatCurrency(customer.totalSpent)}
          </p>
          <p className="text-xs text-[--md-sys-color-on-surface-variant]">
            LTV: {formatCurrency(customer.lifetimeValue)}
          </p>
        </div>
      ),
      align: 'right',
      sortable: true
    },
    {
      id: 'status',
      label: 'Status',
      render: (_, customer) => {
        const statusIcon = getStatusIcon(customer.status);
        return (
          <Chip
            {...(statusIcon ? { icon: statusIcon } : {})}
            label={customer.status.charAt(0).toUpperCase() + customer.status.slice(1)}
            color={getStatusColor(customer.status) as any}
            size="small"
            variant="outlined"
          />
        );
      },
      sortable: true,
      filterable: true
    },
    {
      id: 'lastActive',
      label: 'Last Active',
      render: (_, customer) => (
        <div className="text-sm text-[--md-sys-color-on-surface-variant]">
          {formatDate(customer.lastActive)}
        </div>
      ),
      sortable: true
    }
  ];

  const actions: TableAction[] = [
    {
      id: 'export',
      label: 'Export Selected',
      icon: <User className="w-4 h-4" />,
      onClick: (customers) => onBulkAction?.('export', customers),
      variant: 'tonal'
    },
    {
      id: 'upgrade',
      label: 'Upgrade Tier',
      icon: <TrendingUp className="w-4 h-4" />,
      onClick: (customers) => onBulkAction?.('upgrade', customers),
      variant: 'tonal'
    },
    {
      id: 'deactivate',
      label: 'Deactivate',
      icon: <Trash2 className="w-4 h-4" />,
      onClick: (customers) => onBulkAction?.('deactivate', customers),
      variant: 'outlined',
      color: 'error'
    }
  ];

  const rowActions: RowAction<Customer>[] = [
    {
      id: 'view',
      label: 'View Details',
      icon: <Eye className="w-4 h-4" />,
      onClick: (customer) => onView?.(customer)
    },
    {
      id: 'edit',
      label: 'Edit Customer',
      icon: <Edit className="w-4 h-4" />,
      onClick: (customer) => onEdit?.(customer)
    },
    {
      id: 'delete',
      label: 'Delete Customer',
      icon: <Trash2 className="w-4 h-4" />,
      onClick: (customer) => onDelete?.(customer),
      color: 'error',
      divider: true
    }
  ];

  const filters: TableFilter[] = [
    {
      id: 'tier',
      label: 'Tier',
      type: 'select',
      options: [
        { value: 'bronze', label: 'Bronze' },
        { value: 'silver', label: 'Silver' },
        { value: 'gold', label: 'Gold' },
        { value: 'platinum', label: 'Platinum' }
      ]
    },
    {
      id: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
        { value: 'suspended', label: 'Suspended' }
      ]
    }
  ];

  return (
    <Table
      data={customers}
      columns={columns}
      variant={variant}
      title="Customer Management"
      subtitle="Manage your loyalty program members and their engagement"
      searchable
      filterable
      selectable
      sortable
      pagination
      actions={actions}
      rowActions={rowActions}
      filters={filters}
      loading={loading}
      emptyMessage="No customers found. Start by adding your first customer."
      statusIndicator
      realtime
    />
  );
};

// User Management Table
export interface UserTableProps {
  users: UserData[];
  onEdit?: (user: UserData) => void;
  onView?: (user: UserData) => void;
  onDelete?: (user: UserData) => void;
  onBulkAction?: (action: string, users: UserData[]) => void;
  loading?: boolean;
  variant?: 'basic' | 'striped' | 'bordered' | 'compact' | 'elevated' | 'minimal';
}

export const UserTable: React.FC<UserTableProps> = ({
  users,
  onEdit,
  onView,
  onDelete,
  onBulkAction,
  loading = false,
  variant = 'elevated'
}) => {
  const columns: TableColumn<UserData>[] = [
    {
      id: 'user',
      label: 'User',
      render: (_, user) => (
        <div className="flex items-center gap-3">
          <Avatar
            src={user.avatar}
            sx={{ width: 36, height: 36, bgcolor: 'var(--md-sys-color-secondary)' }}
          >
            {user.name.charAt(0)}
          </Avatar>
          <div>
            <p className="font-medium text-[--md-sys-color-on-surface]">
              {user.name}
            </p>
            <p className="text-sm text-[--md-sys-color-on-surface-variant]">
              {user.email}
            </p>
          </div>
        </div>
      ),
      width: 250,
      sticky: true
    },
    {
      id: 'role',
      label: 'Role',
      render: (_, user) => (
        <Chip
          label={user.role.charAt(0).toUpperCase() + user.role.slice(1)}
          size="small"
          variant="outlined"
          color="primary"
        />
      ),
      sortable: true,
      filterable: true
    },
    {
      id: 'department',
      label: 'Department',
      accessor: 'department',
      sortable: true,
      filterable: true
    },
    {
      id: 'status',
      label: 'Status',
      render: (_, user) => {
        const statusIcon = getStatusIcon(user.status);
        return (
          <Chip
            {...(statusIcon ? { icon: statusIcon } : {})}
            label={user.status.charAt(0).toUpperCase() + user.status.slice(1)}
            color={getStatusColor(user.status) as any}
            size="small"
            variant="outlined"
          />
        );
      },
      sortable: true,
      filterable: true
    },
    {
      id: 'lastLogin',
      label: 'Last Login',
      render: (_, user) => (
        <div className="text-sm text-[--md-sys-color-on-surface-variant]">
          {formatDateTime(user.lastLogin)}
        </div>
      ),
      sortable: true
    },
    {
      id: 'permissions',
      label: 'Permissions',
      render: (_, user) => (
        <div className="text-sm text-[--md-sys-color-on-surface-variant]">
          {user.permissions.length} permissions
        </div>
      )
    }
  ];

  const actions: TableAction[] = [
    {
      id: 'invite',
      label: 'Invite Users',
      icon: <Mail className="w-4 h-4" />,
      onClick: (users) => onBulkAction?.('invite', users),
      variant: 'filled'
    },
    {
      id: 'export',
      label: 'Export Selected',
      icon: <User className="w-4 h-4" />,
      onClick: (users) => onBulkAction?.('export', users),
      variant: 'tonal'
    },
    {
      id: 'deactivate',
      label: 'Deactivate',
      icon: <Trash2 className="w-4 h-4" />,
      onClick: (users) => onBulkAction?.('deactivate', users),
      variant: 'outlined',
      color: 'error'
    }
  ];

  const rowActions: RowAction<UserData>[] = [
    {
      id: 'view',
      label: 'View Profile',
      icon: <Eye className="w-4 h-4" />,
      onClick: (user) => onView?.(user)
    },
    {
      id: 'edit',
      label: 'Edit User',
      icon: <Edit className="w-4 h-4" />,
      onClick: (user) => onEdit?.(user)
    },
    {
      id: 'permissions',
      label: 'Manage Permissions',
      icon: <Award className="w-4 h-4" />,
      onClick: (user) => onEdit?.(user)
    },
    {
      id: 'delete',
      label: 'Delete User',
      icon: <Trash2 className="w-4 h-4" />,
      onClick: (user) => onDelete?.(user),
      color: 'error',
      divider: true
    }
  ];

  const filters: TableFilter[] = [
    {
      id: 'role',
      label: 'Role',
      type: 'select',
      options: [
        { value: 'admin', label: 'Admin' },
        { value: 'manager', label: 'Manager' },
        { value: 'agent', label: 'Agent' },
        { value: 'viewer', label: 'Viewer' }
      ]
    },
    {
      id: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
        { value: 'pending', label: 'Pending' }
      ]
    },
    {
      id: 'department',
      label: 'Department',
      type: 'text',
      placeholder: 'Filter by department...'
    }
  ];

  return (
    <Table
      data={users}
      columns={columns}
      variant={variant}
      title="User Management"
      subtitle="Manage system users, roles, and permissions"
      searchable
      filterable
      selectable
      sortable
      pagination
      actions={actions}
      rowActions={rowActions}
      filters={filters}
      loading={loading}
      emptyMessage="No users found. Add users to get started."
    />
  );
};

// Transaction Table
export interface TransactionTableProps {
  transactions: Transaction[];
  onView?: (transaction: Transaction) => void;
  onRefund?: (transaction: Transaction) => void;
  loading?: boolean;
  variant?: 'basic' | 'striped' | 'bordered' | 'compact' | 'elevated' | 'minimal';
}

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  onView,
  onRefund,
  loading = false,
  variant = 'striped'
}) => {
  const columns: TableColumn<Transaction>[] = [
    {
      id: 'id',
      label: 'Transaction ID',
      render: (_, transaction) => (
        <div className="font-mono text-sm text-[--md-sys-color-primary]">
          {transaction.id}
        </div>
      ),
      width: 140
    },
    {
      id: 'customer',
      label: 'Customer',
      render: (_, transaction) => (
        <div>
          <p className="font-medium text-[--md-sys-color-on-surface]">
            {transaction.customerName}
          </p>
          <p className="text-sm text-[--md-sys-color-on-surface-variant]">
            ID: {transaction.customerId}
          </p>
        </div>
      ),
      width: 200
    },
    {
      id: 'type',
      label: 'Type',
      render: (_, transaction) => {
        const typeColors = {
          purchase: 'success',
          redemption: 'warning',
          adjustment: 'info',
          bonus: 'secondary'
        };
        return (
          <Chip
            label={transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
            color={typeColors[transaction.type] as any}
            size="small"
            variant="outlined"
          />
        );
      },
      sortable: true,
      filterable: true
    },
    {
      id: 'amount',
      label: 'Amount',
      render: (_, transaction) => (
        <div className="text-right">
          <p className="font-medium text-[--md-sys-color-on-surface]">
            {formatCurrency(transaction.amount)}
          </p>
          <p className="text-sm text-[--md-sys-color-on-surface-variant]">
            {transaction.points > 0 ? '+' : ''}{formatNumber(transaction.points)} pts
          </p>
        </div>
      ),
      align: 'right',
      sortable: true
    },
    {
      id: 'status',
      label: 'Status',
      render: (_, transaction) => {
        const statusIcon = getStatusIcon(transaction.status);
        return (
          <Chip
            {...(statusIcon ? { icon: statusIcon } : {})}
            label={transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
            color={getStatusColor(transaction.status) as any}
            size="small"
            variant="outlined"
          />
        );
      },
      sortable: true,
      filterable: true
    },
    {
      id: 'channel',
      label: 'Channel',
      render: (_, transaction) => (
        <Chip
          label={transaction.channel.charAt(0).toUpperCase() + transaction.channel.slice(1)}
          size="small"
          variant="filled"
        />
      ),
      sortable: true,
      filterable: true
    },
    {
      id: 'timestamp',
      label: 'Date & Time',
      render: (_, transaction) => (
        <div className="text-sm text-[--md-sys-color-on-surface-variant]">
          {formatDateTime(transaction.timestamp)}
        </div>
      ),
      sortable: true
    }
  ];

  const rowActions: RowAction<Transaction>[] = [
    {
      id: 'view',
      label: 'View Details',
      icon: <Eye className="w-4 h-4" />,
      onClick: (transaction) => onView?.(transaction)
    },
    {
      id: 'refund',
      label: 'Process Refund',
      icon: <CreditCard className="w-4 h-4" />,
      onClick: (transaction) => onRefund?.(transaction),
      disabled: (transaction) => transaction.status !== 'completed',
      color: 'warning'
    }
  ];

  const filters: TableFilter[] = [
    {
      id: 'type',
      label: 'Type',
      type: 'select',
      options: [
        { value: 'purchase', label: 'Purchase' },
        { value: 'redemption', label: 'Redemption' },
        { value: 'adjustment', label: 'Adjustment' },
        { value: 'bonus', label: 'Bonus' }
      ]
    },
    {
      id: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { value: 'completed', label: 'Completed' },
        { value: 'pending', label: 'Pending' },
        { value: 'failed', label: 'Failed' },
        { value: 'cancelled', label: 'Cancelled' }
      ]
    },
    {
      id: 'channel',
      label: 'Channel',
      type: 'select',
      options: [
        { value: 'online', label: 'Online' },
        { value: 'in-store', label: 'In-Store' },
        { value: 'mobile', label: 'Mobile' },
        { value: 'api', label: 'API' }
      ]
    }
  ];

  return (
    <Table
      data={transactions}
      columns={columns}
      variant={variant}
      title="Transaction History"
      subtitle="View and manage all customer transactions"
      searchable
      filterable
      sortable
      pagination
      pageSize={25}
      rowActions={rowActions}
      filters={filters}
      loading={loading}
      emptyMessage="No transactions found."
      realtime
      statusIndicator
    />
  );
};

// Analytics Table
export interface AnalyticsTableProps {
  analytics: Analytics[];
  loading?: boolean;
  variant?: 'basic' | 'striped' | 'bordered' | 'compact' | 'elevated' | 'minimal';
}

export const AnalyticsTable: React.FC<AnalyticsTableProps> = ({
  analytics,
  loading = false,
  variant = 'minimal'
}) => {
  const columns: TableColumn<Analytics>[] = [
    {
      id: 'metric',
      label: 'Metric',
      render: (_, analytic) => (
        <div>
          <p className="font-medium text-[--md-sys-color-on-surface]">
            {analytic.metric}
          </p>
          <p className="text-sm text-[--md-sys-color-on-surface-variant]">
            {analytic.period}
          </p>
        </div>
      ),
      width: 250
    },
    {
      id: 'value',
      label: 'Current Value',
      render: (_, analytic) => (
        <div className="text-right">
          <p className="text-2xl font-bold text-[--md-sys-color-on-surface]">
            {formatNumber(analytic.value)}
          </p>
        </div>
      ),
      align: 'right'
    },
    {
      id: 'change',
      label: 'Change',
      render: (_, analytic) => (
        <div className="flex items-center justify-end gap-2">
          {analytic.trend === 'up' ? (
            <TrendingUp className="w-4 h-4 text-[--md-sys-color-success]" />
          ) : analytic.trend === 'down' ? (
            <TrendingDown className="w-4 h-4 text-[--md-sys-color-error]" />
          ) : null}
          <div className="text-right">
            <p className={`font-medium ${analytic.trend === 'up' ? 'text-[--md-sys-color-success]' :
                analytic.trend === 'down' ? 'text-[--md-sys-color-error]' :
                  'text-[--md-sys-color-on-surface-variant]'
              }`}>
              {analytic.changePercent > 0 ? '+' : ''}{analytic.changePercent.toFixed(1)}%
            </p>
            <p className="text-sm text-[--md-sys-color-on-surface-variant]">
              {analytic.change > 0 ? '+' : ''}{formatNumber(analytic.change)}
            </p>
          </div>
        </div>
      ),
      align: 'right'
    },
    {
      id: 'trend',
      label: 'Trend',
      render: (_, analytic) => (
        <Box sx={{ width: '100%', maxWidth: 120 }}>
          <LinearProgress
            variant="determinate"
            value={Math.abs(analytic.changePercent)}
            color={analytic.trend === 'up' ? 'success' : analytic.trend === 'down' ? 'error' : 'primary'}
            sx={{ height: 6, borderRadius: 1 }}
          />
        </Box>
      ),
      width: 140
    },
    {
      id: 'category',
      label: 'Category',
      render: (_, analytic) => (
        <Chip
          label={analytic.category.charAt(0).toUpperCase() + analytic.category.slice(1)}
          size="small"
          variant="outlined"
        />
      ),
      filterable: true
    }
  ];

  const filters: TableFilter[] = [
    {
      id: 'category',
      label: 'Category',
      type: 'select',
      options: [
        { value: 'engagement', label: 'Engagement' },
        { value: 'revenue', label: 'Revenue' },
        { value: 'growth', label: 'Growth' },
        { value: 'retention', label: 'Retention' }
      ]
    }
  ];

  return (
    <Table
      data={analytics}
      columns={columns}
      variant={variant}
      title="Analytics Dashboard"
      subtitle="Key performance metrics and trends"
      searchable
      filterable
      sortable
      pagination={false}
      filters={filters}
      loading={loading}
      emptyMessage="No analytics data available."
    />
  );
};