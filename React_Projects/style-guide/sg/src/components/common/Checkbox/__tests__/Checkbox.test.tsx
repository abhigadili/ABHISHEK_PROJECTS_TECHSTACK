import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Checkbox } from '../Checkbox';

describe('Checkbox', () => {
  it('renders with label', () => {
    render(<Checkbox id="cb" label="Accept terms" />);
    expect(screen.getByText('Accept terms')).toBeInTheDocument();
  });

  it('renders as checked when checked prop is true', () => {
    render(<Checkbox id="cb" label="Check" checked />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeChecked();
  });

  it('renders as unchecked by default', () => {
    render(<Checkbox id="cb" label="Check" />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).not.toBeChecked();
  });

  it('fires onChange with correct value when clicked', () => {
    const handleChange = jest.fn();
    render(<Checkbox id="cb" label="Toggle" onChange={handleChange} />);
    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);
    expect(handleChange).toHaveBeenCalledWith(true);
  });

  it('does not fire onChange when disabled', () => {
    const handleChange = jest.fn();
    render(<Checkbox id="cb" label="Disabled" disabled onChange={handleChange} />);
    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('shows helper text', () => {
    render(<Checkbox id="cb" label="Check" helperText="Must agree" />);
    expect(screen.getByText('Must agree')).toBeInTheDocument();
  });

  it('renders indeterminate state via data attribute', () => {
    render(<Checkbox id="cb" label="Partial" indeterminate />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toHaveAttribute('data-indeterminate', 'true');
  });
});
