import React from 'react';
import { render, screen } from '../../../../test/test-utils';
import { Divider } from '../Divider';

describe('Divider', () => {
  describe('rendering', () => {
    it('renders as a separator element', () => {
      render(<Divider />);
      expect(screen.getByRole('separator')).toBeInTheDocument();
    });

    it('renders without any visible label text by default', () => {
      const { container } = render(<Divider />);
      const wrapper = container.querySelector('.MuiDivider-wrapper');
      expect(wrapper).not.toBeInTheDocument();
    });
  });

  describe('orientation prop', () => {
    it('renders horizontal orientation by default', () => {
      render(<Divider />);
      const separator = screen.getByRole('separator');
      // Horizontal is the default; MUI does not set aria-orientation for horizontal
      expect(separator).not.toHaveAttribute('aria-orientation', 'vertical');
    });

    it('renders vertical orientation when specified', () => {
      render(<Divider orientation="vertical" />);
      const separator = screen.getByRole('separator');
      expect(separator).toHaveAttribute('aria-orientation', 'vertical');
    });
  });

  describe('label prop', () => {
    it('renders label text when provided', () => {
      render(<Divider label="OR" />);
      expect(screen.getByText('OR')).toBeInTheDocument();
    });

    it('renders with wrapper element when label is provided', () => {
      const { container } = render(<Divider label="Section" />);
      const wrapper = container.querySelector('.MuiDivider-wrapper');
      expect(wrapper).toBeInTheDocument();
    });
  });

  describe('labelPosition prop', () => {
    it('renders label at start position', () => {
      render(<Divider label="Start" labelPosition="start" />);
      expect(screen.getByText('Start')).toBeInTheDocument();
    });

    it('renders label at center position (default)', () => {
      render(<Divider label="Center" />);
      expect(screen.getByText('Center')).toBeInTheDocument();
    });

    it('renders label at end position', () => {
      render(<Divider label="End" labelPosition="end" />);
      expect(screen.getByText('End')).toBeInTheDocument();
    });
  });

  describe('className forwarding', () => {
    it('forwards className to the divider element', () => {
      const { container } = render(<Divider className="my-divider" />);
      const root = container.querySelector('.MuiDivider-root') as HTMLElement;
      expect(root).toHaveClass('my-divider');
    });

    it('forwards className when label is also provided', () => {
      const { container } = render(<Divider className="styled-divider" label="Test" />);
      const root = container.querySelector('.MuiDivider-root') as HTMLElement;
      expect(root).toHaveClass('styled-divider');
    });
  });
});
