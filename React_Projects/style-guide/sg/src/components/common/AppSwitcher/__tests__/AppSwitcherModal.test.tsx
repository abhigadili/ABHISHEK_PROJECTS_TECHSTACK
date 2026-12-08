import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { AppSwitcherModal } from '../AppSwitcherModal';
import { type IApp } from '../types';

const mockApps: IApp[] = [
  {
    id: 'app1',
    name: 'Dashboard',
    description: 'Main dashboard application',
    icon: <div data-testid="app1-icon">D</div>,
    status: 'active',
    navigationItems: [],
    defaultPath: '/dashboard',
  },
  {
    id: 'app2',
    name: 'Analytics',
    description: 'Analytics and reporting tool',
    icon: <div data-testid="app2-icon">A</div>,
    status: 'active',
    navigationItems: [],
    defaultPath: '/analytics',
  },
  {
    id: 'app3',
    name: 'Admin Panel',
    description: 'System administration',
    icon: <div data-testid="app3-icon">AP</div>,
    status: 'disabled',
    navigationItems: [],
    defaultPath: '/admin',
  },
  {
    id: 'app4',
    name: 'Reports',
    description: 'Generate and view reports',
    icon: <div data-testid="app4-icon">R</div>,
    status: 'inactive',
    navigationItems: [],
    defaultPath: '/reports',
  },
];

const defaultProps = {
  isOpen: true,
  onClose: jest.fn(),
  apps: mockApps,
  currentApp: mockApps[0],
  onAppChange: jest.fn(),
};

