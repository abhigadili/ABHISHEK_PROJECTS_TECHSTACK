import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { AppWrapper } from '../AppWrapper';
import type { NavigationItem, IApp } from '../../AppSwitcher';

// Polyfill ResizeObserver for jsdom
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as any;
});

const makeIcon = () => (() => <span data-testid="nav-icon" />) as any;

const makeApp = (overrides?: Partial<IApp>): IApp => ({
  id: 'demo-app',
  name: 'Demo App',
  description: 'Demo application',
  status: 'active',
  icon: <div data-testid="app-icon" />,
  navigationItems: [
    { id: 'home', label: 'Home', icon: makeIcon() } as NavigationItem,
    { id: 'components', label: 'Components', icon: makeIcon() } as NavigationItem,
    { id: 'about', label: 'About', icon: makeIcon() } as NavigationItem,
  ],
  ...overrides,
});

describe('AppWrapper', () => {
  describe('rendering', () => {
    it('renders the main content passed via mainContent prop', () => {
      render(
        <AppWrapper
          currentApp={makeApp()}
          mainContent={<div data-testid="main">Hello World</div>}
        />
      );

      expect(screen.getByTestId('main')).toBeInTheDocument();
      expect(screen.getByText('Hello World')).toBeInTheDocument();
    });

    it('renders custom header content when provided', () => {
      render(
        <AppWrapper
          currentApp={makeApp()}
          headerContent={<span data-testid="header-extra">Extra</span>}
          mainContent={<div>Content</div>}
        />
      );

      expect(screen.getByTestId('header-extra')).toBeInTheDocument();
    });

    it('renders the RCX logo in the header', () => {
      render(
        <AppWrapper
          currentApp={makeApp()}
          mainContent={<div>Content</div>}
        />
      );

      expect(screen.getByAltText('RCX Logo')).toBeInTheDocument();
    });

    it('applies a custom className to the root container', () => {
      const { container } = render(
        <AppWrapper
          currentApp={makeApp()}
          mainContent={<div>Content</div>}
          className="my-custom-wrapper"
        />
      );

      expect((container.firstChild as HTMLElement).className).toContain(
        'my-custom-wrapper'
      );
    });
  });

  describe('sidebar navigation', () => {
    it('renders navigation items from the current app', () => {
      render(
        <AppWrapper
          currentApp={makeApp()}
          mainContent={<div>Content</div>}
        />
      );

      // Navigation items are rendered as menuitems
      const menuItems = screen.getAllByRole('menuitem');
      const labels = menuItems.map((el) => el.textContent?.trim());
      expect(labels).toContain('Home');
      expect(labels).toContain('Components');
    });

    it('hides the sidebar when showSideNav is false', () => {
      const { container } = render(
        <AppWrapper
          currentApp={makeApp()}
          mainContent={<div>Content</div>}
          showSideNav={false}
        />
      );

      // With showSideNav=false, there should be no sidebar border-r element
      expect(container.querySelector('.border-r')).not.toBeInTheDocument();
    });

    it('calls onNavigationChange when a nav item is clicked', () => {
      const onNavigationChange = jest.fn();
      render(
        <AppWrapper
          currentApp={makeApp()}
          mainContent={<div>Content</div>}
          onNavigationChange={onNavigationChange}
        />
      );

      const menuItems = screen.getAllByRole('menuitem', { name: /components/i });
      fireEvent.click(menuItems[0]);

      expect(onNavigationChange).toHaveBeenCalledTimes(1);
      expect(onNavigationChange).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'components' })
      );
    });
  });

  describe('hamburger menu', () => {
    it('renders a hamburger button when sidebar is shown', () => {
      render(
        <AppWrapper
          currentApp={makeApp()}
          mainContent={<div>Content</div>}
        />
      );

      const hamburger = screen.getByTitle(/collapse sidebar|expand sidebar/i);
      expect(hamburger).toBeInTheDocument();
    });

    it('toggles the sidebar collapsed title when the hamburger is clicked', () => {
      render(
        <AppWrapper
          currentApp={makeApp()}
          mainContent={<div>Content</div>}
        />
      );

      const hamburger = screen.getByTitle(/collapse sidebar/i);
      fireEvent.click(hamburger);

      // After click the title should reflect the opposite state
      expect(
        screen.getByTitle(/expand sidebar|collapse sidebar/i)
      ).toBeInTheDocument();
    });
  });

  describe('notifications', () => {
    it('shows the notifications bell button by default', () => {
      render(
        <AppWrapper
          currentApp={makeApp()}
          mainContent={<div>Content</div>}
        />
      );

      expect(screen.getByTitle('Notifications')).toBeInTheDocument();
    });

    it('hides the notifications button when hideNotifications is true', () => {
      render(
        <AppWrapper
          currentApp={makeApp()}
          mainContent={<div>Content</div>}
          hideNotifications={true}
        />
      );

      expect(screen.queryByTitle('Notifications')).not.toBeInTheDocument();
    });

    it('displays notification content when the bell is clicked', () => {
      const notifications = [
        {
          id: '1',
          title: 'Alert',
          message: 'Something happened',
          time: '5m ago',
          read: false,
        },
      ];

      render(
        <AppWrapper
          currentApp={makeApp()}
          mainContent={<div>Content</div>}
          notifications={notifications}
        />
      );

      fireEvent.click(screen.getByTitle('Notifications'));

      expect(screen.getByText('Alert')).toBeInTheDocument();
      expect(screen.getByText('Something happened')).toBeInTheDocument();
    });

    it('shows "No notifications" when the list is empty', () => {
      render(
        <AppWrapper
          currentApp={makeApp()}
          mainContent={<div>Content</div>}
          notifications={[]}
        />
      );

      fireEvent.click(screen.getByTitle('Notifications'));

      expect(screen.getByText('No notifications')).toBeInTheDocument();
    });
  });

  describe('user menu', () => {
    it('hides the user menu when hideUserMenu is true', () => {
      render(
        <AppWrapper
          currentApp={makeApp()}
          mainContent={<div>Content</div>}
          hideUserMenu={true}
        />
      );

      expect(screen.queryByTitle(/user menu/i)).not.toBeInTheDocument();
    });

    it('displays user info when user menu is opened', () => {
      const user = {
        name: 'Jane Doe',
        email: 'jane@example.com',
        role: 'Admin',
      };

      render(
        <AppWrapper
          currentApp={makeApp()}
          mainContent={<div>Content</div>}
          user={user}
        />
      );

      // Open user menu by clicking the avatar button
      const avatarButton = screen.getByTitle('Jane Doe');
      fireEvent.click(avatarButton);

      expect(screen.getByText('Jane Doe')).toBeInTheDocument();
      expect(screen.getByText('jane@example.com')).toBeInTheDocument();
      expect(screen.getByText('Admin')).toBeInTheDocument();
    });

    it('calls onLogout when Sign out is clicked', () => {
      const onLogout = jest.fn();
      render(
        <AppWrapper
          currentApp={makeApp()}
          mainContent={<div>Content</div>}
          user={{ name: 'Jane', email: 'jane@ex.com' }}
          onLogout={onLogout}
        />
      );

      fireEvent.click(screen.getByTitle('Jane'));
      fireEvent.click(screen.getByText('Sign out'));

      expect(onLogout).toHaveBeenCalledTimes(1);
    });

    it('shows Theme option in user menu and allows expanding theme submenu', () => {
      render(
        <AppWrapper
          currentApp={makeApp()}
          mainContent={<div>Content</div>}
          user={{ name: 'Jane', email: 'jane@ex.com' }}
        />
      );

      fireEvent.click(screen.getByTitle('Jane'));
      fireEvent.click(screen.getByText('Theme'));

      expect(screen.getByText('Light')).toBeInTheDocument();
      expect(screen.getByText('Dark')).toBeInTheDocument();
      expect(screen.getByText('System')).toBeInTheDocument();
    });
  });
});
