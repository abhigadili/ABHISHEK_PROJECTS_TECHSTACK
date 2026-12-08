import React from 'react';
import { render, screen } from '../../../../test/test-utils';
import { Box } from '../Box';

describe('Box', () => {
  it('renders children content', () => {
    render(
      <Box>
        <span>Box content</span>
      </Box>
    );
    expect(screen.getByText('Box content')).toBeInTheDocument();
  });

  it('renders multiple children', () => {
    render(
      <Box>
        <p>First child</p>
        <p>Second child</p>
      </Box>
    );
    expect(screen.getByText('First child')).toBeInTheDocument();
    expect(screen.getByText('Second child')).toBeInTheDocument();
  });

  it('forwards className to the rendered element', () => {
    const { container } = render(
      <Box className="custom-box-class">Content</Box>
    );
    const root = container.firstChild as HTMLElement;
    expect(root.className).toContain('custom-box-class');
  });

  it('forwards arbitrary HTML attributes', () => {
    render(
      <Box data-testid="my-box" id="box-id" role="region">
        Content
      </Box>
    );
    const box = screen.getByTestId('my-box');
    expect(box).toHaveAttribute('id', 'box-id');
    expect(box).toHaveAttribute('role', 'region');
  });

  it('renders with an empty className without errors', () => {
    const { container } = render(<Box>Content</Box>);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('renders string content directly', () => {
    render(<Box data-testid="text-box">Plain text content</Box>);
    expect(screen.getByTestId('text-box')).toHaveTextContent('Plain text content');
  });
});
