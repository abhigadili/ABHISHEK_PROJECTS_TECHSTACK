import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { ButtonGroup, SplitButton } from '../ButtonGroup';

const options = [
  { label: 'Left', value: 'left' },
  { label: 'Center', value: 'center' },
  { label: 'Right', value: 'right' },
];

describe('ButtonGroup', () => {
  it('renders all option buttons', () => {
    render(<ButtonGroup options={options} value="left" onChange={jest.fn()} aria-label="Align" />);
    expect(screen.getByRole('button', { name: 'Left' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Center' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Right' })).toBeInTheDocument();
  });

  it('fires onChange with selected value when a button is clicked', () => {
    const handleChange = jest.fn();
    render(<ButtonGroup options={options} value="left" onChange={handleChange} aria-label="Align" />);
    fireEvent.click(screen.getByRole('button', { name: 'Center' }));
    expect(handleChange).toHaveBeenCalledWith('center');
  });

  it('marks the selected button as pressed', () => {
    render(<ButtonGroup options={options} value="center" onChange={jest.fn()} aria-label="Align" />);
    expect(screen.getByRole('button', { name: 'Center' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Left' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('disables all buttons when disabled', () => {
    render(<ButtonGroup options={options} value="left" onChange={jest.fn()} disabled aria-label="Align" />);
    const buttons = screen.getAllByRole('button');
    buttons.forEach((button) => {
      expect(button).toBeDisabled();
    });
  });

  it('disables individual options', () => {
    const opts = [
      { label: 'A', value: 'a' },
      { label: 'B', value: 'b', disabled: true },
    ];
    render(<ButtonGroup options={opts} value="a" onChange={jest.fn()} aria-label="Group" />);
    expect(screen.getByRole('button', { name: 'B' })).toBeDisabled();
  });
});

describe('SplitButton', () => {
  const splitOptions = [
    { label: 'Option A', value: 'a' },
    { label: 'Option B', value: 'b' },
  ];

  it('renders the selected option label in the primary button', () => {
    render(
      <SplitButton
        primaryAction={{ label: 'Save', onClick: jest.fn() }}
        options={splitOptions}
        value="a"
        onChange={jest.fn()}
      />
    );
    // SplitButton renders selectedOption.label, not primaryAction.label
    expect(screen.getByText('Option A')).toBeInTheDocument();
  });

  it('fires primary action onClick when primary button is clicked', () => {
    const handleClick = jest.fn();
    render(
      <SplitButton
        primaryAction={{ label: 'Save', onClick: handleClick }}
        options={splitOptions}
        value="a"
        onChange={jest.fn()}
      />
    );
    fireEvent.click(screen.getByText('Option A'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('shows dropdown menu when chevron is clicked', () => {
    render(
      <SplitButton
        primaryAction={{ label: 'Save', onClick: jest.fn() }}
        options={splitOptions}
        value="a"
        onChange={jest.fn()}
      />
    );
    const dropdownButton = screen.getByLabelText('Show more options');
    fireEvent.click(dropdownButton);
    // Both options should be in the dropdown
    expect(screen.getAllByText('Option A').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Option B')).toBeInTheDocument();
  });
});
