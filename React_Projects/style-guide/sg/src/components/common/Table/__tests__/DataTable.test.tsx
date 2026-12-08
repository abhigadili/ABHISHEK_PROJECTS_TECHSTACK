import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DataTable } from '../DataTable';

// styled passthrough
jest.mock('@mui/material/styles', () => {
  const actual = jest.requireActual('@mui/material/styles');
  return {
    ...actual,
    styled:
      (Component: any) =>
      () => (props: any) => React.createElement(Component, props),
  };
});

// Minimal MUI component mocks for interaction testing
jest.mock('@mui/material', () => {
  const React = require('react');
  const stripDomProps = (props: any) => {
    const { startIcon, disableRipple, sortDirection, fullWidth, hover, sx, ...rest } = props || {};
    return rest;
  };
  const Passthrough = (tag: any) =>
    React.forwardRef(({ children, className, sx, ...rest }: any, ref: any) =>
      React.createElement(tag, { ref, className, ...stripDomProps(rest) }, children)
    );
  const Box = Passthrough('div');
  const Paper = Passthrough('div');
  const Typography = Passthrough('div');
  const Divider = Passthrough('hr');
  const Badge = ({ badgeContent, children }: any) => (
    <div><span data-testid="badge">{badgeContent}</span>{children}</div>
  );
  const Button = ({ children, onClick, className }: any) => (
    <button onClick={onClick} className={className}>{children}</button>
  );
  const IconButton = Button;
  const Chip = ({ label, onDelete }: any) => (
    <div>
      <span>{label}</span>
      {onDelete && <button onClick={onDelete}>Delete</button>}
    </div>
  );
  const Collapse = ({ in: open, children }: any) => (<div>{open ? children : null}</div>);
  const FormGroup = Passthrough('div');
  const FormControl = Passthrough('div');
  const InputLabel = ({ children }: any) => <label>{children}</label>;
  const FormControlLabel = ({ control, label }: any) => (
    <label>{control}{label}</label>
  );
  const Checkbox = ({ checked, onChange, onClick, indeterminate, disableRipple, ...rest }: any) => (
    <input type="checkbox" aria-checked={!!checked} checked={!!checked} onChange={(e) => onChange?.(e)} onClick={onClick} {...stripDomProps(rest)} />
  );
  const InputAdornment = ({ children }: any) => <span>{children}</span>;
  const Menu = ({ open, children }: any) => open ? <div role="menu">{children}</div> : null;
  const MenuItem = ({ children, value, onClick }: any) => <option value={value} onClick={onClick}>{children}</option>;
  const Select = ({ value, onChange, children, ...rest }: any) => (
    <select aria-label="select" value={value} onChange={onChange} {...stripDomProps(rest)}>{children}</select>
  );
  const TableContainer = Passthrough('div');
  const Table = ({ children, ...rest }: any) => <table {...rest}>{children}</table>;
  const TableHead = ({ children }: any) => <thead>{children}</thead>;
  const TableBody = ({ children }: any) => <tbody>{children}</tbody>;
  const TableRow = ({ children, onClick, ...rest }: any) => <tr onClick={onClick} {...stripDomProps(rest)}>{children}</tr>;
  const TableCell = ({ children, align, ...rest }: any) => <td align={align} {...stripDomProps(rest)}>{children}</td>;
  const TableSortLabel = ({ children, onClick }: any) => <button onClick={onClick}>{children}</button>;
  const TextField = ({ value, onChange, placeholder }: any) => (
    <input data-testid="search-input" value={value} onChange={onChange} placeholder={placeholder} />
  );
  const LinearProgress = () => <div>Loading...</div>;
  const Tooltip = ({ children, title }: any) => <div title={title}>{children}</div>;
  const TablePagination = ({ count, rowsPerPage, page, onPageChange, onRowsPerPageChange }: any) => (
    <div>
      <span>Page {page + 1}</span>
      <span>Rows per page: {rowsPerPage}</span>
      <span>Total: {count}</span>
      <button onClick={() => onPageChange({}, Math.max(0, page - 1))}>Previous</button>
      <button onClick={() => onPageChange({}, page + 1)}>Next</button>
      <select value={rowsPerPage} onChange={(e) => onRowsPerPageChange({ target: { value: e.target.value } })}>
        <option value={10}>10</option>
        <option value={25}>25</option>
        <option value={50}>50</option>
        <option value={100}>100</option>
      </select>
    </div>
  );
  return {
    __esModule: true,
    Box, Paper, Typography, Divider, Badge, Button, IconButton, Chip, Collapse,
    FormGroup, FormControl, InputLabel, FormControlLabel, Checkbox, InputAdornment,
    Menu, MenuItem, Select, Table, TableBody, TableCell, TableContainer, TableHead,
    TablePagination, TableRow, TableSortLabel, TextField, LinearProgress, Tooltip,
    styled: (Component: any) => (styles: any) => React.forwardRef((props: any, ref: any) => React.createElement(Component || 'div', { ref, ...props })),
  };
});

jest.mock('lucide-react', () => ({
  ChevronDown: () => <span>v</span>,
  ChevronRight: () => <span>&gt;</span>,
  Download: () => <span>DL</span>,
  Filter: () => <span>F</span>,
  FilterX: () => <span>FX</span>,
  Search: () => <span>S</span>,
  Settings: () => <span>SET</span>,
  X: () => <span>X</span>,
}));

