import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { TextField } from '../TextField';

describe('TextField', () => {
  it('renders with label', () => {
    render(<TextField id="name" label="Name" />);
    expect(screen.getByText('Name')).toBeInTheDocument();
  });

  it('renders with placeholder', () => {
    render(<TextField id="email" label="Email" placeholder="you@example.com" />);
    expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument();
  });

  it('fires onChange when typing', () => {
    const handleChange = jest.fn();
    render(<TextField id="input" label="Input" onChange={handleChange} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'hello' } });
    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it('shows error message when error is true', () => {
    render(<TextField id="err" label="Field" error errorMessage="Required field" />);
    expect(screen.getByText('Required field')).toBeInTheDocument();
  });

  it('shows helper text when not in error state', () => {
    render(<TextField id="help" label="Field" helperText="Some help" />);
    expect(screen.getByText('Some help')).toBeInTheDocument();
  });

  it('disables input when disabled prop is true', () => {
    render(<TextField id="dis" label="Disabled" disabled />);
    const input = screen.getByRole('textbox');
    expect(input).toBeDisabled();
  });

  it('shows required indicator when required', () => {
    render(<TextField id="req" label="Required" required />);
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('renders as password input', () => {
    render(<TextField id="pass" label="Password" type="password" />);
    const input = document.getElementById('pass') as HTMLInputElement;
    expect(input.type).toBe('password');
  });

  it('renders as textarea when multiline', () => {
    render(<TextField id="multi" label="Message" multiline rows={5} />);
    const textarea = document.querySelector('textarea');
    expect(textarea).toBeInTheDocument();
  });

  it('renders prefix adornment', () => {
    render(<TextField id="pfx" label="Amount" prefix={<span data-testid="prefix">$</span>} />);
    expect(screen.getByTestId('prefix')).toBeInTheDocument();
  });

  it('renders suffix adornment', () => {
    render(<TextField id="sfx" label="Weight" suffix={<span data-testid="suffix">kg</span>} />);
    expect(screen.getByTestId('suffix')).toBeInTheDocument();
  });
});
