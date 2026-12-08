import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { SpeedDial } from '../SpeedDial';

describe('SpeedDial', () => {
  const defaultActions = [
    { icon: <span data-testid="copy-icon">C</span>, name: 'Copy', onClick: jest.fn() },
    { icon: <span data-testid="save-icon">S</span>, name: 'Save', onClick: jest.fn() },
    { icon: <span data-testid="print-icon">P</span>, name: 'Print', onClick: jest.fn() },
  ];

  beforeEach(() => {
    defaultActions.forEach((action) => action.onClick.mockClear());
  });

  it('renders the main speed dial button', () => {
    render(
      <SpeedDial ariaLabel="actions menu" actions={defaultActions} />
    );
    expect(screen.getByLabelText('actions menu')).toBeInTheDocument();
  });

  it('renders action buttons when open', () => {
    render(
      <SpeedDial ariaLabel="actions menu" actions={defaultActions} open />
    );
    expect(screen.getByLabelText('Copy')).toBeInTheDocument();
    expect(screen.getByLabelText('Save')).toBeInTheDocument();
    expect(screen.getByLabelText('Print')).toBeInTheDocument();
  });

  it('renders action icons when open', () => {
    render(
      <SpeedDial ariaLabel="actions menu" actions={defaultActions} open />
    );
    expect(screen.getByTestId('copy-icon')).toBeInTheDocument();
    expect(screen.getByTestId('save-icon')).toBeInTheDocument();
    expect(screen.getByTestId('print-icon')).toBeInTheDocument();
  });

  it('calls the correct onClick handler when an action is clicked', () => {
    const copyHandler = jest.fn();
    const saveHandler = jest.fn();
    const actions = [
      { icon: <span>C</span>, name: 'Copy', onClick: copyHandler },
      { icon: <span>S</span>, name: 'Save', onClick: saveHandler },
    ];

    render(
      <SpeedDial ariaLabel="actions menu" actions={actions} open />
    );

    fireEvent.click(screen.getByLabelText('Copy'));
    expect(copyHandler).toHaveBeenCalledTimes(1);
    expect(saveHandler).not.toHaveBeenCalled();
  });

  it('renders each action with a tooltip title matching the action name', () => {
    render(
      <SpeedDial ariaLabel="actions menu" actions={defaultActions} open />
    );
    // SpeedDialAction uses tooltipTitle which becomes the aria-label
    defaultActions.forEach((action) => {
      expect(screen.getByLabelText(action.name)).toBeInTheDocument();
    });
  });

  it('forwards className to the rendered element', () => {
    const { container } = render(
      <SpeedDial
        ariaLabel="actions menu"
        actions={defaultActions}
        className="custom-speed-dial"
      />
    );
    const root = container.querySelector('.MuiSpeedDial-root') as HTMLElement;
    expect(root.className).toContain('custom-speed-dial');
  });

  it('renders with a single action', () => {
    const singleAction = [
      { icon: <span>A</span>, name: 'Only Action', onClick: jest.fn() },
    ];
    render(
      <SpeedDial ariaLabel="single action menu" actions={singleAction} open />
    );
    expect(screen.getByLabelText('Only Action')).toBeInTheDocument();
  });
});
