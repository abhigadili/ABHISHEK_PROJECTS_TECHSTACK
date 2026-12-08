import React from 'react';
import { render, screen } from '../../../../test/test-utils';

// Ensure TextEncoder/TextDecoder are available before requiring MUI X DataGridPro modules
beforeAll(() => {
  const util = require('util');
  if (!(global as any).TextEncoder) {
    (global as any).TextEncoder = util.TextEncoder;
  }
  if (!(global as any).TextDecoder) {
    (global as any).TextDecoder = util.TextDecoder as any;
  }
});

let AdvancedDataGrid: any;
let DetailsDataGrid: any;
let DragDropDataGrid: any;
let HierarchicalDataGrid: any;
let SimpleDataGrid: any;

beforeAll(() => {
  AdvancedDataGrid = require('../datagrid/AdvancedDataGrid').AdvancedDataGrid;
  DetailsDataGrid = require('../datagrid/DetailsDataGrid').DetailsDataGrid;
  DragDropDataGrid = require('../datagrid/DragDropDataGrid').DragDropDataGrid;
  HierarchicalDataGrid = require('../datagrid/HierarchicalDataGrid').HierarchicalDataGrid;
  SimpleDataGrid = require('../datagrid/SimpleDataGrid').SimpleDataGrid;
});

const rows = [
  { id: 1, name: 'Alpha', status: 'active', path: ['Alpha'], businessName: 'Alpha Co.' },
  { id: 2, name: 'Beta', status: 'inactive', path: ['Beta'], businessName: 'Beta LLC' },
];

const columns = [
  { field: 'name', headerName: 'Name', width: 150 },
];

describe('DataGrid variants', () => {
  describe('SimpleDataGrid', () => {
    it('renders the title in the toolbar', async () => {
      render(<SimpleDataGrid rows={rows} columns={columns as any} title="Simple Table" description="Table description" />);
      expect(screen.getByText('Simple Table')).toBeInTheDocument();
    });

    it('renders the description when provided', async () => {
      render(<SimpleDataGrid rows={rows} columns={columns as any} title="Simple" description="A description" />);
      expect(screen.getByText('A description')).toBeInTheDocument();
    });

    it('renders a data grid', async () => {
      render(<SimpleDataGrid rows={rows} columns={columns as any} title="Simple" />);
      expect(await screen.findByRole('grid')).toBeInTheDocument();
    });
  });

  describe('AdvancedDataGrid', () => {
    it('renders header title', async () => {
      render(<AdvancedDataGrid data={rows} columns={columns as any} title="Advanced" description="Desc" />);
      expect(screen.getByText('Advanced')).toBeInTheDocument();
    });

    it('renders the data grid', async () => {
      render(<AdvancedDataGrid data={rows} columns={columns as any} title="Advanced" />);
      expect(await screen.findByRole('grid')).toBeInTheDocument();
    });
  });

  describe('DetailsDataGrid', () => {
    it('renders header title', async () => {
      render(<DetailsDataGrid rows={rows} columns={columns as any} title="DOD" description="Desc" />);
      expect(screen.getByText('DOD')).toBeInTheDocument();
    });

    it('renders the data grid', async () => {
      render(<DetailsDataGrid rows={rows} columns={columns as any} title="DOD" />);
      expect(await screen.findByRole('grid')).toBeInTheDocument();
    });
  });

  describe('DragDropDataGrid', () => {
    it('renders header title', async () => {
      render(<DragDropDataGrid rows={rows} columns={columns as any} title="DragDrop" description="Desc" />);
      expect(screen.getByText('DragDrop')).toBeInTheDocument();
    });

    it('renders the data grid', async () => {
      render(<DragDropDataGrid rows={rows} columns={columns as any} title="DragDrop" />);
      expect(await screen.findByRole('grid')).toBeInTheDocument();
    });
  });

  describe('HierarchicalDataGrid', () => {
    it('renders header title', async () => {
      render(<HierarchicalDataGrid rows={rows} columns={columns as any} title="Hier" description="Desc" />);
      expect(screen.getByText('Hier')).toBeInTheDocument();
    });

    it('renders the data grid with treegrid role', async () => {
      render(<HierarchicalDataGrid rows={rows} columns={columns as any} title="Hier" />);
      expect(await screen.findByRole('treegrid')).toBeInTheDocument();
    });
  });
});
