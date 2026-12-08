import React from 'react';
import { render, screen } from '../../../../test/test-utils';
import { Link } from '../Link';

describe('Link', () => {
  describe('rendering', () => {
    it('renders link text as children', () => {
      render(<Link href="#">Click me</Link>);

      expect(screen.getByText('Click me')).toBeInTheDocument();
    });

    it('renders as an anchor element', () => {
      render(<Link href="#">Go</Link>);

      const link = screen.getByText('Go');
      expect(link.tagName).toBe('A');
    });

    it('renders children that contain nested elements', () => {
      render(
        <Link href="#">
          <span data-testid="inner">Inner content</span>
        </Link>
      );

      expect(screen.getByTestId('inner')).toBeInTheDocument();
    });
  });

  describe('href prop', () => {
    it('sets the href attribute on the anchor', () => {
      render(<Link href="https://example.com">Visit</Link>);

      const link = screen.getByText('Visit') as HTMLAnchorElement;
      expect(link.href).toMatch(/https:\/\/example\.com/);
    });

    it('supports relative URLs', () => {
      render(<Link href="/about">About</Link>);

      const link = screen.getByText('About') as HTMLAnchorElement;
      expect(link).toHaveAttribute('href', '/about');
    });
  });

  describe('className forwarding', () => {
    it('includes default RDS styling classes', () => {
      render(<Link href="#">Styled</Link>);

      const link = screen.getByText('Styled');
      expect(link.className).toMatch(/text-rds-primary/);
    });

    it('merges custom className with default classes', () => {
      render(
        <Link href="#" className="my-extra-class">
          Styled
        </Link>
      );

      const link = screen.getByText('Styled');
      expect(link.className).toMatch(/text-rds-primary/);
      expect(link.className).toMatch(/my-extra-class/);
    });
  });

  describe('prop forwarding', () => {
    it('forwards target attribute', () => {
      render(
        <Link href="https://example.com" target="_blank">
          External
        </Link>
      );

      const link = screen.getByText('External') as HTMLAnchorElement;
      expect(link.target).toBe('_blank');
    });

    it('forwards rel attribute', () => {
      render(
        <Link href="https://example.com" rel="noreferrer">
          Safe link
        </Link>
      );

      const link = screen.getByText('Safe link') as HTMLAnchorElement;
      expect(link.rel).toBe('noreferrer');
    });

    it('forwards multiple MUI Link props together', () => {
      render(
        <Link href="https://example.com" target="_blank" rel="noopener noreferrer">
          Full link
        </Link>
      );

      const link = screen.getByText('Full link') as HTMLAnchorElement;
      expect(link.href).toMatch(/https:\/\/example\.com/);
      expect(link.target).toBe('_blank');
      expect(link.rel).toBe('noopener noreferrer');
    });
  });
});
