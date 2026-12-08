import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Button } from '../Button';

describe('Button', () => {
  it('renders children text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument();
  });

  it.each(['filled', 'outlined', 'tonal', 'text', 'elevated'] as const)(
    'applies distinct classes for variant="%s"',
    (variant) => {
      render(<Button variant={variant}>btn</Button>);
      const button = screen.getByRole('button', { name: 'btn' });
      expect(button).toBeInTheDocument();
      expect(button.className).toContain(
        variant === 'filled' ? 'bg-rds-primary' :
        variant === 'outlined' ? 'border' :
        variant === 'tonal' ? 'secondary-container' :
        variant === 'text' ? 'bg-transparent' :
        'surface-container'
      );
    }
  );

  it('applies color-specific classes for color="error"', () => {
    render(<Button variant="filled" color="error">Error</Button>);
    const button = screen.getByRole('button', { name: 'Error' });
    expect(button.className).toContain('error');
  });

  it('applies color-specific classes for color="success"', () => {
    render(<Button variant="filled" color="success">Success</Button>);
    const button = screen.getByRole('button', { name: 'Success' });
    expect(button.className).toContain('success');
  });

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole('button', { name: 'Disabled' })).toBeDisabled();
  });

  it('does not fire onClick when disabled', () => {
    const handleClick = jest.fn();
    render(<Button disabled onClick={handleClick}>Nope</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Nope' }));
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('shows spinner and is aria-disabled when loading', () => {
    render(<Button loading>Loading</Button>);
    const button = screen.getByRole('button', { name: /Loading/i });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button.querySelector('[role="progressbar"]')).toBeInTheDocument();
  });

  it('applies pointer-events none when loading', () => {
    render(<Button loading>Load</Button>);
    const button = screen.getByRole('button', { name: /Load/i });
    expect(button.style.pointerEvents).toBe('none');
  });

  it('renders leftIcon before text', () => {
    render(<Button leftIcon={<span data-testid="left">L</span>}>Text</Button>);
    expect(screen.getByTestId('left')).toBeInTheDocument();
    const button = screen.getByRole('button', { name: /Text/i });
    expect(button.textContent).toContain('L');
  });

  it('renders rightIcon after text', () => {
    render(<Button rightIcon={<span data-testid="right">R</span>}>Text</Button>);
    expect(screen.getByTestId('right')).toBeInTheDocument();
  });

  it('renders as IconButton when size="icon"', () => {
    render(<Button size="icon"><span>X</span></Button>);
    const button = screen.getByRole('button');
    expect(button.className).toContain('w-9');
    expect(button.className).toContain('h-9');
  });

  it('fires onClick when clicked', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Go</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('applies rounded="full" class', () => {
    render(<Button rounded="full">Round</Button>);
    const button = screen.getByRole('button', { name: 'Round' });
    expect(button.className).toContain('rounded-full');
  });

  it('forwards className prop', () => {
    render(<Button className="my-custom">Custom</Button>);
    const button = screen.getByRole('button', { name: 'Custom' });
    expect(button.className).toContain('my-custom');
  });
});
