import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Dialog } from '../Dialog';

// Mock the Button component to a native button so we can interact with it
jest.mock('../../Button', () => ({
  Button: ({ children, onClick, className, ...rest }: any) => (
    <button onClick={onClick} className={className} {...rest}>
      {children}
    </button>
  ),
}));

// Mock lucide-react X icon
jest.mock('lucide-react', () => ({
  X: (props: any) => <span data-testid="close-icon" {...props}>X</span>,
}));

describe('Dialog', () => {
  const baseProps = {
    open: true,
    onClose: jest.fn(),
    title: 'Confirm Action',
    children: <p>Are you sure you want to proceed?</p>,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('open controls visibility', () => {
    it('renders title and content when open is true', () => {
      render(<Dialog {...baseProps} />);
      expect(screen.getByText('Confirm Action')).toBeInTheDocument();
      expect(screen.getByText('Are you sure you want to proceed?')).toBeInTheDocument();
    });

    it('renders nothing when open is false', () => {
      render(<Dialog {...baseProps} open={false} />);
      expect(screen.queryByText('Confirm Action')).not.toBeInTheDocument();
      expect(screen.queryByText('Are you sure you want to proceed?')).not.toBeInTheDocument();
    });

    it('toggles visibility when open prop changes', () => {
      const { rerender } = render(<Dialog {...baseProps} />);
      expect(screen.getByText('Confirm Action')).toBeInTheDocument();

      rerender(<Dialog {...baseProps} open={false} />);
      expect(screen.queryByText('Confirm Action')).not.toBeInTheDocument();
    });
  });

  describe('title, content, and actions', () => {
    it('renders the title in a heading element', () => {
      render(<Dialog {...baseProps} />);
      const heading = screen.getByRole('heading', { name: 'Confirm Action' });
      expect(heading).toBeInTheDocument();
    });

    it('renders children as the dialog body', () => {
      render(
        <Dialog {...baseProps}>
          <span>Custom body content</span>
        </Dialog>
      );
      expect(screen.getByText('Custom body content')).toBeInTheDocument();
    });

    it('renders without a title when title is not provided', () => {
      render(
        <Dialog open onClose={jest.fn()}>
          <p>No title here</p>
        </Dialog>
      );
      expect(screen.queryByRole('heading')).not.toBeInTheDocument();
      expect(screen.getByText('No title here')).toBeInTheDocument();
    });

    it('has role="dialog" and aria-modal="true" for accessibility', () => {
      render(<Dialog {...baseProps} />);
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-modal', 'true');
    });

    it('sets aria-labelledby when a title is provided', () => {
      render(<Dialog {...baseProps} />);
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-labelledby', 'dialog-title');
    });
  });

  describe('onClose callback', () => {
    it('fires onClose when the close button is clicked', () => {
      const handleClose = jest.fn();
      render(<Dialog {...baseProps} onClose={handleClose} />);
      const closeButton = screen.getByRole('button');
      fireEvent.click(closeButton);
      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it('fires onClose when the backdrop overlay is clicked', () => {
      const handleClose = jest.fn();
      const { container } = render(<Dialog {...baseProps} onClose={handleClose} />);
      const backdrop = container.querySelector('.bg-black\\/50') as HTMLElement;
      fireEvent.click(backdrop);
      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it('does not fire onClose when clicking inside the dialog content', () => {
      const handleClose = jest.fn();
      render(<Dialog {...baseProps} onClose={handleClose} />);
      fireEvent.click(screen.getByText('Are you sure you want to proceed?'));
      expect(handleClose).not.toHaveBeenCalled();
    });

    it('fires onClose when the Escape key is pressed', () => {
      const handleClose = jest.fn();
      render(<Dialog {...baseProps} onClose={handleClose} />);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it('does not fire onClose on Escape when the dialog is closed', () => {
      const handleClose = jest.fn();
      render(<Dialog {...baseProps} open={false} onClose={handleClose} />);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(handleClose).not.toHaveBeenCalled();
    });

    it('cleans up the Escape key listener on unmount', () => {
      const handleClose = jest.fn();
      const { unmount } = render(<Dialog {...baseProps} onClose={handleClose} />);
      unmount();
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(handleClose).not.toHaveBeenCalled();
    });

    it('should close on backdrop click by default', () => {
      const onClose = jest.fn();
      render(<Dialog open onClose={onClose}>Content</Dialog>);
      const backdrop = screen.getByRole('presentation');
      fireEvent.click(backdrop);
      expect(onClose).toHaveBeenCalled();
    });

    it('should not close when closeOnBackdropClick is false', () => {
      const onClose = jest.fn();
      render(<Dialog open onClose={onClose} closeOnBackdropClick={false}>Content</Dialog>);
      const backdrop = screen.getByRole('presentation');
      fireEvent.click(backdrop);
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  describe('sizing', () => {
    const getDialogElement = () => screen.getByRole('dialog');

    it('applies default max-width class of md', () => {
      render(<Dialog {...baseProps} />);
      const dialog = getDialogElement();
      expect(dialog.className).toContain('max-w-md');
    });

    it('applies a custom maxWidth class', () => {
      render(<Dialog {...baseProps} maxWidth="xl" />);
      const dialog = getDialogElement();
      expect(dialog.className).toContain('max-w-xl');
    });

    it('applies w-full class when fullWidth is true', () => {
      render(<Dialog {...baseProps} fullWidth />);
      const dialog = getDialogElement();
      expect(dialog.className).toContain('w-full');
    });

    it('merges a custom className onto the dialog container', () => {
      render(<Dialog {...baseProps} className="my-dialog" />);
      const dialog = getDialogElement();
      expect(dialog.className).toContain('my-dialog');
    });
  });
});
