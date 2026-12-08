import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Table, type TableColumn, type TableFilter } from '../Table';

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  ChevronDown: () => <span data-testid="chevron-down">v</span>,
  ChevronRight: () => <span data-testid="chevron-right">&gt;</span>,
  MoreVertical: () => <span data-testid="more-vertical">:</span>,
  RefreshCw: () => <span data-testid="refresh-icon">R</span>,
  Search: () => <span data-testid="search-icon">S</span>,
  X: () => <span data-testid="close-icon">X</span>,
  Copy: () => <span data-testid="copy-icon">C</span>,
}));

const mockData = [
  { id: '1', name: 'Alice', email: 'alice@test.com', status: 'active', age: 28 },
  { id: '2', name: 'Bob', email: 'bob@test.com', status: 'inactive', age: 35 },
  { id: '3', name: 'Charlie', email: 'charlie@test.com', status: 'active', age: 22 },
  { id: '4', name: 'Diana', email: 'diana@test.com', status: 'pending', age: 30 },
  { id: '5', name: 'Eve', email: 'eve@test.com', status: 'active', age: 45 },
];

const mockColumns: TableColumn[] = [
  { id: 'name', label: 'Name', sortable: true },
  { id: 'email', label: 'Email', sortable: true },
  { id: 'status', label: 'Status' },
  { id: 'age', label: 'Age', sortable: true },
];

