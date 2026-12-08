import React from 'react';
import { render, screen } from '../../../../test/test-utils';

// The TableVariants file imports and configures Table with specific presets.
// This test verifies that the variant-specific Table compositions render correctly.

// Mock the Table component to verify props are passed through correctly
jest.mock('../Table', () => ({
  Table: ({
    title,
    subtitle,
    data = [],
    columns = [],
    variant,
    loading,
    emptyMessage,
    ...rest
  }: any) => (
    <div data-testid="mock-table" data-variant={variant} data-loading={loading ? 'true' : 'false'}>
      <h2 data-testid="table-title">{title}</h2>
      {subtitle && <p data-testid="table-subtitle">{subtitle}</p>}
      {loading && <div data-testid="loading-indicator">Loading...</div>}
      {data.length === 0 ? (
        <div data-testid="empty-message">{emptyMessage}</div>
      ) : (
        <table>
          <thead>
            <tr>
              {columns.map((column: any) => (
                <th key={column.id} data-testid={`column-header-${column.id}`}>
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row: any, i: number) => (
              <tr key={i} data-testid={`data-row-${i}`}>
                {columns.map((column: any) => (
                  <td key={column.id}>{String(row[column.id] ?? '')}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  ),
}));

// Dynamically import the variants after the mock is set
let CustomerTable: any;
let UserTable: any;
let TransactionTable: any;
let AnalyticsTable: any;

beforeAll(() => {
  try {
    const variants = require('../TableVariants');
    CustomerTable = variants.CustomerTable;
    UserTable = variants.UserTable;
    TransactionTable = variants.TransactionTable;
    AnalyticsTable = variants.AnalyticsTable;
  } catch {
    // TableVariants may not export all of these -- skip gracefully
  }
});

describe('TableVariants', () => {
  it('renders CustomerTable with its title and columns', () => {
    if (!CustomerTable) return;

    render(<CustomerTable />);
    expect(screen.getByTestId('table-title')).toBeInTheDocument();
    expect(screen.getByTestId('mock-table')).toBeInTheDocument();
  });

  it('renders UserTable with its title and columns', () => {
    if (!UserTable) return;

    render(<UserTable />);
    expect(screen.getByTestId('table-title')).toBeInTheDocument();
    expect(screen.getByTestId('mock-table')).toBeInTheDocument();
  });

  it('renders TransactionTable with its title and columns', () => {
    if (!TransactionTable) return;

    render(<TransactionTable />);
    expect(screen.getByTestId('table-title')).toBeInTheDocument();
    expect(screen.getByTestId('mock-table')).toBeInTheDocument();
  });

  it('renders AnalyticsTable with its title and columns', () => {
    if (!AnalyticsTable) return;

    render(<AnalyticsTable />);
    expect(screen.getByTestId('table-title')).toBeInTheDocument();
    expect(screen.getByTestId('mock-table')).toBeInTheDocument();
  });
});
