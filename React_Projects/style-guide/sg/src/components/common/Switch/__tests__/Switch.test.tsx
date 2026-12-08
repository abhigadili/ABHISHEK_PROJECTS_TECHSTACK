import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Switch } from '../Switch';

describe('Switch', () => {
  it('renders without label', () => {
    render(<Switch aria-label="toggle" />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeInTheDocument();
  });

  it('renders with label text', () => {
    render(<Switch id="sw" label="Dark mode" />);
    expect(screen.getByText('Dark mode')).toBeInTheDocument();
  });

  it('renders with description text', () => {
    render(<Switch id="sw" label="Notifications" description="Enable push notifications" />);
    expect(screen.getByText('Enable push notifications')).toBeInTheDocument();
  });

  it('reflects checked state', () => {
    render(<Switch id="sw" checked aria-label="toggle" />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeChecked();
  });

  it('fires onChange with toggled value when clicked', () => {
    const handleChange = jest.fn();
    render(<Switch id="sw" onChange={handleChange} aria-label="toggle" />);
    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);
    expect(handleChange).toHaveBeenCalledWith(true);
  });

  it('does not fire onChange when disabled', () => {
    const handleChange = jest.fn();
    render(<Switch id="sw" disabled onChange={handleChange} aria-label="toggle" />);
    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('applies disabled styling', () => {
    const { container } = render(<Switch id="sw" disabled aria-label="toggle" />);
    const label = container.querySelector('.switch-label');
    expect(label?.className).toContain('cursor-not-allowed');
  });
});