type Row = { id: string; name: string; email: string; age: number; status: string };

const columns = [
  { id: 'name', label: 'Name', sortable: true, filterable: true, filterType: 'text' as const },
  { id: 'email', label: 'Email', sortable: true },
  { id: 'age', label: 'Age', numeric: true, sortable: true },
  { id: 'status', label: 'Status', sortable: true, filterable: true, filterType: 'select' as const, filterOptions: [
    { value: 'all', label: 'All' },
    { value: 'active', label: 'active' },
    { value: 'inactive', label: 'inactive' },
  ]},
];

const data: Row[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', age: 30, status: 'active' },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', age: 25, status: 'inactive' },
  { id: '3', name: 'Bob Johnson', email: 'bob@example.com', age: 35, status: 'active' },
];

describe('DataTable', () => {
  it('renders title and subtitle', () => {
    render(<DataTable<Row> title="Users" subtitle="All users" columns={columns} data={data} />);
    expect(screen.getByText('Users')).toBeInTheDocument();
    expect(screen.getByText('All users')).toBeInTheDocument();
  });

  it('renders column headers and data rows', () => {
    render(<DataTable<Row> columns={columns} data={data} />);
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();
  });

  it('filters rows by search input', async () => {
    const user = userEvent.setup();
    render(<DataTable<Row> columns={columns} data={data} />);

    await user.type(screen.getByTestId('search-input'), 'Jane');
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.queryByText('Bob Johnson')).not.toBeInTheDocument();
  });

  it('displays search filter chip and clears on delete', async () => {
    const user = userEvent.setup();
    render(<DataTable<Row> columns={columns} data={data} />);

    await user.type(screen.getByTestId('search-input'), 'Jane');
    expect(screen.getByText(/Search:/)).toBeInTheDocument();

    await user.click(screen.getByText('Delete'));
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('sorts data when column header is clicked', async () => {
    const user = userEvent.setup();
    render(<DataTable<Row> columns={columns} data={data} defaultSortBy="name" defaultSortOrder="asc" />);

    const nameHeader = screen.getByRole('button', { name: 'Name' });
    const getFirstRowName = () => screen.getAllByRole('row')[1].querySelector('td')?.textContent;

    expect(getFirstRowName()).toBe('Bob Johnson');

    await user.click(nameHeader);
    expect(getFirstRowName()).toBe('John Doe');
  });

  it('handles select-all checkbox', async () => {
    const user = userEvent.setup();
    const onRowSelect = jest.fn();
    render(<DataTable<Row> columns={columns} data={data} selectable onRowSelect={onRowSelect} />);

    const checkboxes = screen.getAllByRole('checkbox');
    await user.click(checkboxes[0]);
    expect(onRowSelect).toHaveBeenCalled();
  });

  it('calls onRowClick when a row is clicked', async () => {
    const user = userEvent.setup();
    const onRowClick = jest.fn();
    render(<DataTable<Row> columns={columns} data={data} onRowClick={onRowClick} />);

    const dataRow = screen.getAllByRole('row')[1];
    await user.click(dataRow);
    expect(onRowClick).toHaveBeenCalled();
  });

  it('shows loading state', () => {
    render(<DataTable<Row> columns={columns} data={[]} loading />);
    expect(screen.getAllByText('Loading...')[0]).toBeInTheDocument();
  });

  it('shows empty state message when no data matches', async () => {
    const user = userEvent.setup();
    render(<DataTable<Row> columns={columns} data={data} />);

    await user.type(screen.getByTestId('search-input'), 'zzz-no-match');
    expect(screen.getByText('No data found')).toBeInTheDocument();
  });

  it('handles pagination and page navigation', async () => {
    const user = userEvent.setup();
    const bigData: Row[] = Array.from({ length: 40 }).map((_, i) => ({
      id: String(i + 1), name: `User ${i + 1}`, email: `u${i+1}@e.com`, age: 20 + i, status: i % 2 ? 'active' : 'inactive',
    }));
    render(<DataTable<Row> columns={columns} data={bigData} />);

    await user.click(screen.getByText('Next'));
    expect(screen.getByText(/Page 2/)).toBeInTheDocument();
  });

  it('renders expandable rows and shows expanded content', async () => {
    const user = userEvent.setup();
    const onExpandedChange = jest.fn();
    render(
      <DataTable<Row>
        columns={columns}
        data={[data[0]]}
        expandable
        expandedContent={(row) => <div>Details for {row.name}</div>}
        onExpandedChange={onExpandedChange}
      />
    );

    const row = screen.getAllByRole('row')[1];
    const toggleBtn = within(row).getAllByRole('button')[0];
    await user.click(toggleBtn);
    expect(onExpandedChange).toHaveBeenCalled();
    expect(screen.getByText('Details for John Doe')).toBeInTheDocument();
  });

  it('renders bulk actions bar when rows are selected', async () => {
    const user = userEvent.setup();
    const bulkAction = jest.fn();
    render(
      <DataTable<Row>
        columns={columns}
        data={data}
        selectable
        bulkActions={[{ id: 'del', label: 'Delete', action: bulkAction }]}
      />
    );

    const checkboxes = screen.getAllByRole('checkbox');
    await user.click(checkboxes[1]);
    expect(screen.getByText('1 selected')).toBeInTheDocument();

    await user.click(screen.getByText('Delete'));
    expect(bulkAction).toHaveBeenCalled();
  });
});
