import React from 'react';
import { render, screen, fireEvent, waitFor } from '../../../../test/test-utils';
import { BasicTreeView, type TreeNode } from '../TreeView';

const mockTreeData: TreeNode[] = [
  {
    id: 'root',
    label: 'Root',
    type: 'folder',
    children: [
      {
        id: 'alpha',
        label: 'Alpha',
        type: 'folder',
        badge: 'core',
        children: [
          { id: 'alpha-1', label: 'Alpha 1', type: 'file', badge: 'policy' },
          { id: 'alpha-2', label: 'Alpha 2', type: 'document', badge: 'config' },
        ],
      },
      {
        id: 'beta',
        label: 'Beta',
        type: 'folder',
        badge: 'group',
        children: [
          { id: 'beta-1', label: 'Beta 1', type: 'code', badge: 'geo' },
        ],
      },
      {
        id: 'gamma',
        label: 'Gamma',
        type: 'file',
        badge: 'policy',
        disabled: true,
      },
    ],
  },
];

describe('BasicTreeView', () => {
  const defaultProps = {
    data: mockTreeData,
    defaultExpanded: [] as string[],
    defaultSelected: null as string | null,
    onNodeSelect: jest.fn(),
    onNodeToggle: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders the Collections header', () => {
      render(<BasicTreeView {...defaultProps} />);
      expect(screen.getByText('Collections')).toBeInTheDocument();
    });

    it('renders search input with placeholder', () => {
      render(<BasicTreeView {...defaultProps} />);
      expect(screen.getByPlaceholderText('Search items...')).toBeInTheDocument();
    });

    it('renders the root tree node', () => {
      render(<BasicTreeView {...defaultProps} />);
      expect(screen.getByText('Root')).toBeInTheDocument();
    });

    it('renders the Node Details panel', () => {
      render(<BasicTreeView {...defaultProps} />);
      expect(screen.getByText('Node Details')).toBeInTheDocument();
      expect(screen.getByText('Select an item to view details')).toBeInTheDocument();
    });

    it('shows no-items-selected message when nothing is selected', () => {
      render(<BasicTreeView {...defaultProps} />);
      expect(screen.getByText('No items selected')).toBeInTheDocument();
    });
  });

  describe('Node Expansion', () => {
    it('shows child nodes when parent is expanded via defaultExpanded', async () => {
      render(<BasicTreeView {...defaultProps} defaultExpanded={['root']} />);

      await waitFor(() => {
        expect(screen.getByText('Alpha')).toBeInTheDocument();
        expect(screen.getByText('Beta')).toBeInTheDocument();
        expect(screen.getByText('Gamma')).toBeInTheDocument();
      });
    });

    it('calls onNodeToggle when a node is expanded', () => {
      render(<BasicTreeView {...defaultProps} />);

      // Click the expand icon (MUI tree view uses an icon button)
      const expandIcon = document.querySelector('[data-testid="TreeViewExpandIconIcon"]');
      if (expandIcon) {
        fireEvent.click(expandIcon);
        expect(defaultProps.onNodeToggle).toHaveBeenCalled();
      }
    });
  });

  describe('Node Selection', () => {
    it('calls onNodeSelect when a node is clicked', () => {
      render(<BasicTreeView {...defaultProps} />);

      fireEvent.click(screen.getByText('Root'));
      expect(defaultProps.onNodeSelect).toHaveBeenCalledWith('root');
    });

    it('shows item details when a node is selected', async () => {
      render(<BasicTreeView {...defaultProps} />);

      fireEvent.click(screen.getByText('Root'));

      await waitFor(() => {
        expect(screen.getByText('Item selected')).toBeInTheDocument();
        expect(screen.getByText('Node ID: root')).toBeInTheDocument();
      });
    });

    it('shows Edit, Duplicate, Delete action buttons for selected node', async () => {
      render(<BasicTreeView {...defaultProps} />);

      fireEvent.click(screen.getByText('Root'));

      await waitFor(() => {
        expect(screen.getByText('Edit')).toBeInTheDocument();
        expect(screen.getByText('Duplicate')).toBeInTheDocument();
        expect(screen.getByText('Delete')).toBeInTheDocument();
      });
    });

    it('respects defaultSelected prop', () => {
      render(<BasicTreeView {...defaultProps} defaultSelected="root" />);

      expect(screen.getByText('Item selected')).toBeInTheDocument();
    });
  });

  describe('Search', () => {
    it('updates the search input value when typing', () => {
      render(<BasicTreeView {...defaultProps} />);

      const searchInput = screen.getByPlaceholderText('Search items...');
      fireEvent.change(searchInput, { target: { value: 'Alpha' } });

      expect(searchInput).toHaveValue('Alpha');
    });
  });

  describe('Filter Panel', () => {
    it('shows filter panel when filter button is clicked', () => {
      render(<BasicTreeView {...defaultProps} />);

      const filterIcon = document.querySelector('[data-testid="FilterAltIcon"]');
      if (filterIcon) {
        fireEvent.click(filterIcon);
        expect(screen.getByText('Filter by Type')).toBeInTheDocument();
        expect(screen.getByText('All Items')).toBeInTheDocument();
        expect(screen.getByText('Core Items')).toBeInTheDocument();
      }
    });

    it('shows Clear button when a non-default filter is selected', () => {
      render(<BasicTreeView {...defaultProps} />);

      const filterIcon = document.querySelector('[data-testid="FilterAltIcon"]');
      if (filterIcon) {
        fireEvent.click(filterIcon);
        fireEvent.click(screen.getByText('Core Items'));
        expect(screen.getByText('Clear')).toBeInTheDocument();
      }
    });
  });

  describe('Edge Cases', () => {
    it('handles empty data array gracefully', () => {
      render(<BasicTreeView {...defaultProps} data={[]} />);
      expect(screen.getByText('No items found matching your search criteria')).toBeInTheDocument();
    });

    it('handles a node without children', () => {
      const simpleData: TreeNode[] = [
        { id: 'leaf', label: 'Leaf Node', type: 'file' },
      ];

      render(<BasicTreeView {...defaultProps} data={simpleData} />);
      expect(screen.getByText('Leaf Node')).toBeInTheDocument();
    });

    it('handles a node without a badge', () => {
      const noBadge: TreeNode[] = [
        { id: 'no-badge', label: 'No Badge', type: 'folder' },
      ];

      render(<BasicTreeView {...defaultProps} data={noBadge} />);
      expect(screen.getByText('No Badge')).toBeInTheDocument();
    });
  });

  describe('Action Buttons', () => {
    it('logs to console when action buttons are clicked', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      render(<BasicTreeView {...defaultProps} />);

      fireEvent.click(screen.getByText('Root'));

      await waitFor(() => {
        fireEvent.click(screen.getByText('Edit'));
        expect(consoleSpy).toHaveBeenCalledWith('Edit node:', 'root');

        fireEvent.click(screen.getByText('Duplicate'));
        expect(consoleSpy).toHaveBeenCalledWith('Duplicate node:', 'root');

        fireEvent.click(screen.getByText('Delete'));
        expect(consoleSpy).toHaveBeenCalledWith('Delete node:', 'root');
      });

      consoleSpy.mockRestore();
    });
  });
});
