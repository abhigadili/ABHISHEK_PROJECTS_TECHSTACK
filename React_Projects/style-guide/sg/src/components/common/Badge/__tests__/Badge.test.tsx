import React from 'react';
import { render, screen } from '../../../../test/test-utils';
import { Badge } from '../Badge';

describe('Badge', () => {
  describe('rendering children', () => {
    it('renders its children', () => {
      render(
        <Badge content={3}>
          <span>Notifications</span>
        </Badge>
      );
      expect(screen.getByText('Notifications')).toBeInTheDocument();
    });

    it('renders without children', () => {
      const { container } = render(<Badge content={1} />);
      expect(container.querySelector('.MuiBadge-root')).toBeInTheDocument();
    });
  });

  describe('badge content', () => {
    it('displays numeric badge content via content prop', () => {
      render(
        <Badge content={5}>
          <button>Mail</button>
        </Badge>
      );
      expect(screen.getByText('5')).toBeInTheDocument();
    });

    it('displays badge content via badgeContent prop', () => {
      render(
        <Badge badgeContent={7}>
          <button>Mail</button>
        </Badge>
      );
      expect(screen.getByText('7')).toBeInTheDocument();
    });

    it('prefers content prop over badgeContent when both are provided', () => {
      render(
        <Badge content={10} badgeContent={20}>
          <button>Mail</button>
        </Badge>
      );
      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.queryByText('20')).not.toBeInTheDocument();
    });
  });

  describe('max prop', () => {
    it('caps the displayed value at the max (defaults to 99)', () => {
      const { container } = render(
        <Badge content={150}>
          <span>Items</span>
        </Badge>
      );
      const badge = container.querySelector('.MuiBadge-badge') as HTMLElement;
      expect(badge.textContent).toBe('99+');
    });

    it('respects a custom max value', () => {
      const { container } = render(
        <Badge content={50} max={10}>
          <span>Items</span>
        </Badge>
      );
      const badge = container.querySelector('.MuiBadge-badge') as HTMLElement;
      expect(badge.textContent).toBe('10+');
    });

    it('shows exact value when below max', () => {
      render(
        <Badge content={5} max={99}>
          <span>Items</span>
        </Badge>
      );
      expect(screen.getByText('5')).toBeInTheDocument();
    });
  });

  describe('invisible prop', () => {
    it('hides the badge when invisible is true', () => {
      const { container } = render(
        <Badge content={3} invisible>
          <span>Hidden badge</span>
        </Badge>
      );
      const badge = container.querySelector('.MuiBadge-badge') as HTMLElement;
      expect(badge).toHaveClass('MuiBadge-invisible');
    });

    it('shows the badge when invisible is false or not set', () => {
      const { container } = render(
        <Badge content={3}>
          <span>Visible badge</span>
        </Badge>
      );
      const badge = container.querySelector('.MuiBadge-badge') as HTMLElement;
      expect(badge).not.toHaveClass('MuiBadge-invisible');
    });
  });

  describe('variant prop', () => {
    it('renders as dot variant without text content', () => {
      const { container } = render(
        <Badge variant="dot">
          <span>Dot badge</span>
        </Badge>
      );
      const dot = container.querySelector('.MuiBadge-dot');
      expect(dot).toBeInTheDocument();
    });

    it('renders standard variant by default', () => {
      const { container } = render(
        <Badge content={4}>
          <span>Standard</span>
        </Badge>
      );
      const badge = container.querySelector('.MuiBadge-badge') as HTMLElement;
      expect(badge).toHaveClass('MuiBadge-standard');
    });
  });

  describe('showZero prop', () => {
    it('hides badge when content is 0 and showZero is false (default)', () => {
      const { container } = render(
        <Badge content={0}>
          <span>Zero hidden</span>
        </Badge>
      );
      const badge = container.querySelector('.MuiBadge-badge') as HTMLElement;
      expect(badge).toHaveClass('MuiBadge-invisible');
    });

    it('shows badge when content is 0 and showZero is true', () => {
      const { container } = render(
        <Badge content={0} showZero>
          <span>Zero shown</span>
        </Badge>
      );
      const badge = container.querySelector('.MuiBadge-badge') as HTMLElement;
      expect(badge).not.toHaveClass('MuiBadge-invisible');
      expect(badge.textContent).toBe('0');
    });
  });

  describe('className forwarding', () => {
    it('forwards className to the badge root', () => {
      const { container } = render(
        <Badge content={1} className="custom-badge">
          <span>Child</span>
        </Badge>
      );
      const root = container.querySelector('.MuiBadge-root') as HTMLElement;
      expect(root).toHaveClass('custom-badge');
    });
  });
});
