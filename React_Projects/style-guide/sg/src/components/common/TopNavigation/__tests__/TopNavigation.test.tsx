import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { TopNavigation } from '../TopNavigation';
import { type NavigationItem } from '../../AppSwitcher/types';

const HomeIcon = () => <span data-testid="home-icon">H</span>;
const SettingsIcon = () => <span data-testid="settings-icon">S</span>;
const ProfileIcon = () => <span data-testid="profile-icon">P</span>;

const makeItems = (): NavigationItem[] => [
  {
    id: 'home',
    label: 'Home',
    icon: HomeIcon as any,
    path: '/home',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: SettingsIcon as any,
    path: '/settings',
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: ProfileIcon as any,
    path: '/profile',
    badge: 3,
  },
];

describe('TopNavigation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders a navigation landmark with role and aria-label', () => {
      render(
        <TopNavigation
          items={makeItems()}
          activeItem="home"
          onItemClick={jest.fn()}
        />
      );

      const nav = screen.getByRole('navigation');
      expect(nav).toHaveAttribute('aria-label', 'Top navigation');
    });

    it('renders a button for each navigation item', () => {
      render(
        <TopNavigation
          items={makeItems()}
          activeItem="home"
          onItemClick={jest.fn()}
        />
      );

      expect(
        screen.getByRole('button', { name: /navigate to home/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /navigate to settings/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /navigate to profile/i })
      ).toBeInTheDocument();
    });

    it('renders the label text for each item', () => {
      render(
        <TopNavigation
          items={makeItems()}
          activeItem="home"
          onItemClick={jest.fn()}
        />
      );

      expect(screen.getByText('Home')).toBeInTheDocument();
      expect(screen.getByText('Settings')).toBeInTheDocument();
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });

    it('renders icons for items that have them', () => {
      render(
        <TopNavigation
          items={makeItems()}
          activeItem="home"
          onItemClick={jest.fn()}
        />
      );

      expect(screen.getByTestId('home-icon')).toBeInTheDocument();
      expect(screen.getByTestId('settings-icon')).toBeInTheDocument();
      expect(screen.getByTestId('profile-icon')).toBeInTheDocument();
    });

    it('applies a custom className to the nav element', () => {
      render(
        <TopNavigation
          items={makeItems()}
          activeItem="home"
          onItemClick={jest.fn()}
          className="custom-nav"
        />
      );

      expect(screen.getByRole('navigation')).toHaveClass('custom-nav');
    });

    it('handles an empty items array without errors', () => {
      render(
        <TopNavigation items={[]} activeItem="" onItemClick={jest.fn()} />
      );

      const nav = screen.getByRole('navigation');
      expect(nav).toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
  });

  describe('active state', () => {
    it('marks the active item with aria-current="page"', () => {
      render(
        <TopNavigation
          items={makeItems()}
          activeItem="settings"
          onItemClick={jest.fn()}
        />
      );

      const settingsButton = screen.getByRole('button', {
        name: /navigate to settings/i,
      });
      expect(settingsButton).toHaveAttribute('aria-current', 'page');
    });

    it('does not set aria-current on non-active items', () => {
      render(
        <TopNavigation
          items={makeItems()}
          activeItem="settings"
          onItemClick={jest.fn()}
        />
      );

      const homeButton = screen.getByRole('button', {
        name: /navigate to home/i,
      });
      expect(homeButton).not.toHaveAttribute('aria-current');
    });

    it('updates active styling when activeItem prop changes', () => {
      const { rerender } = render(
        <TopNavigation
          items={makeItems()}
          activeItem="home"
          onItemClick={jest.fn()}
        />
      );

      expect(
        screen.getByRole('button', { name: /navigate to home/i })
      ).toHaveAttribute('aria-current', 'page');

      rerender(
        <TopNavigation
          items={makeItems()}
          activeItem="settings"
          onItemClick={jest.fn()}
        />
      );

      expect(
        screen.getByRole('button', { name: /navigate to home/i })
      ).not.toHaveAttribute('aria-current');
      expect(
        screen.getByRole('button', { name: /navigate to settings/i })
      ).toHaveAttribute('aria-current', 'page');
    });
  });

  describe('badge display', () => {
    it('renders a badge when the item has a badge value', () => {
      render(
        <TopNavigation
          items={makeItems()}
          activeItem="home"
          onItemClick={jest.fn()}
        />
      );

      expect(screen.getByText('3')).toBeInTheDocument();
    });

    it('does not render a badge for items without a badge value', () => {
      render(
        <TopNavigation
          items={makeItems()}
          activeItem="home"
          onItemClick={jest.fn()}
        />
      );

      const homeButton = screen.getByRole('button', {
        name: /navigate to home/i,
      });
      // The badge span has ml-2 class
      expect(homeButton.querySelector('.ml-2')).not.toBeInTheDocument();
    });
  });

  describe('click interactions', () => {
    it('calls onItemClick with the clicked navigation item', () => {
      const onItemClick = jest.fn();
      const items = makeItems();
      render(
        <TopNavigation
          items={items}
          activeItem="home"
          onItemClick={onItemClick}
        />
      );

      fireEvent.click(
        screen.getByRole('button', { name: /navigate to settings/i })
      );

      expect(onItemClick).toHaveBeenCalledTimes(1);
      expect(onItemClick).toHaveBeenCalledWith(items[1]);
    });

    it('handles clicks on different items in sequence', () => {
      const onItemClick = jest.fn();
      const items = makeItems();
      render(
        <TopNavigation
          items={items}
          activeItem="home"
          onItemClick={onItemClick}
        />
      );

      fireEvent.click(
        screen.getByRole('button', { name: /navigate to home/i })
      );
      fireEvent.click(
        screen.getByRole('button', { name: /navigate to profile/i })
      );

      expect(onItemClick).toHaveBeenCalledTimes(2);
      expect(onItemClick).toHaveBeenNthCalledWith(1, items[0]);
      expect(onItemClick).toHaveBeenNthCalledWith(2, items[2]);
    });
  });

  describe('accessibility', () => {
    it('provides an aria-label for each button describing its target', () => {
      const items = makeItems();
      render(
        <TopNavigation
          items={items}
          activeItem="home"
          onItemClick={jest.fn()}
        />
      );

      items.forEach((item) => {
        const button = screen.getByRole('button', {
          name: `Navigate to ${item.label}`,
        });
        expect(button).toBeInTheDocument();
      });
    });
  });

  describe('edge cases', () => {
    it('renders items that have no icon', () => {
      const itemsNoIcon: NavigationItem[] = [
        {
          id: 'plain',
          label: 'Plain Item',
          icon: null as any,
          path: '/plain',
        },
      ];

      render(
        <TopNavigation
          items={itemsNoIcon}
          activeItem="plain"
          onItemClick={jest.fn()}
        />
      );

      expect(screen.getByText('Plain Item')).toBeInTheDocument();
    });

    it('renders a single item correctly', () => {
      const singleItem = [makeItems()[0]];
      render(
        <TopNavigation
          items={singleItem}
          activeItem="home"
          onItemClick={jest.fn()}
        />
      );

      expect(screen.getAllByRole('button')).toHaveLength(1);
    });
  });
});
