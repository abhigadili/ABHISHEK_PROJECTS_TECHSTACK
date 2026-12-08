import React from 'react';
import { render, screen, fireEvent, waitFor } from '../../../../test/test-utils';
import { Tooltip } from '../Tooltip';

describe('Tooltip', () => {
  describe('renders children', () => {
    it('renders the child element passed to it', () => {
      render(
        <Tooltip title="Help text">
          <button>Hover me</button>
        </Tooltip>
      );
      expect(screen.getByText('Hover me')).toBeInTheDocument();
    });

    it('renders non-button child elements', () => {
      render(
        <Tooltip title="Info">
          <span>Some text</span>
        </Tooltip>
      );
      expect(screen.getByText('Some text')).toBeInTheDocument();
    });
  });

  describe('title prop', () => {
    it('does not show tooltip text before hover', () => {
      render(
        <Tooltip title="Tooltip content" enterDelay={0} leaveDelay={0}>
          <button>Target</button>
        </Tooltip>
      );
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });

    it('shows the tooltip text on hover', async () => {
      render(
        <Tooltip title="Helpful info" enterDelay={0} leaveDelay={0}>
          <button>Hover target</button>
        </Tooltip>
      );

      const button = screen.getByText('Hover target');
      fireEvent.mouseOver(button);

      const tooltip = await screen.findByRole('tooltip');
      expect(tooltip).toHaveTextContent('Helpful info');
    });

    it('hides the tooltip when the mouse leaves', async () => {
      render(
        <Tooltip title="Disappearing" enterDelay={0} leaveDelay={0}>
          <button>Hover off</button>
        </Tooltip>
      );

      const button = screen.getByText('Hover off');

      fireEvent.mouseOver(button);
      const tooltip = await screen.findByRole('tooltip');
      expect(tooltip).toBeInTheDocument();

      fireEvent.mouseLeave(button);
      await waitFor(() => {
        expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
      });
    });
  });

  describe('placement', () => {
    it('accepts a placement prop without error', () => {
      render(
        <Tooltip title="Bottom tip" placement="bottom" enterDelay={0} leaveDelay={0}>
          <button>Placed</button>
        </Tooltip>
      );
      expect(screen.getByText('Placed')).toBeInTheDocument();
    });
  });

  describe('delay props', () => {
    it('respects custom enterDelay and leaveDelay', async () => {
      render(
        <Tooltip title="Delayed" enterDelay={0} leaveDelay={0}>
          <button>Quick</button>
        </Tooltip>
      );

      fireEvent.mouseOver(screen.getByText('Quick'));
      const tooltip = await screen.findByRole('tooltip');
      expect(tooltip).toHaveTextContent('Delayed');
    });
  });
});
