import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Accordion } from '../Accordion';

describe('Accordion', () => {
  describe('rendering', () => {
    it('renders the title text', () => {
      render(
        <Accordion title="Section Title">
          <p>Body content</p>
        </Accordion>
      );

      expect(screen.getByText('Section Title')).toBeInTheDocument();
    });

    it('renders a ReactNode as the title', () => {
      render(
        <Accordion title={<span data-testid="custom-title">Custom Title</span>}>
          <p>Body content</p>
        </Accordion>
      );

      expect(screen.getByTestId('custom-title')).toBeInTheDocument();
      expect(screen.getByText('Custom Title')).toBeInTheDocument();
    });

    it('renders children inside the content area', () => {
      render(
        <Accordion title="Title" defaultExpanded>
          <p>Accordion body content</p>
        </Accordion>
      );

      expect(screen.getByText('Accordion body content')).toBeInTheDocument();
    });
  });

  describe('expand and collapse behavior', () => {
    it('is collapsed by default and hides content with aria-hidden', () => {
      render(
        <Accordion title="Title">
          <div data-testid="content">Hidden content</div>
        </Accordion>
      );

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-expanded', 'false');

      const content = screen.getByTestId('content');
      const contentWrapper = content.parentElement?.parentElement as HTMLElement;
      expect(contentWrapper).toHaveAttribute('aria-hidden', 'true');
    });

    it('starts expanded when defaultExpanded is true', () => {
      render(
        <Accordion title="Title" defaultExpanded>
          <div data-testid="content">Visible content</div>
        </Accordion>
      );

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-expanded', 'true');

      const content = screen.getByTestId('content');
      const contentWrapper = content.parentElement?.parentElement as HTMLElement;
      expect(contentWrapper).toHaveAttribute('aria-hidden', 'false');
    });

    it('expands on click and content becomes visible', () => {
      render(
        <Accordion title="Title">
          <div data-testid="content">Content</div>
        </Accordion>
      );

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-expanded', 'false');

      fireEvent.click(button);

      expect(button).toHaveAttribute('aria-expanded', 'true');
      const content = screen.getByTestId('content');
      const contentWrapper = content.parentElement?.parentElement as HTMLElement;
      expect(contentWrapper).toHaveAttribute('aria-hidden', 'false');
    });

    it('collapses when clicked again after expanding', () => {
      render(
        <Accordion title="Title">
          <div data-testid="content">Content</div>
        </Accordion>
      );

      const button = screen.getByRole('button');

      fireEvent.click(button);
      expect(button).toHaveAttribute('aria-expanded', 'true');

      fireEvent.click(button);
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });
  });

  describe('disabled state', () => {
    it('disables the toggle button when disabled is true', () => {
      render(
        <Accordion title="Disabled Section" disabled>
          <p>Content</p>
        </Accordion>
      );

      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
    });

    it('does not expand when clicked while disabled', () => {
      render(
        <Accordion title="Disabled Section" disabled>
          <p>Content</p>
        </Accordion>
      );

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-expanded', 'false');

      fireEvent.click(button);

      expect(button).toHaveAttribute('aria-expanded', 'false');
    });

    it('applies visual disabled styling', () => {
      render(
        <Accordion title="Disabled Section" disabled>
          <p>Content</p>
        </Accordion>
      );

      const button = screen.getByRole('button');
      expect(button.className).toMatch(/cursor-not-allowed/);
      expect(button.className).toMatch(/opacity-50/);
    });
  });

  describe('className forwarding', () => {
    it('applies custom className to the root container', () => {
      render(
        <Accordion title="Title" className="my-custom-class">
          <p>Content</p>
        </Accordion>
      );

      const root = screen.getByRole('button').parentElement as HTMLElement;
      expect(root.className).toMatch(/my-custom-class/);
    });
  });

  describe('variants', () => {
    it('renders default variant with outline border', () => {
      render(
        <Accordion title="Default" variant="default">
          <p>Content</p>
        </Accordion>
      );

      const root = screen.getByRole('button').parentElement as HTMLElement;
      expect(root.className).toMatch(/border-\[--md-sys-color-outline\]/);
    });

    it('renders details variant with outline border', () => {
      render(
        <Accordion title="Details" variant="details">
          <p>Content</p>
        </Accordion>
      );

      const root = screen.getByRole('button').parentElement as HTMLElement;
      expect(root.className).toMatch(/border-\[--md-sys-color-outline\]/);
    });

    it('renders code variant with "Show Code" label when collapsed', () => {
      render(
        <Accordion title="Code Example" variant="code">
          <pre>const x = 1;</pre>
        </Accordion>
      );

      expect(screen.getByText('Show Code')).toBeInTheDocument();
      expect(screen.queryByText('Code Example')).not.toBeInTheDocument();
    });

    it('renders code variant with "Hide Code" label when expanded', () => {
      render(
        <Accordion title="Code Example" variant="code">
          <pre>const x = 1;</pre>
        </Accordion>
      );

      const button = screen.getByRole('button');
      fireEvent.click(button);

      expect(screen.getByText('Hide Code')).toBeInTheDocument();
      expect(screen.queryByText('Show Code')).not.toBeInTheDocument();
    });

    it('applies bottom border to button when code variant is expanded', () => {
      render(
        <Accordion title="Code Example" variant="code">
          <pre>const x = 1;</pre>
        </Accordion>
      );

      const button = screen.getByRole('button');
      fireEvent.click(button);

      expect(button.className).toMatch(/border-b/);
    });
  });

  describe('accessibility', () => {
    it('has aria-label "Expand content" when collapsed', () => {
      render(
        <Accordion title="Accessible">
          <p>Content</p>
        </Accordion>
      );

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-label', 'Expand content');
    });

    it('has aria-label "Collapse content" when expanded', () => {
      render(
        <Accordion title="Accessible">
          <p>Content</p>
        </Accordion>
      );

      const button = screen.getByRole('button');
      fireEvent.click(button);

      expect(button).toHaveAttribute('aria-label', 'Collapse content');
    });

    it('marks the chevron icon as aria-hidden', () => {
      const { container } = render(
        <Accordion title="Title">
          <p>Content</p>
        </Accordion>
      );

      const chevron = container.querySelector('[aria-hidden="true"]');
      expect(chevron).toBeInTheDocument();
    });
  });
});
