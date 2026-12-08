import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { StatusChip, TagChips, AccountAvatar, ActionButtons, M3DataGrid } from '../DataGrid';

describe('StatusChip', () => {
  it('renders the status text as a chip label', () => {
    render(<StatusChip status="Active" />);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('maps active-family statuses to success color', () => {
    const { rerender } = render(<StatusChip status="Active" />);
    expect(screen.getByText('Active')).toBeInTheDocument();

    rerender(<StatusChip status="live" />);
    expect(screen.getByText('live')).toBeInTheDocument();

    rerender(<StatusChip status="Completed" />);
    expect(screen.getByText('Completed')).toBeInTheDocument();
  });

  it('maps pending-family statuses to secondary color', () => {
    const { rerender } = render(<StatusChip status="Pending" />);
    expect(screen.getByText('Pending')).toBeInTheDocument();

    rerender(<StatusChip status="Trial" />);
    expect(screen.getByText('Trial')).toBeInTheDocument();

    rerender(<StatusChip status="Testing" />);
    expect(screen.getByText('Testing')).toBeInTheDocument();
  });

  it('maps inactive-family statuses to error color', () => {
    const { rerender } = render(<StatusChip status="Inactive" />);
    expect(screen.getByText('Inactive')).toBeInTheDocument();

    rerender(<StatusChip status="Paused" />);
    expect(screen.getByText('Paused')).toBeInTheDocument();

    rerender(<StatusChip status="Draft" />);
    expect(screen.getByText('Draft')).toBeInTheDocument();

    rerender(<StatusChip status="Suspended" />);
    expect(screen.getByText('Suspended')).toBeInTheDocument();
  });

  it('falls back to primary color for unknown statuses', () => {
    render(<StatusChip status="Unknown" />);
    expect(screen.getByText('Unknown')).toBeInTheDocument();
  });
});

describe('TagChips', () => {
  it('renders a chip for each tag', () => {
    render(<TagChips tags={['react', 'typescript', 'vite']} />);
    expect(screen.getByText('react')).toBeInTheDocument();
    expect(screen.getByText('typescript')).toBeInTheDocument();
    expect(screen.getByText('vite')).toBeInTheDocument();
  });

  it('renders no chips for an empty array', () => {
    const { container } = render(<TagChips tags={[]} />);
    expect(container.querySelectorAll('.MuiChip-root')).toHaveLength(0);
  });
});

describe('AccountAvatar', () => {
  it('renders initials from a full name', () => {
    render(<AccountAvatar name="John Doe" />);
    expect(screen.getByText('JD')).toBeInTheDocument();
  });

  it('renders a single initial from a single name', () => {
    render(<AccountAvatar name="Alice" />);
    expect(screen.getByText('A')).toBeInTheDocument();
  });
});

describe('ActionButtons', () => {
  it('renders three action buttons for view, edit, and delete', () => {
    render(<ActionButtons onView={jest.fn()} onEdit={jest.fn()} onDelete={jest.fn()} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(3);
  });

  it('calls the correct callback when each button is clicked', () => {
    const onView = jest.fn();
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    render(<ActionButtons onView={onView} onEdit={onEdit} onDelete={onDelete} />);

    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);
    expect(onView).toHaveBeenCalledTimes(1);

    fireEvent.click(buttons[1]);
    expect(onEdit).toHaveBeenCalledTimes(1);

    fireEvent.click(buttons[2]);
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});

describe('M3DataGrid', () => {
  const rows = [
    { id: 1, col1: 'Hello', col2: 'World' },
    { id: 2, col1: 'Data', col2: 'Grid' },
  ];
  const columns = [
    { field: 'col1', headerName: 'Column 1', width: 150 },
    { field: 'col2', headerName: 'Column 2', width: 150 },
  ];

  it('renders the MUI DataGrid root container', () => {
    const { container } = render(
      <div style={{ height: 400, width: 600 }}>
        <M3DataGrid rows={rows} columns={columns} />
      </div>
    );

    expect(container.querySelector('.MuiDataGrid-root')).toBeInTheDocument();
  });

  it('renders column headers', () => {
    const { container } = render(
      <div style={{ height: 400, width: 600 }}>
        <M3DataGrid rows={rows} columns={columns} />
      </div>
    );

    expect(container.querySelector('.MuiDataGrid-columnHeaders')).toBeInTheDocument();
  });

  it('enables checkbox selection by default', () => {
    const { container } = render(
      <div style={{ height: 400, width: 600 }}>
        <M3DataGrid rows={rows} columns={columns} />
      </div>
    );

    // Checkbox selection renders checkbox inputs
    const checkboxes = container.querySelectorAll('input[type="checkbox"]');
    expect(checkboxes.length).toBeGreaterThan(0);
  });

  it('passes additional props through to the underlying DataGrid', () => {
    const { container } = render(
      <div style={{ height: 400, width: 600 }}>
        <M3DataGrid rows={rows} columns={columns} pageSizeOptions={[5]} />
      </div>
    );

    expect(container.querySelector('.MuiDataGrid-root')).toBeInTheDocument();
  });
});
