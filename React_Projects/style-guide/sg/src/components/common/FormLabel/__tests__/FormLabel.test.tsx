import React from 'react';
import { render, screen } from '../../../../test/test-utils';
import { FormLabel } from '../FormLabel';

describe('FormLabel', () => {
  describe('rendering', () => {
    it('renders the label text provided as children', () => {
      render(<FormLabel>Username</FormLabel>);

      expect(screen.getByText('Username')).toBeInTheDocument();
    });

    it('renders as a <label> element', () => {
      const { container } = render(<FormLabel>Email</FormLabel>);

      const label = container.querySelector('label');
      expect(label).toBeInTheDocument();
      expect(label).toHaveTextContent('Email');
    });
  });

  describe('htmlFor prop', () => {
    it('sets the htmlFor attribute on the label', () => {
      const { container } = render(
        <FormLabel htmlFor="email-input">Email</FormLabel>
      );

      const label = container.querySelector('label') as HTMLLabelElement;
      expect(label.htmlFor).toBe('email-input');
    });

    it('does not set htmlFor when the prop is omitted', () => {
      const { container } = render(<FormLabel>Email</FormLabel>);

      const label = container.querySelector('label') as HTMLLabelElement;
      expect(label.htmlFor).toBe('');
    });
  });

  describe('required indicator', () => {
    it('displays a red asterisk when required is true', () => {
      render(<FormLabel required>Name</FormLabel>);

      expect(screen.getByText('*')).toBeInTheDocument();
    });

    it('does not display an asterisk when required is false (default)', () => {
      render(<FormLabel>Name</FormLabel>);

      expect(screen.queryByText('*')).not.toBeInTheDocument();
    });
  });

  describe('helpText prop', () => {
    it('renders an info icon when helpText is provided', () => {
      const { container } = render(
        <FormLabel helpText="This field is optional">Field</FormLabel>
      );

      // The info icon is rendered as an SVG inside a tooltip span
      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('does not render an info icon when helpText is omitted', () => {
      const { container } = render(<FormLabel>Field</FormLabel>);

      const svg = container.querySelector('svg');
      expect(svg).not.toBeInTheDocument();
    });
  });

  describe('size prop', () => {
    it('applies fontSize 12px for size="xs" (default)', () => {
      const { container } = render(<FormLabel>Small</FormLabel>);

      const label = container.querySelector('label') as HTMLElement;
      expect(label.style.fontSize).toBe('12px');
    });

    it('applies fontSize 14px for size="sm"', () => {
      const { container } = render(<FormLabel size="sm">Medium</FormLabel>);

      const label = container.querySelector('label') as HTMLElement;
      expect(label.style.fontSize).toBe('14px');
    });

    it('applies fontSize 16px for size="md"', () => {
      const { container } = render(<FormLabel size="md">Large</FormLabel>);

      const label = container.querySelector('label') as HTMLElement;
      expect(label.style.fontSize).toBe('16px');
    });

    it('applies fontSize 18px for size="lg"', () => {
      const { container } = render(<FormLabel size="lg">XLarge</FormLabel>);

      const label = container.querySelector('label') as HTMLElement;
      expect(label.style.fontSize).toBe('18px');
    });
  });

  describe('className prop', () => {
    it('applies a custom className to the label element', () => {
      const { container } = render(
        <FormLabel className="my-label">Custom</FormLabel>
      );

      const label = container.querySelector('label');
      expect(label?.className).toContain('my-label');
    });
  });

  describe('combined props', () => {
    it('renders correctly with required, helpText, htmlFor, and size together', () => {
      const { container } = render(
        <FormLabel htmlFor="age" required helpText="Enter your age" size="lg">
          Age
        </FormLabel>
      );

      const label = container.querySelector('label') as HTMLLabelElement;
      expect(label.htmlFor).toBe('age');
      expect(label.style.fontSize).toBe('18px');
      expect(screen.getByText('Age')).toBeInTheDocument();
      expect(screen.getByText('*')).toBeInTheDocument();
      expect(container.querySelector('svg')).toBeInTheDocument();
    });
  });
});
