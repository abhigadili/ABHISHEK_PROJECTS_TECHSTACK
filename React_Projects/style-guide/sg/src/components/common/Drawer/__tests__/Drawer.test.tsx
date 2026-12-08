import React from 'react';
import { render, screen, fireEvent, act } from '../../../../test/test-utils';
import { Drawer } from '../Drawer';

jest.useFakeTimers();

describe('Drawer', () => {
  afterEach(() => {
    jest.clearAllTimers();
  });

  describe('visibility controlled by open prop', () => {
    it('does not render anything when open is false', () => {
      const { container } = render(
        <Drawer open={false} onClose={jest.fn()}>
          <p>Drawer content</p>
        </Drawer>
      );

      expect(container.firstChild).toBeNull();
      expect(screen.queryByText('Drawer content')).not.toBeInTheDocument();
    });

    it('renders the dialog when open is true', () => {
      render(
        <Drawer open onClose={jest.fn()}>
          <p>Drawer content</p>
        </Drawer>
      );

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('becomes fully visible after animation delay', () => {
      const { container } = render(
        <Drawer open onClose={jest.fn()}>
          <p>Drawer content</p>
        </Drawer>
      );

      act(() => {
        jest.advanceTimersByTime(150);
      });

      const panel = container.querySelector('.absolute.top-0.right-0') as HTMLElement;
      expect(panel.className).toMatch(/translate-x-0/);
    });

    it('removes from DOM after closing animation completes', () => {
      const { rerender, container } = render(
        <Drawer open onClose={jest.fn()}>
          <p>Content</p>
        </Drawer>
      );

      act(() => {
        jest.advanceTimersByTime(150);
      });
      expect(screen.getByRole('dialog')).toBeInTheDocument();

      rerender(
        <Drawer open={false} onClose={jest.fn()}>
          <p>Content</p>
        </Drawer>
      );

      act(() => {
        jest.advanceTimersByTime(500);
      });

      expect(container.firstChild).toBeNull();
    });
  });

  describe('children rendering', () => {
    it('renders children content inside the drawer', () => {
      render(
        <Drawer open onClose={jest.fn()}>
          <p>Child paragraph</p>
          <button>Action</button>
        </Drawer>
      );

      expect(screen.getByText('Child paragraph')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument();
    });
  });

  describe('onClose callback', () => {
    it('fires onClose when close button is clicked', () => {
      const onClose = jest.fn();
      render(
        <Drawer open title="My Drawer" onClose={onClose}>
          <p>Content</p>
        </Drawer>
      );

      const closeButton = screen.getByRole('dialog').querySelector('button') as HTMLElement;
      fireEvent.click(closeButton);

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('fires onClose when backdrop is clicked', () => {
      const onClose = jest.fn();
      const { container } = render(
        <Drawer open onClose={onClose} showBackdrop closeOnBackdropClick>
          <p>Content</p>
        </Drawer>
      );

      const backdrop = container.querySelector('.absolute.inset-0') as HTMLElement;
      fireEvent.click(backdrop);

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('does not fire onClose on backdrop click when closeOnBackdropClick is false', () => {
      const onClose = jest.fn();
      const { container } = render(
        <Drawer open onClose={onClose} showBackdrop closeOnBackdropClick={false}>
          <p>Content</p>
        </Drawer>
      );

      const backdrop = container.querySelector('.absolute.inset-0') as HTMLElement;
      fireEvent.click(backdrop);

      expect(onClose).not.toHaveBeenCalled();
    });

    it('fires onClose when Escape key is pressed', () => {
      const onClose = jest.fn();
      render(
        <Drawer open onClose={onClose}>
          <p>Content</p>
        </Drawer>
      );

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('title and header', () => {
    it('renders title text in the header', () => {
      render(
        <Drawer open title="Settings Panel" onClose={jest.fn()}>
          <p>Content</p>
        </Drawer>
      );

      expect(screen.getByText('Settings Panel')).toBeInTheDocument();
    });

    it('sets aria-labelledby when title is provided', () => {
      render(
        <Drawer open title="Settings" onClose={jest.fn()}>
          <p>Content</p>
        </Drawer>
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-labelledby', 'drawer-title');
    });

    it('does not set aria-labelledby when no title is provided', () => {
      render(
        <Drawer open onClose={jest.fn()}>
          <p>Content</p>
        </Drawer>
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).not.toHaveAttribute('aria-labelledby');
    });

    it('hides close button when showCloseButton is false', () => {
      const { container } = render(
        <Drawer open title="Title" showCloseButton={false} onClose={jest.fn()}>
          <p>Content</p>
        </Drawer>
      );

      const header = screen.getByText('Title').parentElement as HTMLElement;
      const buttons = header.querySelectorAll('button');
      expect(buttons.length).toBe(0);
    });
  });

  describe('backdrop', () => {
    it('renders a backdrop overlay by default', () => {
      const { container } = render(
        <Drawer open onClose={jest.fn()}>
          <p>Content</p>
        </Drawer>
      );

      const backdrop = container.querySelector('.absolute.inset-0') as HTMLElement;
      expect(backdrop).toBeInTheDocument();
    });

    it('does not render backdrop when showBackdrop is false', () => {
      const { container } = render(
        <Drawer open showBackdrop={false} onClose={jest.fn()}>
          <p>Content</p>
        </Drawer>
      );

      const dialog = screen.getByRole('dialog');
      const backdropElements = dialog.querySelectorAll('.bg-black\\/50');
      expect(backdropElements.length).toBe(0);
    });
  });

  describe('className forwarding', () => {
    it('applies custom className to the drawer panel', () => {
      const { container } = render(
        <Drawer open className="custom-drawer" onClose={jest.fn()}>
          <p>Content</p>
        </Drawer>
      );

      const panel = container.querySelector('.absolute.top-0.right-0') as HTMLElement;
      expect(panel.className).toMatch(/custom-drawer/);
    });
  });

  describe('accessibility', () => {
    it('has role="dialog" and aria-modal="true"', () => {
      render(
        <Drawer open onClose={jest.fn()}>
          <p>Content</p>
        </Drawer>
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-modal', 'true');
    });
  });
});
