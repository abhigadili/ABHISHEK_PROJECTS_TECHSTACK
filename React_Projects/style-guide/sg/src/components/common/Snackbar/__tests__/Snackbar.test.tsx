import React from 'react';
import { render, screen, act } from '../../../../test/test-utils';
import { Snackbar } from '../Snackbar';

describe('Snackbar', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('open controls visibility', () => {
    it('renders the message when open is true', () => {
      render(<Snackbar open message="File saved successfully" />);
      expect(screen.getByText('File saved successfully')).toBeInTheDocument();
    });

    it('does not render the message when open is false', () => {
      render(<Snackbar open={false} message="Hidden message" />);
      expect(screen.queryByText('Hidden message')).not.toBeInTheDocument();
    });
  });

  describe('message rendering', () => {
    it('displays the message text in the snackbar content', () => {
      render(<Snackbar open message="Changes have been saved" />);
      expect(screen.getByText('Changes have been saved')).toBeInTheDocument();
    });
  });

  describe('autoHideDuration', () => {
    it('fires onClose after the autoHideDuration elapses', () => {
      const handleClose = jest.fn();
      render(
        <Snackbar
          open
          message="Auto-closing"
          autoHideDuration={3000}
          onClose={handleClose}
        />
      );

      expect(handleClose).not.toHaveBeenCalled();

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      expect(handleClose).toHaveBeenCalled();
    });

    it('does not auto-close when autoHideDuration is not provided', () => {
      const handleClose = jest.fn();
      render(
        <Snackbar open message="Persistent" onClose={handleClose} />
      );

      act(() => {
        jest.advanceTimersByTime(10000);
      });

      expect(handleClose).not.toHaveBeenCalled();
    });
  });

  describe('onClose callback', () => {
    it('calls onClose when triggered', () => {
      const handleClose = jest.fn();
      render(
        <Snackbar
          open
          message="Closing soon"
          autoHideDuration={1000}
          onClose={handleClose}
        />
      );

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(handleClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('styling', () => {
    it('applies RDS design token classes to the content root', () => {
      const { container } = render(<Snackbar open message="Styled snackbar" />);
      const content = container.querySelector('.MuiSnackbarContent-root') as HTMLElement;
      expect(content).toHaveClass('bg-rds-surface-container');
      expect(content).toHaveClass('text-rds-on-surface');
      expect(content).toHaveClass('rounded-lg');
      expect(content).toHaveClass('shadow-lg');
    });

    it('merges a custom className onto the content root', () => {
      const { container } = render(
        <Snackbar open message="Custom" className="extra-class" />
      );
      const content = container.querySelector('.MuiSnackbarContent-root') as HTMLElement;
      expect(content).toHaveClass('extra-class');
      expect(content).toHaveClass('bg-rds-surface-container');
    });
  });
});