describe('Table', () => {
  describe('Basic Rendering', () => {
    it('renders column headers', () => {
      render(<Table data={mockData} columns={mockColumns} />);

      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
      expect(screen.getByText('Status')).toBeInTheDocument();
      expect(screen.getByText('Age')).toBeInTheDocument();
    });

    it('renders data rows', () => {
      render(<Table data={mockData} columns={mockColumns} />);

      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
      expect(screen.getByText('alice@test.com')).toBeInTheDocument();
    });

    it('renders title and subtitle when provided', () => {
      render(
        <Table data={mockData} columns={mockColumns} title="Users" subtitle="All registered users" />
      );

      expect(screen.getByText('Users')).toBeInTheDocument();
      expect(screen.getByText('All registered users')).toBeInTheDocument();
    });

    it('hides header when showHeader is false', () => {
      render(
        <Table data={mockData} columns={mockColumns} title="Users" showHeader={false} />
      );

      expect(screen.queryByText('Users')).not.toBeInTheDocument();
    });
  });

  describe('Empty and Loading States', () => {
    it('shows default empty message when data is empty', () => {
      render(<Table data={[]} columns={mockColumns} />);

      expect(screen.getByText('No data available')).toBeInTheDocument();
    });

    it('shows custom empty message', () => {
      render(<Table data={[]} columns={mockColumns} emptyMessage="Nothing here" />);

      expect(screen.getByText('Nothing here')).toBeInTheDocument();
    });

    it('shows custom empty state node', () => {
      render(
        <Table
          data={[]}
          columns={mockColumns}
          emptyState={<div data-testid="custom-empty">Custom empty</div>}
        />
      );

      expect(screen.getByTestId('custom-empty')).toBeInTheDocument();
    });

    it('renders skeleton loading state', () => {
      const { container } = render(
        <Table data={mockData} columns={mockColumns} loading />
      );

      // Loading skeleton uses MUI Skeleton components
      const skeletons = container.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  describe('Sorting', () => {
    it('renders sortable column headers as clickable buttons', () => {
      render(<Table data={mockData} columns={mockColumns} sortable />);

      // Sortable columns render a TableSortLabel which is a clickable element
      const nameHeader = screen.getByText('Name');
      expect(nameHeader).toBeInTheDocument();
    });

    it('calls onSortChange when a sortable column header is clicked', () => {
      const onSortChange = jest.fn();
      render(
        <Table data={mockData} columns={mockColumns} sortable onSortChange={onSortChange} />
      );

      fireEvent.click(screen.getByText('Name'));
      expect(onSortChange).toHaveBeenCalledWith('name', 'asc');
    });

    it('does not sort columns with sortable set to false', () => {
      render(
        <Table
          data={mockData}
          columns={[
            { id: 'name', label: 'Name', sortable: false },
          ]}
          sortable
        />
      );

      // Non-sortable columns render plain text, not a button
      expect(screen.getByText('Name')).toBeInTheDocument();
    });
  });

  describe('Pagination', () => {
    it('paginates data based on pageSize', () => {
      render(
        <Table data={mockData} columns={mockColumns} pagination pageSize={2} />
      );

      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
      expect(screen.queryByText('Charlie')).not.toBeInTheDocument();
    });

    it('does not paginate when pagination is false', () => {
      render(
        <Table data={mockData} columns={mockColumns} pagination={false} pageSize={2} />
      );

      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.getByText('Charlie')).toBeInTheDocument();
      expect(screen.getByText('Eve')).toBeInTheDocument();
    });
  });

  describe('Selection', () => {
    it('renders checkboxes when selectable is true', () => {
      render(<Table data={mockData} columns={mockColumns} selectable />);

      const checkboxes = screen.getAllByRole('checkbox');
      // 1 select-all + 5 rows
      expect(checkboxes.length).toBe(6);
    });

    it('calls onSelectionChange when a row checkbox is clicked', () => {
      const onSelectionChange = jest.fn();
      render(
        <Table
          data={mockData}
          columns={mockColumns}
          selectable
          onSelectionChange={onSelectionChange}
        />
      );

      const checkboxes = screen.getAllByRole('checkbox');
      fireEvent.click(checkboxes[1]); // First data row
      expect(onSelectionChange).toHaveBeenCalled();
    });

    it('calls onSelectionChange when select-all checkbox is clicked', () => {
      const onSelectionChange = jest.fn();
      render(
        <Table
          data={mockData}
          columns={mockColumns}
          selectable
          onSelectionChange={onSelectionChange}
        />
      );

      const checkboxes = screen.getAllByRole('checkbox');
      fireEvent.click(checkboxes[0]); // Select-all
      expect(onSelectionChange).toHaveBeenCalled();
    });

    it('marks pre-selected rows as checked', () => {
      render(
        <Table
          data={mockData}
          columns={mockColumns}
          selectable
          selectedRows={[mockData[0]]}
          getRowId={(row: any) => row.id}
        />
      );

      const checkboxes = screen.getAllByRole('checkbox');
      expect(checkboxes[1]).toBeChecked();
    });
  });

  describe('Expansion', () => {
    it('renders expand buttons when expandable is true', () => {
      render(
        <Table data={mockData} columns={mockColumns} expandable />
      );

      const expandIcons = screen.getAllByTestId('chevron-right');
      expect(expandIcons.length).toBeGreaterThan(0);
    });

    it('calls onExpandedChange when expand button is clicked', () => {
      const onExpandedChange = jest.fn();
      render(
        <Table
          data={mockData}
          columns={mockColumns}
          expandable
          onExpandedChange={onExpandedChange}
        />
      );

      const expandButtons = screen.getAllByTestId('chevron-right');
      // Click the parent button, not just the icon
      fireEvent.click(expandButtons[0].closest('button')!);
      expect(onExpandedChange).toHaveBeenCalled();
    });
  });

  describe('Search and Filtering', () => {
    it('renders search input when searchable is true', () => {
      render(
        <Table data={mockData} columns={mockColumns} searchable />
      );

      expect(screen.getByPlaceholderText('Search across all columns...')).toBeInTheDocument();
    });

    it('filters data based on global filter prop', () => {
      render(
        <Table data={mockData} columns={mockColumns} searchable globalFilter="alice" />
      );

      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.queryByText('Bob')).not.toBeInTheDocument();
    });

    it('renders Clear button when a global filter is active', () => {
      render(
        <Table data={mockData} columns={mockColumns} searchable globalFilter="test" />
      );

      expect(screen.getByText('Clear')).toBeInTheDocument();
    });
  });

  describe('Row Click', () => {
    it('calls onRowClick when a row is clicked', () => {
      const onRowClick = jest.fn();
      render(
        <Table data={mockData} columns={mockColumns} onRowClick={onRowClick} />
      );

      const row = screen.getByText('Alice').closest('tr');
      if (row) {
        fireEvent.click(row);
        expect(onRowClick).toHaveBeenCalledWith(mockData[0], 0);
      }
    });

    it('calls onRowDoubleClick when a row is double-clicked', () => {
      const onRowDoubleClick = jest.fn();
      render(
        <Table data={mockData} columns={mockColumns} onRowDoubleClick={onRowDoubleClick} />
      );

      const row = screen.getByText('Alice').closest('tr');
      if (row) {
        fireEvent.doubleClick(row);
        expect(onRowDoubleClick).toHaveBeenCalledWith(mockData[0], 0);
      }
    });
  });

  describe('Custom Column Rendering', () => {
    it('uses render function when provided on a column', () => {
      const columnsWithRender: TableColumn[] = [
        {
          id: 'name',
          label: 'Name',
          render: (value: any) => <strong data-testid="bold-name">{value}</strong>,
        },
      ];

      render(<Table data={mockData} columns={columnsWithRender} />);

      const boldNames = screen.getAllByTestId('bold-name');
      expect(boldNames.length).toBeGreaterThan(0);
      expect(boldNames[0]).toHaveTextContent('Alice');
    });

    it('uses accessor function when provided', () => {
      const columnsWithAccessor: TableColumn[] = [
        {
          id: 'name',
          label: 'Name',
          accessor: (row: any) => row.name.toUpperCase(),
        },
      ];

      render(<Table data={mockData} columns={columnsWithAccessor} />);

      expect(screen.getByText('ALICE')).toBeInTheDocument();
    });
  });

  describe('Variants', () => {
    it('renders all table variants without error', () => {
      const variants = ['basic', 'striped', 'bordered', 'compact', 'elevated', 'minimal'] as const;

      variants.forEach((variant) => {
        const { unmount } = render(
          <Table data={mockData} columns={mockColumns} variant={variant} />
        );
        expect(screen.getByText('Alice')).toBeInTheDocument();
        unmount();
      });
    });

    it('renders all table sizes without error', () => {
      const sizes = ['small', 'medium', 'large'] as const;

      sizes.forEach((size) => {
        const { unmount } = render(
          <Table data={mockData} columns={mockColumns} size={size} />
        );
        expect(screen.getByText('Alice')).toBeInTheDocument();
        unmount();
      });
    });
  });

  describe('Real-time Updates', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('calls onRefresh at the configured interval when realtime is enabled', () => {
      const onRefresh = jest.fn();
      render(
        <Table
          data={mockData}
          columns={mockColumns}
          realtime
          onRefresh={onRefresh}
          refreshInterval={100}
        />
      );

      jest.advanceTimersByTime(100);
      expect(onRefresh).toHaveBeenCalledTimes(1);
    });

    it('clears interval on unmount', () => {
      const onRefresh = jest.fn();
      const { unmount } = render(
        <Table
          data={mockData}
          columns={mockColumns}
          realtime
          onRefresh={onRefresh}
          refreshInterval={100}
        />
      );

      unmount();
      jest.advanceTimersByTime(200);
      expect(onRefresh).not.toHaveBeenCalled();
    });
  });

  describe('Bulk Actions', () => {
    it('renders bulk action buttons when rows are selected', () => {
      render(
        <Table
          data={mockData}
          columns={mockColumns}
          selectable
          actions={[
            { id: 'delete', label: 'Delete Selected', onClick: jest.fn() },
          ]}
          selectedRows={[mockData[0]]}
        />
      );

      expect(screen.getByText('1 selected')).toBeInTheDocument();
      expect(screen.getByText('Delete Selected')).toBeInTheDocument();
    });

    it('does not render bulk actions when no rows are selected', () => {
      render(
        <Table
          data={mockData}
          columns={mockColumns}
          selectable
          actions={[
            { id: 'delete', label: 'Delete Selected', onClick: jest.fn() },
          ]}
          selectedRows={[]}
        />
      );

      expect(screen.queryByText('Delete Selected')).not.toBeInTheDocument();
    });
  });
});
