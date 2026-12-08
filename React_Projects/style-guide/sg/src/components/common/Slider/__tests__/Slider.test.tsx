import React from 'react';
import { render, screen } from '../../../../test/test-utils';
import { Slider } from '../Slider';

describe('Slider', () => {
  it('renders a slider element', () => {
    render(<Slider defaultValue={50} aria-label="Volume" />);
    expect(screen.getByRole('slider')).toBeInTheDocument();
  });

  it('renders with given value', () => {
    render(<Slider value={30} aria-label="Volume" />);
    const slider = screen.getByRole('slider');
    expect(slider).toHaveAttribute('aria-valuenow', '30');
  });

  it('respects min and max props', () => {
    render(<Slider value={5} min={0} max={10} aria-label="Range" />);
    const slider = screen.getByRole('slider');
    expect(slider).toHaveAttribute('aria-valuemin', '0');
    expect(slider).toHaveAttribute('aria-valuemax', '10');
  });

  it('is disabled when disabled prop is true', () => {
    const { container } = render(<Slider value={50} disabled aria-label="Disabled" />);
    const sliderRoot = container.querySelector('.MuiSlider-root');
    expect(sliderRoot?.className).toContain('Mui-disabled');
  });

  it('forwards className', () => {
    const { container } = render(<Slider defaultValue={50} className="custom" aria-label="Slider" />);
    const sliderRoot = container.querySelector('.MuiSlider-root');
    expect(sliderRoot?.className).toContain('custom');
  });
});
