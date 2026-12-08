import React from 'react';
import { render, screen } from '../../../../test/test-utils';
import { Paper } from '../Paper';

describe('Paper', () => {
  it('renders children content', () => {
    render(
      <Paper>
        <p>Paper content</p>
      </Paper>
    );
    expect(screen.getByText('Paper content')).toBeInTheDocument();
  });

  it('applies elevation prop', () => {
    const { container } = render(
      <Paper elevation={4}>Elevated paper</Paper>
    );
    const root = container.querySelector('.MuiPaper-root') as HTMLElement;
    expect(root).toBeInTheDocument();
    expect(root).toHaveClass('MuiPaper-elevation4');
  });

  it('renders with default elevation (elevation 0 or 1)', () => {
    const { container } = render(
      <Paper>Default elevation</Paper>
    );
    const root = container.querySelector('.MuiPaper-root') as HTMLElement;
    expect(root).toBeInTheDocument();
  });

  it('forwards className to the rendered element', () => {
    const { container } = render(
      <Paper className="my-custom-class">Styled paper</Paper>
    );
    const root = container.querySelector('.MuiPaper-root') as HTMLElement;
    expect(root.className).toContain('my-custom-class');
  });

  it('applies RDS base styling classes', () => {
    const { container } = render(
      <Paper>Styled paper</Paper>
    );
    const root = container.querySelector('.MuiPaper-root') as HTMLElement;
    expect(root.className).toContain('text-rds-on-surface');
    expect(root.className).toContain('shadow-lg');
    expect(root.className).toContain('rounded-lg');
  });

  it('forwards additional HTML attributes', () => {
    render(
      <Paper data-testid="my-paper" id="paper-element">
        Content
      </Paper>
    );
    const paper = screen.getByTestId('my-paper');
    expect(paper).toHaveAttribute('id', 'paper-element');
  });

  it('renders nested components as children', () => {
    render(
      <Paper>
        <h2>Title</h2>
        <p>Description</p>
        <button>Action</button>
      </Paper>
    );
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument();
  });
});
