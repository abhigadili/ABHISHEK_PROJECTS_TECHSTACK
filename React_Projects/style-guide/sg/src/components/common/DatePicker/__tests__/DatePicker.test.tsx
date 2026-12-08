import React from 'react';
import { render, screen } from '../../../../test/test-utils';
import { DatePicker } from '../DatePicker';

describe('DatePicker', () => {
  it('renders with label', () => {
    render(<DatePicker label="Start Date" value={null} onChange={jest.fn()} />);
    expect(screen.getByText('Start Date')).toBeInTheDocument();
  });

  it('renders an input element', () => {
    const { container } = render(<DatePicker label="Date" value={null} onChange={jest.fn()} />);
    const input = container.querySelector('input');
    expect(input).toBeInTheDocument();
  });

  it('shows the formatted date when value is provided', () => {
    const date = new Date(2026, 0, 15); // Jan 15, 2026
    const { container } = render(<DatePicker label="Date" value={date} onChange={jest.fn()} />);
    const input = container.querySelector('input') as HTMLInputElement;
    expect(input.value).toBeTruthy();
  });

  it('disables input when disabled', () => {
    const { container } = render(<DatePicker label="Date" value={null} onChange={jest.fn()} disabled />);
    const input = container.querySelector('input');
    expect(input).toBeDisabled();
  });

  it('shows required indicator when required', () => {
    render(<DatePicker label="Date" value={null} onChange={jest.fn()} required />);
    expect(screen.getByText('*')).toBeInTheDocument();
  });
});
