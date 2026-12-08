import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Autocomplete, type AutocompleteOption } from '../Autocomplete';

const options: AutocompleteOption[] = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' },
  { label: 'Cherry', value: 'cherry' },
];

describe('Autocomplete', () => {
  it('renders with label and placeholder', () => {
    render(<Autocomplete id="ac" label="Fruit" options={options} placeholder="Pick a fruit" />);
    expect(screen.getByLabelText('Fruit')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Pick a fruit')).toBeInTheDocument();
  });

  it('shows options when input is focused and typed into', () => {
    render(<Autocomplete id="ac" label="Fruit" options={options} />);
    const input = screen.getByRole('combobox');
    fireEvent.mouseDown(input);
    fireEvent.change(input, { target: { value: 'Ban' } });
    expect(screen.getByText('Banana')).toBeInTheDocument();
  });

  it('fires onChange when an option is selected', () => {
    const handleChange = jest.fn();
    render(<Autocomplete id="ac" label="Fruit" options={options} onChange={handleChange} />);
    const input = screen.getByRole('combobox');
    fireEvent.mouseDown(input);
    fireEvent.change(input, { target: { value: 'A' } });
    const option = screen.getByText('Apple');
    fireEvent.click(option);
    expect(handleChange).toHaveBeenCalled();
  });

  it('disables input when disabled', () => {
    render(<Autocomplete id="ac" label="Fruit" options={options} disabled />);
    const input = screen.getByRole('combobox');
    expect(input).toBeDisabled();
  });

  it('shows error text when error is provided', () => {
    render(<Autocomplete id="ac" label="Fruit" options={options} error="Required" />);
    expect(screen.getByText('Required')).toBeInTheDocument();
  });

  it('shows helper text', () => {
    render(<Autocomplete id="ac" label="Fruit" options={options} helperText="Select a fruit" />);
    expect(screen.getByText('Select a fruit')).toBeInTheDocument();
  });

  it('forwards className', () => {
    const { container } = render(<Autocomplete id="ac" label="Fruit" options={options} className="my-class" />);
    expect(container.querySelector('.my-class')).toBeInTheDocument();
  });
});
