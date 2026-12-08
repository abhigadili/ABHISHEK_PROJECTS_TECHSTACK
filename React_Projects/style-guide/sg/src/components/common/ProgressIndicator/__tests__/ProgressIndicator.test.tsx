import React from 'react';
import { render, screen } from '../../../../test/test-utils';
import { ProgressIndicator } from '../ProgressIndicator';

describe('ProgressIndicator', () => {
  describe('linear type', () => {
    it('renders a linear progress bar by default', () => {
      const { container } = render(<ProgressIndicator />);

      const progressBar = container.querySelector('.MuiLinearProgress-root');
      expect(progressBar).toBeInTheDocument();
    });

    it('renders indeterminate linear progress when no value is provided', () => {
      const { container } = render(<ProgressIndicator type="linear" showLabel />);

      const progressBar = container.querySelector('.MuiLinearProgress-root');
      expect(progressBar).toBeInTheDocument();
      expect(screen.getByText('Loading...')).toBeInTheDocument();
    });

    it('renders determinate linear progress with a value', () => {
      const { container } = render(
        <ProgressIndicator type="linear" value={60} showLabel showPercentage />
      );

      const progressBar = container.querySelector('.MuiLinearProgress-root');
      expect(progressBar).toBeInTheDocument();
      expect(screen.getByText('60%')).toBeInTheDocument();
    });

    it('shows custom label when provided', () => {
      render(
        <ProgressIndicator type="linear" value={50} showLabel label="Uploading..." />
      );

      expect(screen.getByText('Uploading...')).toBeInTheDocument();
    });

    it('does not show percentage when showPercentage is false', () => {
      render(
        <ProgressIndicator type="linear" value={50} showLabel showPercentage={false} />
      );

      expect(screen.queryByText('50%')).not.toBeInTheDocument();
    });

    it('clamps value to 0-100 range', () => {
      render(
        <ProgressIndicator type="linear" value={150} showLabel showPercentage />
      );

      expect(screen.getByText('100%')).toBeInTheDocument();
    });
  });

  describe('circular type', () => {
    it('renders a circular progress indicator', () => {
      const { container } = render(<ProgressIndicator type="circular" />);

      const circularProgress = container.querySelector('.MuiCircularProgress-root');
      expect(circularProgress).toBeInTheDocument();
    });

    it('renders determinate circular progress with percentage label', () => {
      render(
        <ProgressIndicator type="circular" value={75} showLabel />
      );

      const labelText = screen.getByText('75%');
      expect(labelText).toBeInTheDocument();
    });

    it('renders indeterminate circular with loading label', () => {
      render(
        <ProgressIndicator type="circular" showLabel />
      );

      expect(screen.getByText('Loading...')).toBeInTheDocument();
    });

    it('applies size class for large size', () => {
      const { container } = render(
        <ProgressIndicator type="circular" value={50} size="lg" />
      );

      const circularProgress = container.querySelector('.MuiCircularProgress-root') as HTMLElement;
      expect(circularProgress.className).toMatch(/size-lg/);
    });

    it('applies size class for small size', () => {
      const { container } = render(
        <ProgressIndicator type="circular" value={50} size="sm" />
      );

      const circularProgress = container.querySelector('.MuiCircularProgress-root') as HTMLElement;
      expect(circularProgress.className).toMatch(/size-sm/);
    });
  });

  describe('points type', () => {
    it('renders points progress with value and max display', () => {
      render(
        <ProgressIndicator type="points" value={30} maxValue={100} />
      );

      expect(screen.getByText('30/100')).toBeInTheDocument();
    });

    it('shows default label "Current Points"', () => {
      render(
        <ProgressIndicator type="points" value={50} maxValue={200} />
      );

      expect(screen.getByText('Current Points')).toBeInTheDocument();
    });

    it('shows custom label when provided', () => {
      render(
        <ProgressIndicator type="points" value={50} maxValue={200} label="XP Progress" />
      );

      expect(screen.getByText('XP Progress')).toBeInTheDocument();
    });

    it('clamps value to maxValue and shows remaining text', () => {
      render(
        <ProgressIndicator type="points" value={120} maxValue={100} showRemaining />
      );

      expect(screen.getByText('100/100')).toBeInTheDocument();
      expect(screen.getByText(/0 points until next reward/)).toBeInTheDocument();
    });

    it('shows custom remaining text', () => {
      render(
        <ProgressIndicator
          type="points"
          value={40}
          maxValue={100}
          showRemaining
          remainingText="60 more points needed"
        />
      );

      expect(screen.getByText('60 more points needed')).toBeInTheDocument();
    });

    it('does not show remaining text when showRemaining is false', () => {
      render(
        <ProgressIndicator type="points" value={40} maxValue={100} showRemaining={false} />
      );

      expect(screen.queryByText(/points until next reward/)).not.toBeInTheDocument();
    });
  });

  describe('className forwarding', () => {
    it('applies custom className to linear progress container', () => {
      const { container } = render(
        <ProgressIndicator type="linear" className="my-progress" />
      );

      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper.className).toMatch(/my-progress/);
    });

    it('applies custom className to circular progress container', () => {
      const { container } = render(
        <ProgressIndicator type="circular" className="my-circular" />
      );

      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper.className).toMatch(/my-circular/);
    });

    it('applies custom className to points progress container', () => {
      const { container } = render(
        <ProgressIndicator type="points" value={10} maxValue={50} className="my-points" />
      );

      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper.className).toMatch(/my-points/);
    });
  });

  describe('size variants', () => {
    it('applies sm size class to linear progress', () => {
      const { container } = render(
        <ProgressIndicator type="linear" value={50} size="sm" />
      );

      const linearProgress = container.querySelector('.MuiLinearProgress-root') as HTMLElement;
      expect(linearProgress.className).toMatch(/size-sm/);
    });

    it('applies md size class to linear progress by default', () => {
      const { container } = render(
        <ProgressIndicator type="linear" value={50} />
      );

      const linearProgress = container.querySelector('.MuiLinearProgress-root') as HTMLElement;
      expect(linearProgress.className).toMatch(/size-md/);
    });

    it('applies lg size class to linear progress', () => {
      const { container } = render(
        <ProgressIndicator type="linear" value={50} size="lg" />
      );

      const linearProgress = container.querySelector('.MuiLinearProgress-root') as HTMLElement;
      expect(linearProgress.className).toMatch(/size-lg/);
    });
  });
});
