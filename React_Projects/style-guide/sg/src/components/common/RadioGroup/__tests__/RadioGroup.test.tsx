import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { RadioGroup } from '../RadioGroup';

const options = [
  { label: 'Small', value: 'sm' },
  { label: 'Medium', value: 'md' },
  { label: 'Large', value: 'lg' },
];

describe('RadioGroup', () => {
  it('renders all radio options', () => {
    render(<RadioGroup id="size" options={options} value="" onChange={jest.fn()} />);
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(3);
  });

  it('renders labels for each option', () => {
    render(<RadioGroup id="size" options={options} value="" onChange={jest.fn()} />);
    expect(screen.getByText('Small')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
    expect(screen.getByText('Large')).toBeInTheDocument();
  });

  it('selects the radio matching the value prop', () => {
    render(<RadioGroup id="size" options={options} value="md" onChange={jest.fn()} />);
    const radios = screen.getAllByRole('radio');
    expect(radios[1]).toBeChecked();
    expect(radios[0]).not.toBeChecked();
    expect(radios[2]).not.toBeChecked();
  });

  it('fires onChange with selected value when a radio is clicked', () => {
    const handleChange = jest.fn();
    render(<RadioGroup id="size" options={options} value="" onChange={handleChange} />);
    fireEvent.click(screen.getByLabelText('Large'));
    expect(handleChange).toHaveBeenCalledWith('lg');
  });

  it('disables individual options', () => {
    const opts = [
      { label: 'A', value: 'a' },
      { label: 'B', value: 'b', disabled: true },
    ];
    render(<RadioGroup id="ab" options={opts} value="" onChange={jest.fn()} />);
    const radios = screen.getAllByRole('radio');
    expect(radios[1]).toBeDisabled();
  });

  it('renders group label when provided', () => {
    render(<RadioGroup id="size" label="Size" options={options} value="" onChange={jest.fn()} />);
    expect(screen.getByText('Size')).toBeInTheDocument();
  });
});
