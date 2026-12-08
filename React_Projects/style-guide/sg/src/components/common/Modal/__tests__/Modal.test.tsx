import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Modal } from '../Modal';

// Mock the Button component to a native button
jest.mock('../../Button/Button', () => ({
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

describe('Modal', () => {
  const baseProps = {
    open: true,
    onClose: jest.fn(),
    title: 'Edit Profile',
    children: <p>Modal body content</p>,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('open controls visibility', () => {
    it('renders title and body when open is true', () => {
      render(<Modal {...baseProps} />);
      expect(screen.getByText('Edit Profile')).toBeInTheDocument();
      expect(screen.getByText('Modal body content')).toBeInTheDocument();
    });

    it('does not render content when open is false', () => {
      render(<Modal {...baseProps} open={false} />);
      expect(screen.queryByText('Edit Profile')).not.toBeInTheDocument();
      expect(screen.queryByText('Modal body content')).not.toBeInTheDocument();
    });
  });

  describe('title renders in header', () => {
    it('displays the title as a heading element', () => {
      render(<Modal {...baseProps} />);
      const heading = screen.getByRole('heading', { name: 'Edit Profile' });
      expect(heading).toBeInTheDocument();
    });

    it('does not render a heading when title is not provided', () => {
      render(
        <Modal open onClose={jest.fn()}>
          <p>No title modal</p>
        </Modal>
      );
      expect(screen.queryByRole('heading')).not.toBeInTheDocument();
      expect(screen.getByText('No title modal')).toBeInTheDocument();
    });
  });

  describe('children render in body', () => {
    it('renders arbitrary JSX children', () => {
      render(
        <Modal {...baseProps}>
          <input placeholder="Enter name" />
          <span>Some label</span>
        </Modal>
      );
      expect(screen.getByPlaceholderText('Enter name')).toBeInTheDocument();
      expect(screen.getByText('Some label')).toBeInTheDocument();
    });
  });

  describe('showCloseButton', () => {
    it('renders a close button by default (showCloseButton defaults to true)', () => {
      render(<Modal {...baseProps} />);
      const closeButtons = screen.getAllByRole('button');
      expect(closeButtons.length).toBeGreaterThanOrEqual(1);
    });

    it('hides the close button when showCloseButton is false', () => {
      render(<Modal {...baseProps} showCloseButton={false} />);
      // With showCloseButton false and title present, no button should appear in header
      const closeIcon = screen.queryByTestId('close-icon');
      expect(closeIcon).not.toBeInTheDocument();
    });

    it('fires onClose when the close button is clicked', () => {
      const handleClose = jest.fn();
      render(<Modal {...baseProps} onClose={handleClose} />);
      const closeButton = screen.getByRole('button');
      fireEvent.click(closeButton);
      expect(handleClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('maxWidth and fullWidth sizing', () => {
    it('applies the default max-w-md class', () => {
      render(<Modal {...baseProps} />);
      const box = document.querySelector('[class*="max-w-md"]');
      expect(box).toBeInTheDocument();
    });

    it('applies a custom maxWidth class', () => {
      render(<Modal {...baseProps} maxWidth="xl" />);
      const box = document.querySelector('[class*="max-w-xl"]');
      expect(box).toBeInTheDocument();
    });

    it('applies w-full class when fullWidth is true', () => {
      render(<Modal {...baseProps} fullWidth />);
      const box = document.querySelector('[class*="w-full"]');
      expect(box).toBeInTheDocument();
    });

    it('merges a custom className', () => {
      render(<Modal {...baseProps} className="my-modal" />);
      const box = document.querySelector('.my-modal');
      expect(box).toBeInTheDocument();
    });
  });

  describe('backdrop behavior', () => {
    it('renders a backdrop by default', () => {
      render(<Modal {...baseProps} />);
      const backdrop = document.querySelector('.MuiBackdrop-root');
      expect(backdrop).toBeInTheDocument();
    });

    it('fires onClose on backdrop click when closeOnBackdropClick is true', () => {
      const handleClose = jest.fn();
      render(<Modal {...baseProps} onClose={handleClose} closeOnBackdropClick showBackdrop />);
      const backdrop = document.querySelector('.MuiBackdrop-root') as HTMLElement;
      fireEvent.click(backdrop);
      expect(handleClose).toHaveBeenCalled();
    });
  });
});
