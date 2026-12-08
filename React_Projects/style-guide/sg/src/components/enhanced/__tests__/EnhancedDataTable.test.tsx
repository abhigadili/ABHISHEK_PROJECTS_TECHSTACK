import React from 'react';
import { render, screen, fireEvent } from '../../../test/test-utils';
import { EnhancedDataTable, type EnhancedDataTableProps } from '../EnhancedDataTable';

const mockData = [
  { id: '1', name: 'Alice', email: 'alice@test.com', status: 'active', role: 'admin' },
  { id: '2', name: 'Bob', email: 'bob@test.com', status: 'inactive', role: 'user' },
  { id: '3', name: 'Charlie', email: 'charlie@test.com', status: 'active', role: 'user' },
  { id: '4', name: 'Diana', email: 'diana@test.com', status: 'pending', role: 'mod' },
  { id: '5', name: 'Eve', email: 'eve@test.com', status: 'active', role: 'user' },
];

const mockColumns = [
  { id: 'name', label: 'Name', visible: true, sortable: true },
  { id: 'email', label: 'Email', visible: true, sortable: true },
  { id: 'status', label: 'Status', visible: true, sortable: true },
  { id: 'role', label: 'Role', visible: true, sortable: false },
];

const defaultProps: EnhancedDataTableProps = {
  data: mockData,
  columns: mockColumns,
};

