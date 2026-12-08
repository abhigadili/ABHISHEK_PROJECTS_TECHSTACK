import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Breadcrumbs } from '../Breadcrumbs';
import type { BreadcrumbItem } from '../Breadcrumbs';

const defaultItems: BreadcrumbItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Products', href: '/products' },
  { label: 'Current Page' },
];

describe('Breadcrumbs', () => {
  describe('rendering items', () => {
    it('renders all breadcrumb item labels', () => {
      render(<Breadcrumbs items={defaultItems} />);

      expect(screen.getByText('Home')).toBeInTheDocument();
      expect(screen.getByText('Products')).toBeInTheDocument();
      expect(screen.getByText('Current Page')).toBeInTheDocument();
    });

    it('has an accessible breadcrumb navigation landmark', () => {
      render(<Breadcrumbs items={defaultItems} />);

      expect(screen.getByLabelText('Breadcrumb')).toBeInTheDocument();
    });

    it('renders non-last items with href as links', () => {
      render(<Breadcrumbs items={defaultItems} />);

      const homeLink = screen.getByText('Home').closest('a');
      expect(homeLink).toHaveAttribute('href', '/');

      const productsLink = screen.getByText('Products').closest('a');
      expect(productsLink).toHaveAttribute('href', '/products');
    });

    it('renders the last item as text, not a link', () => {
      render(<Breadcrumbs items={defaultItems} />);

      const current = screen.getByText('Current Page');
      expect(current.closest('a')).toBeNull();
    });

    it('marks the last item with aria-current="page"', () => {
      render(<Breadcrumbs items={defaultItems} />);

      const current = screen.getByText('Current Page');
      expect(current.closest('[aria-current="page"]')).toBeTruthy();
    });
  });

  describe('links and click handlers', () => {
    it('renders a button when onClick is provided on a non-last item', () => {
      const handleClick = jest.fn();
      const items: BreadcrumbItem[] = [
        { label: 'Home', href: '/' },
        { label: 'Clickable', onClick: handleClick },
        { label: 'End' },
      ];

      render(<Breadcrumbs items={items} />);

      const button = screen.getByText('Clickable').closest('button');
      expect(button).toBeInTheDocument();
    });

    it('fires onClick when a breadcrumb button is clicked', () => {
      const handleClick = jest.fn();
      const items: BreadcrumbItem[] = [
        { label: 'Home', href: '/' },
        { label: 'Category', onClick: handleClick },
        { label: 'Detail' },
      ];

      render(<Breadcrumbs items={items} />);

      const button = screen.getByText('Category').closest('button') as HTMLButtonElement;
      fireEvent.click(button);

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('does not render the last item as a link even when it has an href', () => {
      const items: BreadcrumbItem[] = [
        { label: 'Home', href: '/' },
        { label: 'Last', href: '/last' },
      ];

      render(<Breadcrumbs items={items} />);

      // The last item should be rendered as text, not a link
      const lastItem = screen.getByText('Last');
      expect(lastItem.closest('a')).toBeNull();
    });
  });

  describe('separator', () => {
    it('renders the default separator between items', () => {
      const { container } = render(<Breadcrumbs items={defaultItems} />);

      const separators = container.querySelectorAll('.MuiBreadcrumbs-separator');
      // With 3 items there should be 2 separators
      expect(separators.length).toBe(2);
    });

    it('renders a custom separator when provided', () => {
      render(
        <Breadcrumbs
          items={defaultItems}
          separator={<span data-testid="custom-sep">/</span>}
        />
      );

      const customSeparators = screen.getAllByTestId('custom-sep');
      expect(customSeparators.length).toBe(2);
    });
  });

  describe('home icon', () => {
    it('shows a home icon on the first item when homeIcon is true', () => {
      render(<Breadcrumbs items={defaultItems} homeIcon={true} />);

      const homeLink = screen.getByText('Home').closest('a') as HTMLElement;
      const icon = homeLink.querySelector('.rcx-breadcrumbs-icon');
      expect(icon).toBeTruthy();
    });

    it('does not show a home icon when homeIcon is false', () => {
      render(<Breadcrumbs items={defaultItems} homeIcon={false} />);

      const homeLink = screen.getByText('Home').closest('a') as HTMLElement;
      const icon = homeLink.querySelector('.rcx-breadcrumbs-icon');
      expect(icon).toBeNull();
    });
  });

  describe('collapsed/ellipsis variant', () => {
    it('collapses items with ellipsis when count exceeds maxItems', () => {
      const manyItems: BreadcrumbItem[] = Array.from({ length: 10 }, (_, i) => ({
        label: `Level ${i + 1}`,
        href: `/${i + 1}`,
      }));
      // Add a last item without href
      manyItems.push({ label: 'Final' });

      render(<Breadcrumbs items={manyItems} maxItems={5} />);

      // First item should always be visible
      expect(screen.getByText('Level 1')).toBeInTheDocument();
      // Ellipsis should be present
      expect(screen.getByText('...')).toBeInTheDocument();
      // Last item should always be visible
      expect(screen.getByText('Final')).toBeInTheDocument();
    });

    it('does not show ellipsis when items count is within maxItems', () => {
      render(<Breadcrumbs items={defaultItems} maxItems={8} />);

      expect(screen.queryByText('...')).not.toBeInTheDocument();
    });
  });

  describe('className forwarding', () => {
    it('forwards className to the root breadcrumbs element', () => {
      const { container } = render(
        <Breadcrumbs items={defaultItems} className="my-breadcrumbs" />
      );

      const root = container.querySelector('.MuiBreadcrumbs-root') as HTMLElement;
      expect(root.className).toContain('my-breadcrumbs');
    });
  });
});
