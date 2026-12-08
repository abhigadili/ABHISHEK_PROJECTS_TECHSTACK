import React from 'react';
import { render } from '../../../../test/test-utils';
import { Skeleton } from '../Skeleton';

describe('Skeleton', () => {
  it('renders with default text variant', () => {
    const { container } = render(<Skeleton />);
    const root = container.querySelector('.MuiSkeleton-root') as HTMLElement;
    expect(root).toBeInTheDocument();
  });

  it('renders with text variant', () => {
    const { container } = render(<Skeleton variant="text" />);
    const root = container.querySelector('.MuiSkeleton-root') as HTMLElement;
    expect(root).toHaveClass('MuiSkeleton-text');
  });

  it('renders with circular variant', () => {
    const { container } = render(<Skeleton variant="circular" />);
    const root = container.querySelector('.MuiSkeleton-root') as HTMLElement;
    expect(root).toHaveClass('MuiSkeleton-circular');
  });

  it('renders with rectangular variant', () => {
    const { container } = render(<Skeleton variant="rectangular" />);
    const root = container.querySelector('.MuiSkeleton-root') as HTMLElement;
    expect(root).toHaveClass('MuiSkeleton-rectangular');
  });

  it('renders with rounded variant', () => {
    const { container } = render(<Skeleton variant="rounded" />);
    const root = container.querySelector('.MuiSkeleton-root') as HTMLElement;
    expect(root).toHaveClass('MuiSkeleton-rounded');
  });

  it('applies width and height props', () => {
    const { container } = render(
      <Skeleton width={200} height={40} />
    );
    const root = container.querySelector('.MuiSkeleton-root') as HTMLElement;
    expect(root.style.width).toBe('200px');
    expect(root.style.height).toBe('40px');
  });

  it('applies string width and height values', () => {
    const { container } = render(
      <Skeleton width="100%" height="2rem" />
    );
    const root = container.querySelector('.MuiSkeleton-root') as HTMLElement;
    expect(root.style.width).toBe('100%');
    expect(root.style.height).toBe('2rem');
  });

  it('forwards className to the rendered element', () => {
    const { container } = render(
      <Skeleton className="custom-skeleton" />
    );
    const root = container.querySelector('.MuiSkeleton-root') as HTMLElement;
    expect(root.className).toContain('custom-skeleton');
  });

  it('applies RDS base styling classes', () => {
    const { container } = render(<Skeleton />);
    const root = container.querySelector('.MuiSkeleton-root') as HTMLElement;
    expect(root.className).toContain('bg-rds-surface-container-high');
    expect(root.className).toContain('animate-pulse');
  });

  it('preserves RDS classes alongside custom className', () => {
    const { container } = render(
      <Skeleton className="my-extra-class" />
    );
    const root = container.querySelector('.MuiSkeleton-root') as HTMLElement;
    expect(root.className).toContain('bg-rds-surface-container-high');
    expect(root.className).toContain('animate-pulse');
    expect(root.className).toContain('my-extra-class');
  });
});
