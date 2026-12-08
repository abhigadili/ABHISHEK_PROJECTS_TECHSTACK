import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { AppSwitcher } from '../AppSwitcher';
import { type IApp, type AppSwitcherProps } from '../types';
import { Home, Settings, Users, BarChart3 } from 'lucide-react';

// Mock the AppSwitcherModal so we can test AppSwitcher in isolation
jest.mock('../AppSwitcherModal', () => ({
  AppSwitcherModal: ({
    isOpen,
    onClose,
    apps,
    currentApp,
    onAppChange,
  }: any) => {
    if (!isOpen) return null;

    return (
      <div data-testid="app-switcher-modal">
        <button data-testid="close-modal" onClick={onClose}>
          Close
        </button>
        {apps.map((app: IApp) => (
          <button
            key={app.id}
            data-testid={`select-${app.id}`}
            onClick={() => onAppChange(app)}
          >
            {app.name}
          </button>
        ))}
      </div>
    );
  },
}));

// Mock the Tooltip to simplify DOM queries
jest.mock('../../Tooltip/Tooltip', () => ({
  Tooltip: ({ children }: any) => <>{children}</>,
}));

const mockApps: IApp[] = [
  {
    id: 'app-1',
    name: 'Dashboard',
    description: 'Main dashboard',
    icon: <Home className="w-5 h-5" />,
    navigationItems: [],
    status: 'active',
  },
  {
    id: 'app-2',
    name: 'Settings',
    description: 'App settings',
    icon: <Settings className="w-5 h-5" />,
    navigationItems: [],
    status: 'active',
  },
  {
    id: 'app-3',
    name: 'Users',
    description: 'User management',
    icon: <Users className="w-5 h-5" />,
    navigationItems: [],
    status: 'disabled',
  },
];

const defaultProps: AppSwitcherProps = {
  apps: mockApps,
  currentApp: mockApps[0],
  onAppChange: jest.fn(),
};

describe('AppSwitcher', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('displays the current app name', () => {
      render(<AppSwitcher {...defaultProps} />);

      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    });

    it('renders a button to open the app switcher', () => {
      render(<AppSwitcher {...defaultProps} />);

      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('does not show the modal initially', () => {
      render(<AppSwitcher {...defaultProps} />);

      expect(
        screen.queryByTestId('app-switcher-modal')
      ).not.toBeInTheDocument();
    });

    it('renders the app icon via React.cloneElement', () => {
      render(<AppSwitcher {...defaultProps} />);

      const button = screen.getByRole('button');
      const svg = button.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('applies a custom className when provided', () => {
      render(
        <AppSwitcher {...defaultProps} className="custom-switcher" />
      );

      // The outer div should have the custom class
      const button = screen.getByRole('button');
      expect(button.closest('.custom-switcher')).toBeInTheDocument();
    });

    it('uses default border className when no className is given', () => {
      render(<AppSwitcher {...defaultProps} />);

      const button = screen.getByRole('button');
      const container = button.closest('.border');
      expect(container).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('has an aria-label describing the current app', () => {
      render(<AppSwitcher {...defaultProps} />);

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute(
        'aria-label',
        'Current app: Dashboard. Click to switch apps.'
      );
    });

    it('has aria-expanded=false when the modal is closed', () => {
      render(<AppSwitcher {...defaultProps} />);

      expect(screen.getByRole('button')).toHaveAttribute(
        'aria-expanded',
        'false'
      );
    });

    it('has aria-expanded=true when the modal is open', () => {
      render(<AppSwitcher {...defaultProps} />);

      const switcherButton = screen.getByRole('button', {
        name: /current app/i,
      });
      fireEvent.click(switcherButton);

      expect(switcherButton).toHaveAttribute('aria-expanded', 'true');
    });

    it('has aria-haspopup=dialog', () => {
      render(<AppSwitcher {...defaultProps} />);

      expect(screen.getByRole('button')).toHaveAttribute(
        'aria-haspopup',
        'dialog'
      );
    });
  });

  describe('opening and closing the modal', () => {
    it('opens the modal when the button is clicked', () => {
      render(<AppSwitcher {...defaultProps} />);

      fireEvent.click(screen.getByRole('button'));

      expect(screen.getByTestId('app-switcher-modal')).toBeInTheDocument();
    });

    it('closes the modal when the button is clicked a second time', () => {
      render(<AppSwitcher {...defaultProps} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);
      expect(screen.getByTestId('app-switcher-modal')).toBeInTheDocument();

      fireEvent.click(button);
      expect(
        screen.queryByTestId('app-switcher-modal')
      ).not.toBeInTheDocument();
    });

    it('closes the modal when the modal close callback fires', () => {
      render(<AppSwitcher {...defaultProps} />);

      fireEvent.click(screen.getByRole('button'));
      fireEvent.click(screen.getByTestId('close-modal'));

      expect(
        screen.queryByTestId('app-switcher-modal')
      ).not.toBeInTheDocument();
    });
  });

  describe('app selection', () => {
    it('calls onAppChange with the selected app', () => {
      const onAppChange = jest.fn();
      render(<AppSwitcher {...defaultProps} onAppChange={onAppChange} />);

      fireEvent.click(screen.getByRole('button'));
      fireEvent.click(screen.getByTestId('select-app-2'));

      expect(onAppChange).toHaveBeenCalledWith(mockApps[1]);
    });

    it('closes the modal after an app is selected', () => {
      render(<AppSwitcher {...defaultProps} />);

      fireEvent.click(screen.getByRole('button'));
      fireEvent.click(screen.getByTestId('select-app-2'));

      expect(
        screen.queryByTestId('app-switcher-modal')
      ).not.toBeInTheDocument();
    });
  });

  describe('edge cases', () => {
    it('handles an empty apps array without crashing', () => {
      render(<AppSwitcher {...defaultProps} apps={[]} />);

      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('passes extra HTML attributes through to the container', () => {
      render(
        <AppSwitcher {...defaultProps} data-testid="switcher-root" />
      );

      expect(screen.getByTestId('switcher-root')).toBeInTheDocument();
    });
  });
});
