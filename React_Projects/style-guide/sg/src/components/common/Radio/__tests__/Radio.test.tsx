import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Radio } from '../Radio';

describe('Radio', () => {
  it('renders with label', () => {
    render(<Radio id="r1" name="group" label="Option A" value="a" />);
    expect(screen.getByText('Option A')).toBeInTheDocument();
  });

  it('renders a radio input', () => {
    render(<Radio id="r1" name="group" label="Option A" value="a" />);
    expect(screen.getByRole('radio')).toBeInTheDocument();
  });

  it('reflects checked state', () => {
    render(<Radio id="r1" name="group" label="Option A" value="a" checked />);
    expect(screen.getByRole('radio')).toBeChecked();
  });

  it('is unchecked by default', () => {
    render(<Radio id="r1" name="group" label="Option A" value="a" />);
    expect(screen.getByRole('radio')).not.toBeChecked();
  });

  it('fires onChange with value when clicked', () => {
    const handleChange = jest.fn();
    render(<Radio id="r1" name="group" label="Option A" value="a" onChange={handleChange} />);
    fireEvent.click(screen.getByRole('radio'));
    expect(handleChange).toHaveBeenCalledWith('a');
  });

  it('does not fire onChange when disabled', () => {
    const handleChange = jest.fn();
    render(<Radio id="r1" name="group" label="Option A" value="a" disabled onChange={handleChange} />);
    fireEvent.click(screen.getByRole('radio'));
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('shows helper text', () => {
    render(<Radio id="r1" name="group" label="Opt" value="a" helperText="Pick this" />);
    expect(screen.getByText('Pick this')).toBeInTheDocument();
  });
});
