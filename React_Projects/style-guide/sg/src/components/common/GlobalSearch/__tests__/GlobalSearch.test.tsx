import React from 'react';
import { render, screen, fireEvent, waitFor } from '../../../../test/test-utils';
import { GlobalSearch } from '../GlobalSearch';
import { type IApp, type NavigationItem } from '../../AppSwitcher/types';
import { Home, Settings, User } from 'lucide-react';

// Mock scrollIntoView since jsdom does not support it
beforeAll(() => {
  Element.prototype.scrollIntoView = jest.fn();
});

const mockNavigationItem1: NavigationItem = {
  id: 'home',
  label: 'Home',
  description: 'Dashboard overview',
  icon: Home,
  path: '/home',
  badge: 0,
};

const mockNavigationItem2: NavigationItem = {
  id: 'settings',
  label: 'Settings',
  description: 'Application settings',
  icon: Settings,
  path: '/settings',
  badge: 3,
  children: [
    {
      id: 'user-settings',
      label: 'User Settings',
      description: 'User preferences',
      icon: User,
      path: '/settings/user',
    },
  ],
};

const mockApp1: IApp = {
  id: 'app1',
  name: 'Dashboard App',
  description: 'Main dashboard application',
  icon: <Home className="w-6 h-6" />,
  status: 'active',
  navigationItems: [mockNavigationItem1, mockNavigationItem2],
  defaultPath: '/home',
};

const mockApp2: IApp = {
  id: 'app2',
  name: 'Analytics App',
  description: 'Analytics and reporting',
  icon: <Settings className="w-6 h-6" />,
  status: 'active',
  navigationItems: [
    {
      id: 'reports',
      label: 'Reports',
      description: 'Analytics reports',
      icon: User,
      path: '/reports',
    },
  ],
  defaultPath: '/reports',
};

const defaultProps = {
  apps: [mockApp1, mockApp2],
  currentApp: mockApp1,
  onAppChange: jest.fn(),
  onNavigationChange: jest.fn(),
};

