import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Chip } from '../Chip';

describe('Chip', () => {
  describe('rendering', () => {
    it('renders label text', () => {
      render(<Chip label="Status" />);
      expect(screen.getByText('Status')).toBeInTheDocument();
    });

    it('renders an icon when provided', () => {
      render(<Chip label="With icon" icon={<span data-testid="chip-icon">*</span>} />);
      expect(screen.getByTestId('chip-icon')).toBeInTheDocument();
      expect(screen.getByText('With icon')).toBeInTheDocument();
    });
  });

  describe('onClick behavior', () => {
    it('fires onClick callback when clicked', () => {
      const handleClick = jest.fn();
      render(<Chip label="Clickable" onClick={handleClick} />);
      fireEvent.click(screen.getByRole('button'));
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('has role="button" and tabIndex when onClick is provided', () => {
      render(<Chip label="Interactive" onClick={() => {}} />);
      const chip = screen.getByRole('button');
      expect(chip).toHaveAttribute('tabindex', '0');
    });

    it('does not have role or tabIndex when onClick is not provided', () => {
      render(<Chip label="Static" />);
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('responds to Enter key when interactive', () => {
      const handleClick = jest.fn();
      render(<Chip label="Keyboard" onClick={handleClick} />);
      const chip = screen.getByRole('button');
      fireEvent.keyDown(chip, { key: 'Enter' });
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('responds to Space key when interactive', () => {
      const handleClick = jest.fn();
      render(<Chip label="Space" onClick={handleClick} />);
      const chip = screen.getByRole('button');
      fireEvent.keyDown(chip, { key: ' ' });
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('onDelete behavior', () => {
    it('shows a delete button with accessible label when onDelete is provided', () => {
      const handleDelete = jest.fn();
      render(<Chip label="Removable" onDelete={handleDelete} />);
      const deleteBtn = screen.getByRole('button', { name: /remove removable/i });
      expect(deleteBtn).toBeInTheDocument();
    });

    it('fires onDelete callback when delete button is clicked', () => {
      const handleDelete = jest.fn();
      render(<Chip label="Tag" onDelete={handleDelete} />);
      fireEvent.click(screen.getByRole('button', { name: /remove tag/i }));
      expect(handleDelete).toHaveBeenCalledTimes(1);
    });

    it('does not fire onClick when delete button is clicked (stopPropagation)', () => {
      const handleClick = jest.fn();
      const handleDelete = jest.fn();
      render(<Chip label="Both" onClick={handleClick} onDelete={handleDelete} />);
      fireEvent.click(screen.getByRole('button', { name: /remove both/i }));
      expect(handleDelete).toHaveBeenCalledTimes(1);
      expect(handleClick).not.toHaveBeenCalled();
    });

    it('does not render delete button when disabled even if onDelete is provided', () => {
      render(<Chip label="Disabled" onDelete={() => {}} disabled />);
      expect(screen.queryByRole('button', { name: /remove disabled/i })).not.toBeInTheDocument();
    });
  });

  describe('disabled state', () => {
    it('does not fire onClick when disabled', () => {
      const handleClick = jest.fn();
      render(<Chip label="Disabled" onClick={handleClick} disabled />);
      // When disabled, the chip still has role="button" but click is suppressed
      const chip = screen.getByText('Disabled').closest('[role="button"]') || screen.getByText('Disabled');
      fireEvent.click(chip);
      expect(handleClick).not.toHaveBeenCalled();
    });

    it('does not respond to keyboard events when disabled', () => {
      const handleClick = jest.fn();
      render(<Chip label="No keys" onClick={handleClick} disabled />);
      const chipRoot = screen.getByText('No keys').closest('div') as HTMLElement;
      fireEvent.keyDown(chipRoot, { key: 'Enter' });
      expect(handleClick).not.toHaveBeenCalled();
    });

    it('applies opacity class when disabled', () => {
      const { container } = render(<Chip label="Faded" disabled />);
      const chipRoot = container.firstElementChild as HTMLElement;
      expect(chipRoot.className).toMatch(/opacity-50/);
    });
  });

  describe('variant and color props', () => {
    it('applies filled primary classes by default', () => {
      const { container } = render(<Chip label="Default" />);
      const chipRoot = container.firstElementChild as HTMLElement;
      // Default is filled + primary
      expect(chipRoot.className).toMatch(/primary/);
    });

    it('applies outlined variant classes', () => {
      const { container } = render(<Chip label="Outlined" variant="outlined" color="error" />);
      const chipRoot = container.firstElementChild as HTMLElement;
      expect(chipRoot.className).toMatch(/border/);
      expect(chipRoot.className).toMatch(/error/);
    });

    it('applies tonal variant classes', () => {
      const { container } = render(<Chip label="Tonal" variant="tonal" color="success" />);
      const chipRoot = container.firstElementChild as HTMLElement;
      expect(chipRoot.className).toMatch(/success-container/);
    });

    it('applies elevated variant classes', () => {
      const { container } = render(<Chip label="Elevated" variant="elevated" color="secondary" />);
      const chipRoot = container.firstElementChild as HTMLElement;
      expect(chipRoot.className).toMatch(/surface-container/);
      expect(chipRoot.className).toMatch(/secondary/);
    });
  });

  describe('size prop', () => {
    it('applies medium size classes by default', () => {
      const { container } = render(<Chip label="Medium" />);
      const chipRoot = container.firstElementChild as HTMLElement;
      expect(chipRoot.className).toMatch(/text-label-medium/);
    });

    it('applies small size classes', () => {
      const { container } = render(<Chip label="Small" size="small" />);
      const chipRoot = container.firstElementChild as HTMLElement;
      expect(chipRoot.className).toMatch(/text-label-small/);
    });

    it('applies large size classes', () => {
      const { container } = render(<Chip label="Large" size="large" />);
      const chipRoot = container.firstElementChild as HTMLElement;
      expect(chipRoot.className).toMatch(/text-label-large/);
    });
  });

  describe('className forwarding', () => {
    it('forwards custom className to the chip root', () => {
      const { container } = render(<Chip label="Custom" className="my-chip" />);
      const chipRoot = container.firstElementChild as HTMLElement;
      expect(chipRoot).toHaveClass('my-chip');
    });
  });
});
