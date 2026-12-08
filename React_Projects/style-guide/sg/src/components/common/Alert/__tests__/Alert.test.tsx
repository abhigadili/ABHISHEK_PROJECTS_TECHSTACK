import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Alert } from '../Alert';

describe('Alert', () => {
  describe('rendering children', () => {
    it('renders text content passed as children', () => {
      render(<Alert>Something went wrong</Alert>);
      expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    });

    it('renders rich JSX content as children', () => {
      render(
        <Alert>
          <strong>Important:</strong> Please review your input.
        </Alert>
      );
      expect(screen.getByText(/Important/)).toBeInTheDocument();
      expect(screen.getByText(/Please review your input/)).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('has role="alert" for screen readers', () => {
      render(<Alert>Accessible alert</Alert>);
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  describe('type / severity', () => {
    it('defaults to info severity when no type is provided', () => {
      const { container } = render(<Alert>Default info</Alert>);
      const root = container.querySelector('.MuiAlert-root') as HTMLElement;
      expect(root).toHaveClass('MuiAlert-standardInfo');
    });

    it('renders success severity when type is "success"', () => {
      const { container } = render(<Alert type="success">Operation complete</Alert>);
      const root = container.querySelector('.MuiAlert-root') as HTMLElement;
      expect(root).toHaveClass('MuiAlert-standardSuccess');
    });

    it('renders warning severity when type is "warning"', () => {
      const { container } = render(<Alert type="warning">Disk almost full</Alert>);
      const root = container.querySelector('.MuiAlert-root') as HTMLElement;
      expect(root).toHaveClass('MuiAlert-standardWarning');
    });

    it('renders error severity when type is "error"', () => {
      const { container } = render(<Alert type="error">Failed to save</Alert>);
      const root = container.querySelector('.MuiAlert-root') as HTMLElement;
      expect(root).toHaveClass('MuiAlert-standardError');
    });

    it('renders a severity icon for each type', () => {
      const { container } = render(<Alert type="success">Done</Alert>);
      const iconContainer = container.querySelector('.MuiAlert-icon');
      expect(iconContainer).toBeInTheDocument();
    });
  });

  describe('onClose callback', () => {
    it('shows a close button when onClose is provided', () => {
      const handleClose = jest.fn();
      render(<Alert onClose={handleClose}>Dismissable</Alert>);
      const closeButton = screen.getByRole('button', { name: /close/i });
      expect(closeButton).toBeInTheDocument();
    });

    it('fires the onClose callback when the close button is clicked', () => {
      const handleClose = jest.fn();
      render(<Alert onClose={handleClose}>Dismissable</Alert>);
      const closeButton = screen.getByRole('button', { name: /close/i });
      fireEvent.click(closeButton);
      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it('does not render a close button when onClose is not provided', () => {
      render(<Alert>Not dismissable</Alert>);
      expect(screen.queryByRole('button', { name: /close/i })).not.toBeInTheDocument();
    });
  });

  describe('variant styling', () => {
    it('applies standard variant classes by default', () => {
      const { container } = render(<Alert>Standard alert</Alert>);
      const root = container.querySelector('.MuiAlert-root') as HTMLElement;
      expect(root).toHaveClass('MuiAlert-standardInfo');
    });

    it('applies filled variant classes when variant="filled"', () => {
      const { container } = render(<Alert variant="filled">Filled alert</Alert>);
      const root = container.querySelector('.MuiAlert-root') as HTMLElement;
      expect(root).toHaveClass('MuiAlert-filledInfo');
    });

    it('applies outlined variant classes when variant="outlined"', () => {
      const { container } = render(<Alert variant="outlined">Outlined alert</Alert>);
      const root = container.querySelector('.MuiAlert-root') as HTMLElement;
      expect(root).toHaveClass('MuiAlert-outlinedInfo');
    });
  });

  describe('custom className', () => {
    it('merges a custom className onto the alert root', () => {
      const { container } = render(<Alert className="my-custom-alert">Styled</Alert>);
      const root = container.querySelector('.MuiAlert-root') as HTMLElement;
      expect(root).toHaveClass('my-custom-alert');
    });
  });
});