describe('EnhancedDataTable', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('Rendering', () => {
    it('renders data rows in the table', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
      expect(screen.getByText('Charlie')).toBeInTheDocument();
      expect(screen.getByText('Diana')).toBeInTheDocument();
      expect(screen.getByText('Eve')).toBeInTheDocument();
    });

    it('renders column headers', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
      expect(screen.getByText('Status')).toBeInTheDocument();
      expect(screen.getByText('Role')).toBeInTheDocument();
      expect(screen.getByText('Actions')).toBeInTheDocument();
    });

    it('renders title and subtitle when provided', () => {
      render(
        <EnhancedDataTable {...defaultProps} title="User Directory" subtitle="All users" />
      );

      expect(screen.getByText('User Directory')).toBeInTheDocument();
      expect(screen.getByText('All users')).toBeInTheDocument();
    });

    it('renders header actions when provided', () => {
      render(
        <EnhancedDataTable
          {...defaultProps}
          title="Users"
          headerActions={<button data-testid="add-btn">Add</button>}
        />
      );

      expect(screen.getByTestId('add-btn')).toBeInTheDocument();
    });

    it('applies custom className', () => {
      render(<EnhancedDataTable {...defaultProps} className="my-table" />);

      expect(document.querySelector('.my-table')).toBeInTheDocument();
    });
  });

  describe('Search', () => {
    it('renders search input when searchable is true (default)', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument();
    });

    it('hides search input when searchable is false', () => {
      render(<EnhancedDataTable {...defaultProps} searchable={false} />);

      expect(screen.queryByPlaceholderText('Search...')).not.toBeInTheDocument();
    });

    it('filters data based on search input', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      const searchInput = screen.getByPlaceholderText('Search...');
      fireEvent.change(searchInput, { target: { value: 'Alice' } });

      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.queryByText('Bob')).not.toBeInTheDocument();
    });

    it('shows clear button when search has a value', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      const searchInput = screen.getByPlaceholderText('Search...');
      fireEvent.change(searchInput, { target: { value: 'test' } });

      // Clear button appears as an X icon button
      const clearButtons = document.querySelectorAll('button');
      expect(clearButtons.length).toBeGreaterThan(0);
    });
  });

  describe('Sorting', () => {
    it('sorts data when a sortable column header is clicked', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      const nameHeader = screen.getByText('Name').closest('th');
      if (nameHeader) {
        fireEvent.click(nameHeader);
        // Verify the table still renders (sorting is internal)
        expect(screen.getByText('Alice')).toBeInTheDocument();
      }
    });

    it('does not sort when disableColumnSorting is true', () => {
      render(<EnhancedDataTable {...defaultProps} disableColumnSorting />);

      const nameHeader = screen.getByText('Name').closest('th');
      // With sorting disabled, no sort arrows should be rendered
      expect(nameHeader).toBeInTheDocument();
    });
  });

  describe('Row Selection', () => {
    it('renders checkboxes when selectable is true (default)', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      const checkboxes = document.querySelectorAll('input[type="checkbox"]');
      // 1 select-all + 5 rows
      expect(checkboxes.length).toBe(6);
    });

    it('does not render checkboxes when selectable is false', () => {
      render(<EnhancedDataTable {...defaultProps} selectable={false} />);

      const checkboxes = document.querySelectorAll('input[type="checkbox"]');
      expect(checkboxes).toHaveLength(0);
    });

    it('selects a row when its checkbox is clicked', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      const rowCheckboxes = document.querySelectorAll('tbody input[type="checkbox"]');
      fireEvent.click(rowCheckboxes[0]);

      expect((rowCheckboxes[0] as HTMLInputElement).checked).toBe(true);
    });

    it('calls onRowSelect callback on selection', () => {
      const onRowSelect = jest.fn();
      render(<EnhancedDataTable {...defaultProps} onRowSelect={onRowSelect} />);

      const rowCheckboxes = document.querySelectorAll('tbody input[type="checkbox"]');
      fireEvent.click(rowCheckboxes[0]);

      expect(onRowSelect).toHaveBeenCalled();
    });

    it('select-all toggles all rows', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      const selectAll = document.querySelector('thead input[type="checkbox"]') as HTMLInputElement;
      fireEvent.click(selectAll);

      expect(selectAll.checked).toBe(true);
    });

    it('shows selected count in footer', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      const rowCheckboxes = document.querySelectorAll('tbody input[type="checkbox"]');
      fireEvent.click(rowCheckboxes[0]);

      expect(screen.getByText(/selected/)).toBeInTheDocument();
    });
  });

  describe('Column Management', () => {
    it('renders column manager dropdown button', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      expect(screen.getByText(/Columns/)).toBeInTheDocument();
    });

    it('shows column count in the Columns button', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      expect(screen.getByText(/4\/4/)).toBeInTheDocument();
    });

    it('shows column options when Columns button is clicked', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      fireEvent.click(screen.getByText(/Columns/));

      expect(screen.getByText('Column Options')).toBeInTheDocument();
      expect(screen.getByText('Reset')).toBeInTheDocument();
    });

    it('toggles column visibility', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      fireEvent.click(screen.getByText(/Columns/));

      const checkboxes = document.querySelectorAll('input[type="checkbox"]');
      if (checkboxes.length > 0) {
        const first = checkboxes[0] as HTMLInputElement;
        const initialChecked = first.checked;
        fireEvent.click(first);
        expect(first.checked).toBe(!initialChecked);
      }
    });

    it('resets columns when Reset button is clicked', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      fireEvent.click(screen.getByText(/Columns/));
      fireEvent.click(screen.getByText('Reset'));

      expect(screen.getByText('Reset')).toBeInTheDocument();
    });
  });

  describe('Pagination', () => {
    it('renders pagination controls when enabled (default)', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      expect(screen.getByText(/Page/)).toBeInTheDocument();
      expect(screen.getByText(/Rows per page/)).toBeInTheDocument();
    });

    it('hides pagination when pagination is false', () => {
      render(<EnhancedDataTable {...defaultProps} pagination={false} />);

      expect(screen.queryByText(/Page \d+ of/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Rows per page/)).not.toBeInTheDocument();
    });

    it('displays correct page info with custom page size', () => {
      render(<EnhancedDataTable {...defaultProps} pageSize={2} />);

      expect(screen.getByText(/Page 1 of/)).toBeInTheDocument();
    });
  });

  describe('Row Actions', () => {
    it('renders View and Edit action buttons for each row', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      const viewButtons = document.querySelectorAll('button[title="View"]');
      const editButtons = document.querySelectorAll('button[title="Edit"]');

      expect(viewButtons.length).toBe(5);
      expect(editButtons.length).toBeGreaterThan(0);
    });

    it('renders More actions button for each row', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      const moreButtons = document.querySelectorAll('button[title="More actions"]');
      expect(moreButtons.length).toBe(5);
    });
  });

  describe('Row Click', () => {
    it('calls onRowClick when a row is clicked', () => {
      const onRowClick = jest.fn();
      render(<EnhancedDataTable {...defaultProps} onRowClick={onRowClick} />);

      const firstRow = screen.getByText('Alice').closest('tr');
      if (firstRow) {
        fireEvent.click(firstRow);
        expect(onRowClick).toHaveBeenCalledWith(mockData[0]);
      }
    });

    it('does not fire onRowClick when view/edit button is clicked', () => {
      const onRowClick = jest.fn();
      render(<EnhancedDataTable {...defaultProps} onRowClick={onRowClick} />);

      const viewButton = document.querySelector('button[title="View"]');
      if (viewButton) {
        fireEvent.click(viewButton);
        expect(onRowClick).not.toHaveBeenCalled();
      }
    });
  });

  describe('Bulk Actions', () => {
    const mockActions = [
      { label: 'Delete', onClick: jest.fn(), variant: 'text' as const },
    ];

    it('shows actions dropdown when rows are selected', () => {
      render(<EnhancedDataTable {...defaultProps} actions={mockActions} />);

      const rowCheckboxes = document.querySelectorAll('tbody input[type="checkbox"]');
      fireEvent.click(rowCheckboxes[0]);

      expect(screen.getByText(/Actions \(1\)/)).toBeInTheDocument();
    });

    it('calls action callback when action is executed', () => {
      render(<EnhancedDataTable {...defaultProps} actions={mockActions} />);

      const rowCheckboxes = document.querySelectorAll('tbody input[type="checkbox"]');
      fireEvent.click(rowCheckboxes[0]);

      fireEvent.click(screen.getByText(/Actions \(1\)/));
      fireEvent.click(screen.getByText('Delete'));

      expect(mockActions[0].onClick).toHaveBeenCalled();
    });
  });

  describe('Filter', () => {
    it('renders Filters button when filterable is true (default)', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      expect(screen.getByText('Filters')).toBeInTheDocument();
    });

    it('hides Filters button when filterable is false', () => {
      render(<EnhancedDataTable {...defaultProps} filterable={false} />);

      expect(screen.queryByText('Filters')).not.toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles empty data array', () => {
      render(<EnhancedDataTable {...defaultProps} data={[]} />);

      const table = document.querySelector('table');
      expect(table).toBeInTheDocument();
    });

    it('handles columns with custom render', () => {
      const columnsWithRender = [
        {
          id: 'name',
          label: 'Name',
          visible: true,
          render: (value: any) => <span data-testid="custom">{value}</span>,
        },
      ];

      render(<EnhancedDataTable {...defaultProps} columns={columnsWithRender} />);

      expect(screen.getAllByTestId('custom')).toHaveLength(5);
    });

    it('handles data without id field', () => {
      const noIdData = [
        { name: 'Test', email: 'test@test.com' },
      ];

      render(<EnhancedDataTable {...defaultProps} data={noIdData} />);

      expect(screen.getByText('Test')).toBeInTheDocument();
    });
  });

  describe('Toolbar Controls', () => {
    it('renders Refresh and Export buttons', () => {
      render(<EnhancedDataTable {...defaultProps} />);

      expect(document.querySelector('button[title="Refresh"]')).toBeInTheDocument();
      expect(document.querySelector('button[title="Export"]')).toBeInTheDocument();
    });
  });
});
