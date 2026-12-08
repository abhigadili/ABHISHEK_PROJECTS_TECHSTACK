import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import AppNav from '../AppNav';
import type { NavigationItem } from '../../AppSwitcher';

// Polyfill ResizeObserver for jsdom
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as any;
});

const makeItems = (): NavigationItem[] => [
  {
    id: 'home',
    label: 'Home',
    icon: (() => <span aria-hidden="true">H</span>) as any,
    path: '/home',
  },
  {
    id: 'components',
    label: 'Components',
    icon: (() => <span aria-hidden="true">C</span>) as any,
    children: [
      {
        id: 'buttons',
        label: 'Buttons',
        icon: (() => <span aria-hidden="true">B</span>) as any,
        path: '/components/buttons',
      },
    ],
  },
  {
    id: 'about',
    label: 'About',
    icon: (() => <span aria-hidden="true">A</span>) as any,
    path: '/about',
    badge: 5,
  },
];

describe('AppNav', () => {
  describe('rendering', () => {
    it('renders all top-level navigation items in expanded mode', () => {
      render(
        <AppNav variant="expanded" items={makeItems()} onItemClick={jest.fn()} />
      );

      expect(screen.getByText('Home')).toBeInTheDocument();
      expect(screen.getByText('Components')).toBeInTheDocument();
      expect(screen.getByText('About')).toBeInTheDocument();
    });

    it('renders a navigation landmark with an accessible label', () => {
      render(
        <AppNav variant="expanded" items={makeItems()} onItemClick={jest.fn()} />
      );

      // The nav element has role="menu" overriding the implicit navigation role
      const nav = screen.getByRole('menu', {
        name: /sidebar navigation/i,
      });
      expect(nav).toBeInTheDocument();
    });

    it('renders items with role="menuitem"', () => {
      render(
        <AppNav variant="expanded" items={makeItems()} onItemClick={jest.fn()} />
      );

      const menuItems = screen.getAllByRole('menuitem');
      expect(menuItems.length).toBeGreaterThanOrEqual(3);
    });

    it('displays a badge when an item has one', () => {
      render(
        <AppNav variant="expanded" items={makeItems()} onItemClick={jest.fn()} />
      );

      expect(screen.getByText('5')).toBeInTheDocument();
    });
  });

  describe('item click behavior', () => {
    it('calls onItemClick with the clicked nav item', () => {
      const onItemClick = jest.fn();
      render(
        <AppNav variant="expanded" items={makeItems()} onItemClick={onItemClick} />
      );

      fireEvent.click(screen.getByRole('menuitem', { name: /home/i }));

      expect(onItemClick).toHaveBeenCalledTimes(1);
      expect(onItemClick).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'home' })
      );
    });

    it('responds to keyboard Enter on a menu item', () => {
      const onItemClick = jest.fn();
      render(
        <AppNav variant="expanded" items={makeItems()} onItemClick={onItemClick} />
      );

      const homeItem = screen.getByRole('menuitem', { name: /home/i });
      fireEvent.keyDown(homeItem, { key: 'Enter' });

      expect(onItemClick).toHaveBeenCalled();
    });

    it('responds to keyboard Space on a menu item', () => {
      const onItemClick = jest.fn();
      render(
        <AppNav variant="expanded" items={makeItems()} onItemClick={onItemClick} />
      );

      const homeItem = screen.getByRole('menuitem', { name: /home/i });
      fireEvent.keyDown(homeItem, { key: ' ' });

      expect(onItemClick).toHaveBeenCalled();
    });
  });

  describe('expandable children', () => {
    it('does not show child items by default', () => {
      render(
        <AppNav variant="expanded" items={makeItems()} onItemClick={jest.fn()} />
      );

      expect(screen.queryByText('Buttons')).not.toBeInTheDocument();
    });

    it('shows child items when the chevron expand button is clicked', () => {
      render(
        <AppNav variant="expanded" items={makeItems()} onItemClick={jest.fn()} />
      );

      const expandButton = screen.getByLabelText('Expand');
      fireEvent.click(expandButton);

      expect(screen.getByText('Buttons')).toBeInTheDocument();
    });

    it('collapses children when the chevron is clicked again', () => {
      render(
        <AppNav variant="expanded" items={makeItems()} onItemClick={jest.fn()} />
      );

      const expandButton = screen.getByLabelText('Expand');
      fireEvent.click(expandButton);
      expect(screen.getByText('Buttons')).toBeInTheDocument();

      const collapseButton = screen.getByLabelText('Collapse');
      fireEvent.click(collapseButton);
      expect(screen.queryByText('Buttons')).not.toBeInTheDocument();
    });

    it('sets aria-expanded on parent items that have children', () => {
      render(
        <AppNav variant="expanded" items={makeItems()} onItemClick={jest.fn()} />
      );

      const componentsItem = screen.getByRole('menuitem', {
        name: /components/i,
      });
      expect(componentsItem).toHaveAttribute('aria-expanded', 'false');

      fireEvent.click(screen.getByLabelText('Expand'));
      expect(componentsItem).toHaveAttribute('aria-expanded', 'true');
    });

    it('expands via keyboard Enter on the chevron', () => {
      render(
        <AppNav variant="expanded" items={makeItems()} onItemClick={jest.fn()} />
      );

      const expandButton = screen.getByLabelText('Expand');
      fireEvent.keyDown(expandButton, { key: 'Enter' });

      expect(screen.getByText('Buttons')).toBeInTheDocument();
    });

    it('expands via keyboard Space on the chevron', () => {
      render(
        <AppNav variant="expanded" items={makeItems()} onItemClick={jest.fn()} />
      );

      const expandButton = screen.getByLabelText('Expand');
      fireEvent.keyDown(expandButton, { key: ' ' });

      expect(screen.getByText('Buttons')).toBeInTheDocument();
    });
  });

  describe('auto-expand based on active path', () => {
    it('auto-expands the parent when a child path matches the current location', () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/components/buttons' },
        writable: true,
      });

      render(
        <AppNav variant="expanded" items={makeItems()} onItemClick={jest.fn()} />
      );

      // The child should be visible because the parent was auto-expanded
      expect(screen.getByText('Buttons')).toBeInTheDocument();

      // Parent should have aria-expanded true
      const parent = screen.getByRole('menuitem', { name: /components/i });
      expect(parent).toHaveAttribute('aria-expanded', 'true');
    });
  });

  describe('search filtering', () => {
    it('renders a search input when hideSearch is false', () => {
      render(
        <AppNav
          variant="expanded"
          items={makeItems()}
          onItemClick={jest.fn()}
          hideSearch={false}
        />
      );

      expect(
        screen.getByPlaceholderText(/search navigation/i)
      ).toBeInTheDocument();
    });

    it('does not render a search input by default (hideSearch defaults to true)', () => {
      render(
        <AppNav variant="expanded" items={makeItems()} onItemClick={jest.fn()} />
      );

      expect(
        screen.queryByPlaceholderText(/search navigation/i)
      ).not.toBeInTheDocument();
    });

    it('filters items when a search term is entered', () => {
      render(
        <AppNav
          variant="expanded"
          items={makeItems()}
          onItemClick={jest.fn()}
          hideSearch={false}
        />
      );

      const searchInput = screen.getByPlaceholderText(/search navigation/i);
      fireEvent.change(searchInput, { target: { value: 'Home' } });

      expect(screen.getByText('Home')).toBeInTheDocument();
      expect(screen.queryByText('About')).not.toBeInTheDocument();
    });

    it('shows no-results message when search has no matches', () => {
      render(
        <AppNav
          variant="expanded"
          items={makeItems()}
          onItemClick={jest.fn()}
          hideSearch={false}
        />
      );

      const searchInput = screen.getByPlaceholderText(/search navigation/i);
      fireEvent.change(searchInput, { target: { value: 'zzzzz' } });

      expect(screen.getByText(/no navigation items found/i)).toBeInTheDocument();
    });

    it('calls onSearchChange callback when search input changes', () => {
      const onSearchChange = jest.fn();
      render(
        <AppNav
          variant="expanded"
          items={makeItems()}
          onItemClick={jest.fn()}
          onSearchChange={onSearchChange}
          hideSearch={false}
        />
      );

      const searchInput = screen.getByPlaceholderText(/search navigation/i);
      fireEvent.change(searchInput, { target: { value: 'test' } });

      expect(onSearchChange).toHaveBeenCalledWith('test');
    });
  });
});
