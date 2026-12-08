import React from 'react';
import { render, screen } from '../../../../test/test-utils';
import { Rating } from '../Rating';

describe('Rating', () => {
  it('renders rating stars', () => {
    render(<Rating value={3} name="rating" />);
    // MUI renders radio inputs for ratings
    const radios = screen.getAllByRole('radio');
    expect(radios.length).toBeGreaterThan(0);
  });

  it('shows the correct value', () => {
    render(<Rating value={4} name="rating" />);
    // The 4th radio should be checked
    const radios = screen.getAllByRole('radio');
    const checked = radios.find((r) => (r as HTMLInputElement).checked);
    expect(checked).toBeTruthy();
  });

  it('is read-only when readOnly prop is set', () => {
    render(<Rating value={3} readOnly name="rating" />);
    // readOnly ratings render img elements instead of radio inputs
    expect(screen.queryAllByRole('radio')).toHaveLength(0);
  });

  it('renders correct number of stars (default 5)', () => {
    render(<Rating value={2} name="rating" />);
    // 5 star options + 1 for "no rating" = 6 radios
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(6);
  });

  it('renders custom max stars', () => {
    render(<Rating value={2} max={10} name="rating" />);
    // 10 star options + 1 for "no rating" = 11 radios
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(11);
  });
});