describe('AppSwitcherModal', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('visibility', () => {
    it('does not render when isOpen is false', () => {
      render(<AppSwitcherModal {...defaultProps} isOpen={false} />);

      expect(
        screen.queryByText('Switch Application')
      ).not.toBeInTheDocument();
    });

    it('renders when isOpen is true', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      expect(screen.getByText('Switch Application')).toBeInTheDocument();
    });
  });

  describe('header', () => {
    it('displays a title and description', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      expect(
        screen.getByRole('heading', { level: 2 })
      ).toHaveTextContent('Switch Application');
      expect(
        screen.getByText(/contact your administrator/i)
      ).toBeInTheDocument();
    });

    it('calls onClose when the close button is clicked', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      // The close button is the Button with the X icon in the header
      // Find all buttons and identify the close one (icon size)
      const allButtons = screen.getAllByRole('button');
      // The close button is the first one in the header area
      const closeButton = allButtons[0];
      fireEvent.click(closeButton);

      expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
    });

    it('calls onClose when the backdrop is clicked', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      const backdrop = screen.getByTestId('backdrop');
      fireEvent.click(backdrop);

      expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('status filter chips', () => {
    it('renders All, Active, and Disabled filter chips with counts', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      expect(screen.getByText(/All \(4\)/)).toBeInTheDocument();
      expect(screen.getByText(/Active \(2\)/)).toBeInTheDocument();
      expect(screen.getByText(/Disabled \(1\)/)).toBeInTheDocument();
    });

    it('shows only active apps by default (Active filter is pre-selected)', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      // Active apps should be visible
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Analytics')).toBeInTheDocument();

      // Disabled apps should not be visible in active filter
      expect(screen.queryByText('Admin Panel')).not.toBeInTheDocument();
    });

    it('shows all apps when the All filter is clicked', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      fireEvent.click(screen.getByText(/All \(4\)/));

      expect(screen.getByText('Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Analytics')).toBeInTheDocument();
      expect(screen.getByText('Admin Panel')).toBeInTheDocument();
      expect(screen.getByText('Reports')).toBeInTheDocument();
    });

    it('shows only disabled apps when the Disabled filter is clicked', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      fireEvent.click(screen.getByText(/Disabled \(1\)/));

      expect(screen.getByText('Admin Panel')).toBeInTheDocument();
      expect(screen.queryByText('Dashboard')).not.toBeInTheDocument();
      expect(screen.queryByText('Analytics')).not.toBeInTheDocument();
    });
  });

  describe('search functionality', () => {
    it('renders a search input', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument();
    });

    it('filters apps by name when typing in the search box', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      const searchInput = screen.getByPlaceholderText('Search...');
      fireEvent.change(searchInput, { target: { value: 'Dashboard' } });

      expect(screen.getByText('Dashboard')).toBeInTheDocument();
      expect(screen.queryByText('Analytics')).not.toBeInTheDocument();
    });

    it('filters apps by description', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      const searchInput = screen.getByPlaceholderText('Search...');
      fireEvent.change(searchInput, { target: { value: 'reporting' } });

      expect(screen.getByText('Analytics')).toBeInTheDocument();
      expect(screen.queryByText('Dashboard')).not.toBeInTheDocument();
    });

    it('performs case-insensitive search', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      const searchInput = screen.getByPlaceholderText('Search...');
      fireEvent.change(searchInput, { target: { value: 'dashboard' } });

      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    });

    it('shows no-results message when nothing matches', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      const searchInput = screen.getByPlaceholderText('Search...');
      fireEvent.change(searchInput, { target: { value: 'xyznonexistent' } });

      expect(
        screen.getByText(/no applications found/i)
      ).toBeInTheDocument();
    });
  });

  describe('app cards display', () => {
    it('shows the current app with a "Current" or "Currently Active" indicator', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      expect(screen.getByText(/Currently Active/)).toBeInTheDocument();
    });

    it('shows a "Currently Active" button for the current app', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      expect(screen.getByText(/Currently Active/)).toBeInTheDocument();
    });

    it('shows "Switch to App" buttons for other active apps', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      const switchButtons = screen.getAllByText('Switch to App');
      // Only Analytics should have a Switch button (Dashboard is current)
      expect(switchButtons.length).toBe(1);
    });

    it('shows "Disabled" label and lock icon on disabled apps', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      // Switch to All filter to see disabled apps
      fireEvent.click(screen.getByText(/All \(4\)/));

      expect(screen.getByText('Disabled')).toBeInTheDocument();
    });

    it('shows "Request Access" button for disabled apps', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      fireEvent.click(screen.getByText(/All \(4\)/));

      expect(screen.getAllByText('Request Access').length).toBeGreaterThan(0);
    });

    it('displays each app description', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      expect(
        screen.getByText('Main dashboard application')
      ).toBeInTheDocument();
      expect(
        screen.getByText('Analytics and reporting tool')
      ).toBeInTheDocument();
    });
  });

  describe('app selection', () => {
    it('calls onAppChange and onClose when an active non-current app card is clicked', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      const analyticsCard = screen
        .getByText('Analytics')
        .closest('[data-testid="app-card"]');
      fireEvent.click(analyticsCard!);

      expect(defaultProps.onAppChange).toHaveBeenCalledWith(mockApps[1]);
      expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
    });

    it('does not call onAppChange when a disabled app card is clicked', () => {
      render(<AppSwitcherModal {...defaultProps} />);

      fireEvent.click(screen.getByText(/All \(4\)/));

      const adminCard = screen
        .getByText('Admin Panel')
        .closest('[data-testid="app-card"]');
      fireEvent.click(adminCard!);

      expect(defaultProps.onAppChange).not.toHaveBeenCalled();
    });

    it('calls onActivationRequest when Request Access is clicked on a disabled app', () => {
      const onActivationRequest = jest.fn();
      render(
        <AppSwitcherModal
          {...defaultProps}
          onActivationRequest={onActivationRequest}
        />
      );

      fireEvent.click(screen.getByText(/All \(4\)/));

      // Find the Admin Panel app card and its Request Access button
      const adminCard = screen
        .getByText('Admin Panel')
        .closest('[data-testid="app-card"]');
      const requestButton = adminCard!.querySelector('button');
      fireEvent.click(requestButton!);

      expect(onActivationRequest).toHaveBeenCalledWith(mockApps[2]);
    });
  });

  describe('edge cases', () => {
    it('handles an empty apps array by showing a no-results message', () => {
      render(<AppSwitcherModal {...defaultProps} apps={[]} />);

      expect(
        screen.getByText(/no applications found/i)
      ).toBeInTheDocument();
    });

    it('renders without crashing when all apps are disabled', () => {
      const disabledApps = mockApps.map((app) => ({
        ...app,
        status: 'disabled' as const,
      }));

      render(<AppSwitcherModal {...defaultProps} apps={disabledApps} />);

      expect(screen.getByText('Active (0)')).toBeInTheDocument();
    });
  });
});
