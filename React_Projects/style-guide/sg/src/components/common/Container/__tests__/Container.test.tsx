import React from 'react';
import { render, screen } from '../../../../test/test-utils';
import { Container } from '../Container';

describe('Container', () => {
  it('renders children content', () => {
    render(
      <Container>
        <p>Container content</p>
      </Container>
    );
    expect(screen.getByText('Container content')).toBeInTheDocument();
  });

  it('applies maxWidth prop', () => {
    const { container } = render(
      <Container maxWidth="sm">
        <div>Small container</div>
      </Container>
    );
    const root = container.querySelector('.MuiContainer-root') as HTMLElement;
    expect(root).toHaveClass('MuiContainer-maxWidthSm');
  });

  it('applies different maxWidth values', () => {
    const { container: c1 } = render(
      <Container maxWidth="md">Medium</Container>
    );
    expect(c1.querySelector('.MuiContainer-maxWidthMd')).toBeInTheDocument();

    const { container: c2 } = render(
      <Container maxWidth="lg">Large</Container>
    );
    expect(c2.querySelector('.MuiContainer-maxWidthLg')).toBeInTheDocument();

    const { container: c3 } = render(
      <Container maxWidth="xl">Extra Large</Container>
    );
    expect(c3.querySelector('.MuiContainer-maxWidthXl')).toBeInTheDocument();
  });

  it('forwards className to the rendered element', () => {
    const { container } = render(
      <Container className="my-container">Content</Container>
    );
    const root = container.querySelector('.MuiContainer-root') as HTMLElement;
    expect(root.className).toContain('my-container');
  });

  it('forwards additional HTML attributes', () => {
    render(
      <Container data-testid="my-container" id="container-id">
        Content
      </Container>
    );
    const el = screen.getByTestId('my-container');
    expect(el).toHaveAttribute('id', 'container-id');
  });

  it('renders nested components as children', () => {
    render(
      <Container>
        <h1>Title</h1>
        <p>Paragraph text</p>
      </Container>
    );
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Paragraph text')).toBeInTheDocument();
  });
});
