import React from 'react';
import { render, screen } from '../../../../test/test-utils';
import { Avatar } from '../Avatar';

describe('Avatar', () => {
  describe('rendering with text initials', () => {
    it('renders children as initials text', () => {
      render(<Avatar>AB</Avatar>);
      expect(screen.getByText('AB')).toBeInTheDocument();
    });

    it('renders single-character children', () => {
      render(<Avatar>J</Avatar>);
      expect(screen.getByText('J')).toBeInTheDocument();
    });
  });

  describe('rendering with image', () => {
    it('renders an img element when src is provided', () => {
      render(<Avatar src="/avatar.jpg" alt="User photo" />);
      const img = screen.getByRole('img', { name: 'User photo' });
      expect(img).toBeInTheDocument();
    });

    it('uses empty string for alt when alt is not provided', () => {
      const { container } = render(<Avatar src="/avatar.jpg" />);
      const img = container.querySelector('img') as HTMLImageElement;
      expect(img).toHaveAttribute('alt', '');
    });
  });

  describe('fallback behavior', () => {
    it('renders default fallback icon (SVG) when no src and no children', () => {
      const { container } = render(<Avatar />);
      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('renders custom fallback when provided and no src/children', () => {
      render(<Avatar fallback={<span data-testid="custom-fallback">?</span>} />);
      expect(screen.getByTestId('custom-fallback')).toBeInTheDocument();
    });

    it('prefers children over fallback', () => {
      render(
        <Avatar fallback={<span data-testid="fallback">?</span>}>
          <span data-testid="child">C</span>
        </Avatar>
      );
      expect(screen.getByTestId('child')).toBeInTheDocument();
      expect(screen.queryByTestId('fallback')).not.toBeInTheDocument();
    });
  });

  describe('className forwarding', () => {
    it('forwards className to the avatar element', () => {
      const { container } = render(<Avatar className="ring-2">A</Avatar>);
      const avatarRoot = container.querySelector('.MuiAvatar-root') as HTMLElement;
      expect(avatarRoot).toHaveClass('ring-2');
    });
  });

  describe('size prop', () => {
    it('renders with default medium size', () => {
      const { container } = render(<Avatar>M</Avatar>);
      const avatarRoot = container.querySelector('.MuiAvatar-root') as HTMLElement;
      expect(avatarRoot).toBeInTheDocument();
    });

    it('accepts sm size without error', () => {
      const { container } = render(<Avatar size="sm">S</Avatar>);
      const avatarRoot = container.querySelector('.MuiAvatar-root') as HTMLElement;
      expect(avatarRoot).toBeInTheDocument();
    });

    it('accepts lg size without error', () => {
      const { container } = render(<Avatar size="lg">L</Avatar>);
      const avatarRoot = container.querySelector('.MuiAvatar-root') as HTMLElement;
      expect(avatarRoot).toBeInTheDocument();
    });
  });

  describe('variant prop', () => {
    it('renders with circular variant by default', () => {
      const { container } = render(<Avatar>C</Avatar>);
      const avatarRoot = container.querySelector('.MuiAvatar-root') as HTMLElement;
      expect(avatarRoot).toBeInTheDocument();
    });

    it('accepts rounded variant', () => {
      const { container } = render(<Avatar variant="rounded">R</Avatar>);
      const avatarRoot = container.querySelector('.MuiAvatar-root') as HTMLElement;
      expect(avatarRoot).toBeInTheDocument();
    });

    it('accepts square variant', () => {
      const { container } = render(<Avatar variant="square">S</Avatar>);
      const avatarRoot = container.querySelector('.MuiAvatar-root') as HTMLElement;
      expect(avatarRoot).toBeInTheDocument();
    });
  });
});