describe('GlobalSearch', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('does not render anything when isOpen is false', () => {
      render(<GlobalSearch {...defaultProps} isOpen={false} />);

      expect(
        screen.queryByPlaceholderText(/search across all applications/i)
      ).not.toBeInTheDocument();
    });

    it('renders the search input when isOpen is true', () => {
      render(<GlobalSearch {...defaultProps} isOpen={true} />);

      expect(
        screen.getByPlaceholderText(/search across all applications/i)
      ).toBeInTheDocument();
    });

    it('displays an ESC key indicator so users know how to close', () => {
      render(<GlobalSearch {...defaultProps} isOpen={true} />);

      expect(screen.getByText('ESC')).toBeInTheDocument();
    });

    it('shows a prompt message when no search term has been entered', () => {
      render(<GlobalSearch {...defaultProps} isOpen={true} />);

      expect(screen.getByText(/start typing to search/i)).toBeInTheDocument();
    });
  });

  describe('controlled open/close via props', () => {
    it('opens when isOpen changes from false to true', () => {
      const { rerender } = render(
        <GlobalSearch {...defaultProps} isOpen={false} />
      );
      expect(
        screen.queryByPlaceholderText(/search across all applications/i)
      ).not.toBeInTheDocument();

      rerender(<GlobalSearch {...defaultProps} isOpen={true} />);
      expect(
        screen.getByPlaceholderText(/search across all applications/i)
      ).toBeInTheDocument();
    });

    it('calls onClose when the backdrop overlay is clicked', () => {
      const mockOnClose = jest.fn();
      render(
        <GlobalSearch {...defaultProps} isOpen={true} onClose={mockOnClose} />
      );

      const backdrop = screen
        .getByPlaceholderText(/search across all applications/i)
        .closest('.fixed');
      fireEvent.click(backdrop!);

      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('search input behavior', () => {
    it('reflects typed text in the input value', () => {
      render(<GlobalSearch {...defaultProps} isOpen={true} />);

      const input = screen.getByPlaceholderText(
        /search across all applications/i
      );
      fireEvent.change(input, { target: { value: 'home' } });

      expect(input).toHaveValue('home');
    });

    it('shows a clear button once text has been entered', () => {
      render(<GlobalSearch {...defaultProps} isOpen={true} />);

      const input = screen.getByPlaceholderText(
        /search across all applications/i
      );
      fireEvent.change(input, { target: { value: 'test' } });

      expect(screen.getByTitle('Clear search')).toBeInTheDocument();
    });

    it('clears the search term when the clear button is clicked', () => {
      render(<GlobalSearch {...defaultProps} isOpen={true} />);

      const input = screen.getByPlaceholderText(
        /search across all applications/i
      );
      fireEvent.change(input, { target: { value: 'test' } });
      fireEvent.click(screen.getByTitle('Clear search'));

      expect(input).toHaveValue('');
    });
  });

  describe('search results', () => {
    it('displays matching navigation items from the current app', async () => {
      render(<GlobalSearch {...defaultProps} isOpen={true} />);

      const input = screen.getByPlaceholderText(
        /search across all applications/i
      );
      fireEvent.change(input, { target: { value: 'home' } });

      await waitFor(() => {
        expect(screen.getByText('Home')).toBeInTheDocument();
        expect(screen.getByText('Dashboard overview')).toBeInTheDocument();
      });
    });

    it('displays no-results message when nothing matches', async () => {
      // Use apps with no navigation items so the search produces zero results
      const emptyNavApp: IApp = {
        id: 'empty',
        name: 'Empty',
        description: 'No nav items',
        icon: <Home className="w-6 h-6" />,
        status: 'active',
        navigationItems: [],
        defaultPath: '/',
      };

      render(
        <GlobalSearch
          {...defaultProps}
          apps={[emptyNavApp]}
          currentApp={emptyNavApp}
          isOpen={true}
        />
      );

      const input = screen.getByPlaceholderText(
        /search across all applications/i
      );
      fireEvent.change(input, { target: { value: 'zzzznotfound' } });

      await waitFor(() => {
        expect(screen.getByText(/no results found/i)).toBeInTheDocument();
      });
    });

    it('searches nested children of navigation items', async () => {
      render(<GlobalSearch {...defaultProps} isOpen={true} />);

      const input = screen.getByPlaceholderText(
        /search across all applications/i
      );
      fireEvent.change(input, { target: { value: 'user' } });

      await waitFor(() => {
        expect(screen.getByText('User Settings')).toBeInTheDocument();
      });
    });

    it('searches across multiple apps', async () => {
      render(<GlobalSearch {...defaultProps} isOpen={true} />);

      const input = screen.getByPlaceholderText(
        /search across all applications/i
      );
      fireEvent.change(input, { target: { value: 'reports' } });

      await waitFor(() => {
        expect(screen.getByText('Reports')).toBeInTheDocument();
        expect(screen.getByText('Analytics App')).toBeInTheDocument();
      });
    });

    it('limits results to at most 20 entries for performance', async () => {
      const manyApps: IApp[] = Array.from({ length: 10 }, (_, i) => ({
        ...mockApp1,
        id: `app-${i}`,
        name: `App ${i}`,
        navigationItems: Array.from({ length: 20 }, (_, j) => ({
          ...mockNavigationItem1,
          id: `item-${i}-${j}`,
          label: `Item ${i}-${j}`,
        })),
      }));

      render(
        <GlobalSearch
          {...defaultProps}
          apps={manyApps}
          isOpen={true}
        />
      );

      const input = screen.getByPlaceholderText(
        /search across all applications/i
      );
      fireEvent.change(input, { target: { value: 'item' } });

      await waitFor(() => {
        const results = screen.getAllByRole('option');
        expect(results.length).toBeLessThanOrEqual(20);
      });
    });
  });

  describe('selecting a result', () => {
    it('calls onNavigationChange with the selected navigation item', async () => {
      render(<GlobalSearch {...defaultProps} isOpen={true} />);

      const input = screen.getByPlaceholderText(
        /search across all applications/i
      );
      fireEvent.change(input, { target: { value: 'home' } });

      await waitFor(() => {
        fireEvent.click(screen.getByText('Home'));
      });

      expect(defaultProps.onNavigationChange).toHaveBeenCalledWith(
        mockNavigationItem1
      );
    });

    it('calls onAppChange when the result belongs to a different app', async () => {
      render(<GlobalSearch {...defaultProps} isOpen={true} />);

      const input = screen.getByPlaceholderText(
        /search across all applications/i
      );
      fireEvent.change(input, { target: { value: 'reports' } });

      await waitFor(() => {
        fireEvent.click(screen.getByText('Reports'));
      });

      expect(defaultProps.onAppChange).toHaveBeenCalledWith(mockApp2);
    });

    it('closes the modal after selection when onClose is provided', async () => {
      const mockOnClose = jest.fn();
      render(
        <GlobalSearch
          {...defaultProps}
          isOpen={true}
          onClose={mockOnClose}
        />
      );

      const input = screen.getByPlaceholderText(
        /search across all applications/i
      );
      fireEvent.change(input, { target: { value: 'home' } });

      await waitFor(() => {
        fireEvent.click(screen.getByText('Home'));
      });

      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  describe('keyboard navigation', () => {
    it('selects a result with Enter after arrow-key navigation', async () => {
      render(<GlobalSearch {...defaultProps} isOpen={true} />);

      const input = screen.getByPlaceholderText(
        /search across all applications/i
      );
      fireEvent.change(input, { target: { value: 'home' } });

      await waitFor(() => {
        expect(screen.getByText('Home')).toBeInTheDocument();
      });

      // Arrow down then back up should keep at index 0
      fireEvent.keyDown(input, { key: 'ArrowDown' });
      fireEvent.keyDown(input, { key: 'ArrowUp' });

      // Enter selects the first result
      fireEvent.keyDown(input, { key: 'Enter' });

      expect(defaultProps.onNavigationChange).toHaveBeenCalled();
    });

    it('selects a result with Space key', async () => {
      render(<GlobalSearch {...defaultProps} isOpen={true} />);

      const input = screen.getByPlaceholderText(
        /search across all applications/i
      );
      fireEvent.change(input, { target: { value: 'home' } });

      await waitFor(() => {
        expect(screen.getByText('Home')).toBeInTheDocument();
      });

      fireEvent.keyDown(input, { key: ' ' });

      expect(defaultProps.onNavigationChange).toHaveBeenCalled();
    });
  });

  describe('accessibility', () => {
    it('renders a listbox with an accessible label when results are present', async () => {
      render(<GlobalSearch {...defaultProps} isOpen={true} />);

      const input = screen.getByPlaceholderText(
        /search across all applications/i
      );
      fireEvent.change(input, { target: { value: 'home' } });

      await waitFor(() => {
        const listbox = screen.getByRole('listbox');
        expect(listbox).toHaveAttribute('aria-label', 'Search results');
      });
    });

    it('marks each result as an option with aria-selected and aria-label', async () => {
      render(<GlobalSearch {...defaultProps} isOpen={true} />);

      const input = screen.getByPlaceholderText(
        /search across all applications/i
      );
      fireEvent.change(input, { target: { value: 'home' } });

      await waitFor(() => {
        const options = screen.getAllByRole('option');
        expect(options.length).toBeGreaterThan(0);
        options.forEach((option) => {
          expect(option).toHaveAttribute('aria-selected');
          expect(option).toHaveAttribute('aria-label');
        });
      });
    });

    it('gives the currently selected option a tabindex of 0', async () => {
      render(<GlobalSearch {...defaultProps} isOpen={true} />);

      const input = screen.getByPlaceholderText(
        /search across all applications/i
      );
      fireEvent.change(input, { target: { value: 'home' } });

      await waitFor(() => {
        const options = screen.getAllByRole('option');
        const selectedOption = options.find(
          (o) => o.getAttribute('aria-selected') === 'true'
        );
        expect(selectedOption).toHaveAttribute('tabIndex', '0');
      });
    });
  });

  describe('edge cases', () => {
    it('renders without crashing when apps array is empty', () => {
      render(
        <GlobalSearch {...defaultProps} apps={[]} isOpen={true} />
      );

      expect(screen.getByText(/start typing to search/i)).toBeInTheDocument();
    });

    it('handles apps that have no navigationItems', async () => {
      const appWithoutNav: IApp = {
        ...mockApp1,
        navigationItems: [],
      };

      render(
        <GlobalSearch
          {...defaultProps}
          apps={[appWithoutNav]}
          isOpen={true}
        />
      );

      const input = screen.getByPlaceholderText(
        /search across all applications/i
      );
      fireEvent.change(input, { target: { value: 'anything' } });

      await waitFor(() => {
        expect(screen.getByText(/no results found/i)).toBeInTheDocument();
      });
    });

    it('works without onNavigationChange callback', () => {
      const propsWithoutNavCb = {
        ...defaultProps,
        onNavigationChange: undefined,
      };

      expect(() => {
        render(<GlobalSearch {...propsWithoutNavCb} isOpen={true} />);
      }).not.toThrow();
    });
  });
});
