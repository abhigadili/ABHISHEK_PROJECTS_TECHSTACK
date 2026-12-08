import React from 'react';
import { render, screen, fireEvent, within } from '../../../../test/test-utils';
import { Select } from '../Select';

// Suppress known MUI warning: "You have provided an out-of-range value" which fires
// when a controlled Select validates `value` before MenuItem children mount.
let warnSpy: jest.SpyInstance;
beforeAll(() => {
  warnSpy = jest.spyOn(console, 'warn').mockImplementation((...args: any[]) => {
    const msg = typeof args[0] === 'string' ? args[0] : '';
    if (msg.includes('out-of-range value')) return;
    // eslint-disable-next-line no-console
    console.warn(...args);
  });
});
afterAll(() => warnSpy.mockRestore());

const defaultOptions = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
];

describe('Select', () => {
  it('renders with label', () => {
    render(
      <Select id="fruit" label="Fruit" options={defaultOptions} value="" onChange={jest.fn()} />
    );
    expect(screen.getByText('Fruit')).toBeInTheDocument();
  });

  it('renders placeholder when no value selected', () => {
    render(
      <Select id="fruit" label="Fruit" options={defaultOptions} value="" onChange={jest.fn()} placeholder="Pick one" />
    );
    expect(screen.getByText('Pick one')).toBeInTheDocument();
  });

  it('shows the selected option label', () => {
    render(
      <Select id="fruit" label="Fruit" options={defaultOptions} value="banana" onChange={jest.fn()} />
    );
    expect(screen.getByText('Banana')).toBeInTheDocument();
  });

  it('calls onChange when an option is selected', () => {
    const handleChange = jest.fn();
    render(
      <Select id="fruit" label="Fruit" options={defaultOptions} value="" onChange={handleChange} />
    );
    const combobox = screen.getByRole('combobox');
    fireEvent.mouseDown(combobox);
    const listbox = screen.getByRole('listbox');
    const option = within(listbox).getByText('Apple');
    fireEvent.click(option);
    expect(handleChange).toHaveBeenCalled();
  });

  it('is disabled when disabled prop is true', () => {
    render(
      <Select id="fruit" label="Fruit" options={defaultOptions} value="" onChange={jest.fn()} disabled />
    );
    const combobox = screen.getByRole('combobox');
    expect(combobox).toHaveAttribute('aria-disabled', 'true');
  });

  it('shows error message', () => {
    render(
      <Select id="fruit" label="Fruit" options={defaultOptions} value="" onChange={jest.fn()} error="Selection required" />
    );
    expect(screen.getByText('Selection required')).toBeInTheDocument();
  });

  it('shows helper text', () => {
    render(
      <Select id="fruit" label="Fruit" options={defaultOptions} value="" onChange={jest.fn()} helperText="Pick your favorite" />
    );
    expect(screen.getByText('Pick your favorite')).toBeInTheDocument();
  });

  it('shows required indicator when required', () => {
    render(
      <Select id="fruit" label="Fruit" options={defaultOptions} value="" onChange={jest.fn()} required />
    );
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('renders grouped options with group headers', () => {
    const groupedOptions = [
      { value: 'apple', label: 'Apple', group: 'Fruits' },
      { value: 'carrot', label: 'Carrot', group: 'Vegetables' },
    ];
    render(
      <Select id="food" label="Food" options={groupedOptions} value="" onChange={jest.fn()} />
    );
    const combobox = screen.getByRole('combobox');
    fireEvent.mouseDown(combobox);
    expect(screen.getByText('Fruits')).toBeInTheDocument();
    expect(screen.getByText('Vegetables')).toBeInTheDocument();
  });

  it('shows multiple selection count text', () => {
    render(
      <Select
        id="fruits"
        label="Fruits"
        options={defaultOptions}
        value={['apple', 'banana']}
        onChange={jest.fn()}
        multiple
      />
    );
    expect(screen.getByText('Apple (+1 other)')).toBeInTheDocument();
  });

  it('does not open dropdown when there are no options', () => {
    render(
      <Select id="empty" label="Empty" options={[]} value="" onChange={jest.fn()} />
    );
    const combobox = screen.getByRole('combobox');
    fireEvent.mouseDown(combobox);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});
