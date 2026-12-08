import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Backdrop } from '../Backdrop';

describe('Backdrop', () => {
  describe('open controls visibility', () => {
    it('renders the backdrop visibly when open is true', () => {
      const { container } = render(<Backdrop open />);
      const backdrop = container.querySelector('.MuiBackdrop-root') as HTMLElement;
      expect(backdrop).toBeInTheDocument();
      expect(backdrop).toBeVisible();
    });

    it('hides the backdrop when open is false', () => {
      const { container } = render(<Backdrop open={false} />);
      const backdrop = container.querySelector('.MuiBackdrop-root') as HTMLElement;
      // MUI keeps the element in the DOM but sets visibility: hidden
      if (backdrop) {
        expect(backdrop).not.toBeVisible();
      }
    });
  });

  describe('renders children', () => {
    it('displays child content inside the backdrop', () => {
      render(
        <Backdrop open>
          <div>Loading spinner</div>
        </Backdrop>
      );
      expect(screen.getByText('Loading spinner')).toBeInTheDocument();
    });

    it('renders multiple children', () => {
      render(
        <Backdrop open>
          <span>Loading...</span>
          <span>Please wait</span>
        </Backdrop>
      );
      expect(screen.getByText('Loading...')).toBeInTheDocument();
      expect(screen.getByText('Please wait')).toBeInTheDocument();
    });
  });

  describe('onClick callback', () => {
    it('fires the onClick callback when the backdrop is clicked', () => {
      const handleClick = jest.fn();
      const { container } = render(<Backdrop open onClick={handleClick} />);
      const backdrop = container.querySelector('.MuiBackdrop-root') as HTMLElement;
      fireEvent.click(backdrop);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('does not throw when clicked without an onClick handler', () => {
      const { container } = render(<Backdrop open />);
      const backdrop = container.querySelector('.MuiBackdrop-root') as HTMLElement;
      expect(() => fireEvent.click(backdrop)).not.toThrow();
    });
  });

  describe('styling', () => {
    it('applies default RDS backdrop classes', () => {
      const { container } = render(<Backdrop open />);
      const backdrop = container.querySelector('.MuiBackdrop-root') as HTMLElement;
      expect(backdrop).toHaveClass('bg-black/50');
      expect(backdrop).toHaveClass('backdrop-blur-sm');
      expect(backdrop).toHaveClass('transition-opacity');
    });

    it('merges a custom className with the default classes', () => {
      const { container } = render(<Backdrop open className="my-backdrop" />);
      const backdrop = container.querySelector('.MuiBackdrop-root') as HTMLElement;
      expect(backdrop).toHaveClass('my-backdrop');
      expect(backdrop).toHaveClass('bg-black/50');
    });
  });
});
