import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Stepper } from '../Stepper';

describe('Stepper', () => {
  const steps = [
    { title: 'Personal Info', description: 'Enter your details' },
    { title: 'Contact', description: 'Phone and email' },
    { title: 'Review' },
  ];

  it('renders all step labels', () => {
    render(<Stepper steps={steps} activeStep={0} />);
    expect(screen.getByText('Personal Info')).toBeInTheDocument();
    expect(screen.getByText('Contact')).toBeInTheDocument();
    expect(screen.getByText('Review')).toBeInTheDocument();
  });

  it('renders step descriptions when provided', () => {
    render(<Stepper steps={steps} activeStep={0} />);
    expect(screen.getByText('Enter your details')).toBeInTheDocument();
    expect(screen.getByText('Phone and email')).toBeInTheDocument();
  });

  it('marks steps before activeStep as completed', () => {
    const { container } = render(<Stepper steps={steps} activeStep={2} />);
    const stepElements = container.querySelectorAll('.MuiStep-root');
    // Steps 0 and 1 should be completed when activeStep is 2
    expect(stepElements[0]).toHaveClass('Mui-completed');
    expect(stepElements[1]).toHaveClass('Mui-completed');
  });

  it('renders the active step as highlighted (not completed)', () => {
    const { container } = render(<Stepper steps={steps} activeStep={1} />);
    const stepElements = container.querySelectorAll('.MuiStep-root');
    // Step 0 is completed, step 1 is active (not completed), step 2 is future
    expect(stepElements[0]).toHaveClass('Mui-completed');
    expect(stepElements[1]).not.toHaveClass('Mui-completed');
  });

  it('fires onChange with the step index when a step is clicked', () => {
    const handleChange = jest.fn();
    render(<Stepper steps={steps} activeStep={0} onChange={handleChange} />);

    fireEvent.click(screen.getByText('Contact'));
    expect(handleChange).toHaveBeenCalledWith(1);

    fireEvent.click(screen.getByText('Review'));
    expect(handleChange).toHaveBeenCalledWith(2);
  });

  it('renders with cursor pointer when onChange is provided', () => {
    const { container } = render(
      <Stepper steps={steps} activeStep={0} onChange={jest.fn()} />
    );
    const stepElements = container.querySelectorAll('.MuiStep-root');
    stepElements.forEach((step) => {
      expect((step as HTMLElement).style.cursor).toBe('pointer');
    });
  });

  it('renders with default cursor when onChange is not provided', () => {
    const { container } = render(
      <Stepper steps={steps} activeStep={0} />
    );
    const stepElements = container.querySelectorAll('.MuiStep-root');
    stepElements.forEach((step) => {
      expect((step as HTMLElement).style.cursor).toBe('default');
    });
  });

  it('renders in horizontal orientation by default', () => {
    const { container } = render(<Stepper steps={steps} activeStep={0} />);
    const stepper = container.querySelector('.MuiStepper-root') as HTMLElement;
    expect(stepper).toHaveClass('MuiStepper-horizontal');
  });

  it('renders in vertical orientation when specified', () => {
    const { container } = render(
      <Stepper steps={steps} activeStep={0} orientation="vertical" />
    );
    const stepper = container.querySelector('.MuiStepper-root') as HTMLElement;
    expect(stepper).toHaveClass('MuiStepper-vertical');
  });

  it('renders step numbers for steps without custom icons', () => {
    const simpleSteps = [
      { title: 'First' },
      { title: 'Second' },
    ];
    render(<Stepper steps={simpleSteps} activeStep={0} />);
    // Step numbers 1 and 2 should appear
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });
});
