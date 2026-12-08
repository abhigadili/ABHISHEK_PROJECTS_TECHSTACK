export { Table } from './Table';
export type { 
  TableProps, 
  TableColumn, 
  TableFilter, 
  TableAction, 
  RowAction, 
  TableVariant, 
  TableSize, 
  SortDirection 
} from './Table';

export { 
  CustomerTable, 
  UserTable, 
  TransactionTable, 
  AnalyticsTable 
} from './TableVariants';
export type { 
  Customer, 
  User as TableUser, 
  Transaction, 
  Analytics,
  CustomerTableProps,
  UserTableProps,
  TransactionTableProps,
  AnalyticsTableProps
} from './TableVariants';