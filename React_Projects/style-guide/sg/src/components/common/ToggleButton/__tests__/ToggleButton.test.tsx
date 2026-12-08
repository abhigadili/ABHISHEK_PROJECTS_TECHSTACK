import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { ToggleButton, ToggleButtonGroup } from '../ToggleButton';

describe('ToggleButton', () => {
  it('renders with content', () => {
    render(
      <ToggleButton value="bold" selected={false} onChange={jest.fn()}>
        Bold
      </ToggleButton>
    );
    expect(screen.getByRole('button', { name: 'Bold' })).toBeInTheDocument();
  });

  it('has aria-pressed true when selected', () => {
    render(
      <ToggleButton value="bold" selected={true} onChange={jest.fn()}>
        Bold
      </ToggleButton>
    );
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('has aria-pressed false when not selected', () => {
    render(
      <ToggleButton value="bold" selected={false} onChange={jest.fn()}>
        Bold
      </ToggleButton>
    );
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('fires onChange when clicked', () => {
    const handleChange = jest.fn();
    render(
      <ToggleButton value="bold" selected={false} onChange={handleChange}>
        Bold
      </ToggleButton>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
    expect(handleChange).toHaveBeenCalled();
  });

  it('is disabled when disabled prop is set', () => {
    render(
      <ToggleButton value="bold" selected={false} onChange={jest.fn()} disabled>
        Bold
      </ToggleButton>
    );
    expect(screen.getByRole('button', { name: 'Bold' })).toBeDisabled();
  });
});

describe('ToggleButtonGroup', () => {
  it('renders children buttons', () => {
    render(
      <ToggleButtonGroup>
        <ToggleButton value="a" selected={false} onChange={jest.fn()}>A</ToggleButton>
        <ToggleButton value="b" selected={false} onChange={jest.fn()}>B</ToggleButton>
      </ToggleButtonGroup>
    );
    expect(screen.getByRole('button', { name: 'A' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'B' })).toBeInTheDocument();
  });

  it('applies surface container class', () => {
    const { container } = render(
      <ToggleButtonGroup>
        <ToggleButton value="a" selected={false} onChange={jest.fn()}>A</ToggleButton>
      </ToggleButtonGroup>
    );
    const group = container.querySelector('[role="group"]');
    expect(group?.className).toContain('bg-rds-surface-container');
  });
});
