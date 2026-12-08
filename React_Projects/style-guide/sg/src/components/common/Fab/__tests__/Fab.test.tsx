import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Fab } from '../Fab';

describe('Fab', () => {
  it('renders the icon', () => {
    render(<Fab icon={<span data-testid="plus-icon">+</span>} aria-label="add" />);
    expect(screen.getByTestId('plus-icon')).toBeInTheDocument();
  });

  it('renders the label text alongside the icon when provided', () => {
    render(
      <Fab
        icon={<span data-testid="icon">+</span>}
        label="Create New"
        aria-label="create"
      />
    );
    expect(screen.getByTestId('icon')).toBeInTheDocument();
    expect(screen.getByText('Create New')).toBeInTheDocument();
  });

  it('does not render label span when label is not provided', () => {
    const { container } = render(
      <Fab icon={<span>+</span>} aria-label="add" />
    );
    const labelSpan = container.querySelector('.ml-2');
    expect(labelSpan).not.toBeInTheDocument();
  });

  it('applies RDS primary color styling classes', () => {
    const { container } = render(
      <Fab icon={<span>+</span>} aria-label="add" />
    );
    const button = container.querySelector('.MuiFab-root') as HTMLElement;
    expect(button.className).toContain('!bg-rds-primary');
    expect(button.className).toContain('!text-rds-on-primary');
  });

  it('applies the size prop', () => {
    const { container: smallContainer } = render(
      <Fab icon={<span>+</span>} size="small" aria-label="add small" />
    );
    const smallFab = smallContainer.querySelector('.MuiFab-root') as HTMLElement;
    expect(smallFab).toHaveClass('MuiFab-sizeSmall');

    const { container: largeContainer } = render(
      <Fab icon={<span>+</span>} size="large" aria-label="add large" />
    );
    const largeFab = largeContainer.querySelector('.MuiFab-root') as HTMLElement;
    expect(largeFab).toHaveClass('MuiFab-sizeLarge');
  });

  it('fires onClick callback when clicked', () => {
    const handleClick = jest.fn();
    render(
      <Fab icon={<span>+</span>} aria-label="add" onClick={handleClick} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'add' }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('does not fire onClick when disabled', () => {
    const handleClick = jest.fn();
    render(
      <Fab icon={<span>+</span>} aria-label="add" onClick={handleClick} disabled />
    );
    const button = screen.getByRole('button', { name: 'add' });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('forwards className to the rendered element', () => {
    const { container } = render(
      <Fab icon={<span>+</span>} aria-label="add" className="extra-class" />
    );
    const button = container.querySelector('.MuiFab-root') as HTMLElement;
    expect(button.className).toContain('extra-class');
  });

  it('forwards aria-label attribute', () => {
    render(
      <Fab icon={<span>+</span>} aria-label="create item" />
    );
    expect(screen.getByRole('button', { name: 'create item' })).toBeInTheDocument();
  });
});
