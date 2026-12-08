import React from 'react';
import { render, screen } from '../../../../test/test-utils';
import { SectionHeader } from '../SectionHeader';

describe('SectionHeader', () => {
  it('renders the title text', () => {
    render(<SectionHeader title="My Title" />);
    expect(screen.getByText('My Title')).toBeInTheDocument();
  });

  it('renders an info icon tooltip when description is provided', () => {
    render(<SectionHeader title="T" description="Help text" />);
    expect(screen.getByLabelText('Help text')).toBeInTheDocument();
  });

  it('does not render info icon when description is not provided', () => {
    const { container } = render(<SectionHeader title="T" />);
    expect(container.querySelector('svg')).not.toBeInTheDocument();
  });

  it('renders as h3 by default', () => {
    render(<SectionHeader title="Default" />);
    const heading = screen.getByText('Default');
    expect(heading.tagName).toBe('H3');
  });

  it('renders as h2 when variant is h2', () => {
    render(<SectionHeader title="Large" variant="h2" />);
    const heading = screen.getByText('Large');
    expect(heading.tagName).toBe('H2');
    expect(heading.className).toContain('text-2xl');
  });

  it('applies text-xl class for default h3 variant', () => {
    render(<SectionHeader title="Default" />);
    const heading = screen.getByText('Default');
    expect(heading.className).toContain('text-xl');
  });

  it('forwards custom className', () => {
    render(<SectionHeader title="T" className="my-custom" />);
    const heading = screen.getByText('T');
    expect(heading.className).toContain('my-custom');
  });
});
