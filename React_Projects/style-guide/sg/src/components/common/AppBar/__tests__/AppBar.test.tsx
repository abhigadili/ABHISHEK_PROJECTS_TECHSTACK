import React from 'react';
import { render, screen } from '../../../../test/test-utils';
import { AppBar } from '../AppBar';

describe('AppBar', () => {
  it('renders children content', () => {
    render(
      <AppBar>
        <span>My App Title</span>
      </AppBar>
    );

    expect(screen.getByText('My App Title')).toBeInTheDocument();
  });

  it('renders as a banner landmark', () => {
    render(
      <AppBar>
        <span>Navigation</span>
      </AppBar>
    );

    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('places children inside the Toolbar', () => {
    render(
      <AppBar>
        <button>Menu</button>
      </AppBar>
    );

    const button = screen.getByRole('button', { name: 'Menu' });
    // The button's parent should be the MUI Toolbar
    expect(button.parentElement).toHaveClass('MuiToolbar-root');
  });

  it('forwards custom className to the root element', () => {
    const { container } = render(
      <AppBar className="my-custom-class">
        <span>Content</span>
      </AppBar>
    );

    const root = container.querySelector('.MuiAppBar-root') as HTMLElement;
    expect(root.className).toContain('my-custom-class');
  });

  it('applies default M3 styling classes', () => {
    const { container } = render(
      <AppBar>
        <span>Styled</span>
      </AppBar>
    );

    const root = container.querySelector('.MuiAppBar-root') as HTMLElement;
    expect(root.className).toContain('bg-rds-surface-container');
    expect(root.className).toContain('text-rds-on-surface');
    expect(root.className).toContain('shadow-lg');
  });

  it('forwards additional HTML and MUI props', () => {
    render(
      <AppBar data-testid="app-bar" position="fixed">
        <span>Props Test</span>
      </AppBar>
    );

    const appBar = screen.getByTestId('app-bar');
    expect(appBar).toBeInTheDocument();
  });

  it('renders multiple children elements', () => {
    render(
      <AppBar>
        <span>Logo</span>
        <nav>
          <a href="/home">Home</a>
          <a href="/about">About</a>
        </nav>
      </AppBar>
    );

    expect(screen.getByText('Logo')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('About')).toBeInTheDocument();
  });
});
