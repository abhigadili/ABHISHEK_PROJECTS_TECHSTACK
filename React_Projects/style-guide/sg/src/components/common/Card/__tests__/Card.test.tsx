import React from 'react';
import { render, screen } from '../../../../test/test-utils';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../Card';

describe('Card', () => {
  describe('rendering', () => {
    it('renders children content', () => {
      render(
        <Card>
          <p>Card body text</p>
        </Card>
      );
      expect(screen.getByText('Card body text')).toBeInTheDocument();
    });

    it('renders multiple children', () => {
      render(
        <Card>
          <p>First child</p>
          <p>Second child</p>
        </Card>
      );
      expect(screen.getByText('First child')).toBeInTheDocument();
      expect(screen.getByText('Second child')).toBeInTheDocument();
    });
  });

  describe('className forwarding', () => {
    it('forwards className to the rendered card element', () => {
      render(<Card className="my-custom-class" data-testid="card">Content</Card>);
      const card = screen.getByTestId('card');
      expect(card).toHaveClass('my-custom-class');
    });
  });

  describe('elevation prop', () => {
    it('renders without elevation by default (no MUI elevation class beyond default)', () => {
      const { container } = render(<Card>No elevation</Card>);
      const root = container.querySelector('.MuiCard-root') as HTMLElement;
      expect(root).toBeInTheDocument();
    });

    it('applies MUI elevation class when elevation is set to 1', () => {
      const { container } = render(<Card elevation={1}>Elevated</Card>);
      const root = container.querySelector('.MuiCard-root') as HTMLElement;
      expect(root.className).toMatch(/MuiPaper-elevation1/);
    });

    it('applies MUI elevation class when elevation is set to 2', () => {
      const { container } = render(<Card elevation={2}>Elevated</Card>);
      const root = container.querySelector('.MuiCard-root') as HTMLElement;
      expect(root.className).toMatch(/MuiPaper-elevation2/);
    });

    it('applies MUI elevation class when elevation is set to 3', () => {
      const { container } = render(<Card elevation={3}>Elevated</Card>);
      const root = container.querySelector('.MuiCard-root') as HTMLElement;
      expect(root.className).toMatch(/MuiPaper-elevation3/);
    });
  });

  describe('ref forwarding', () => {
    it('forwards ref to the underlying DOM element', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<Card ref={ref}>Ref test</Card>);
      expect(ref.current).toBeInstanceOf(HTMLElement);
    });
  });
});

describe('CardHeader', () => {
  it('renders children content', () => {
    render(<CardHeader>Header content</CardHeader>);
    expect(screen.getByText('Header content')).toBeInTheDocument();
  });

  it('renders icon when provided', () => {
    render(
      <CardHeader icon={<span data-testid="header-icon">Icon</span>}>
        Header with icon
      </CardHeader>
    );
    expect(screen.getByTestId('header-icon')).toBeInTheDocument();
    expect(screen.getByText('Header with icon')).toBeInTheDocument();
  });

  it('does not render icon container when icon is not provided', () => {
    const { container } = render(<CardHeader>No icon</CardHeader>);
    // The icon container has specific classes; it should not be present
    const iconContainer = container.querySelector('.w-12.h-12');
    expect(iconContainer).not.toBeInTheDocument();
  });

  it('forwards className', () => {
    const { container } = render(
      <CardHeader className="header-class">Header</CardHeader>
    );
    // The header is the root styled div
    expect(container.firstChild).toHaveClass('header-class');
  });
});

describe('CardTitle', () => {
  it('renders title text', () => {
    render(<CardTitle>My Title</CardTitle>);
    expect(screen.getByText('My Title')).toBeInTheDocument();
  });

  it('forwards className', () => {
    render(<CardTitle className="title-class">Title</CardTitle>);
    const title = screen.getByText('Title');
    expect(title).toHaveClass('title-class');
  });
});

describe('CardDescription', () => {
  it('renders description text', () => {
    render(<CardDescription>A description</CardDescription>);
    expect(screen.getByText('A description')).toBeInTheDocument();
  });

  it('forwards className', () => {
    render(<CardDescription className="desc-class">Desc</CardDescription>);
    const desc = screen.getByText('Desc');
    expect(desc).toHaveClass('desc-class');
  });
});

describe('CardContent', () => {
  it('renders children content', () => {
    render(<CardContent>Content area</CardContent>);
    expect(screen.getByText('Content area')).toBeInTheDocument();
  });

  it('forwards className', () => {
    const { container } = render(
      <CardContent className="content-class">Content</CardContent>
    );
    const contentRoot = container.querySelector('.MuiCardContent-root') as HTMLElement;
    expect(contentRoot).toHaveClass('content-class');
  });
});

describe('CardFooter', () => {
  it('renders children content', () => {
    render(
      <CardFooter>
        <button>Save</button>
      </CardFooter>
    );
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });

  it('forwards className', () => {
    const { container } = render(
      <CardFooter className="footer-class">Footer</CardFooter>
    );
    expect(container.firstChild).toHaveClass('footer-class');
  });
});

describe('Card with all subcomponents', () => {
  it('renders a complete card layout', () => {
    render(
      <Card>
        <CardHeader icon={<span data-testid="icon">I</span>}>
          <CardTitle>Card Title</CardTitle>
          <CardDescription>Card description text</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Main content goes here</p>
        </CardContent>
        <CardFooter>
          <button>Cancel</button>
          <button>Submit</button>
        </CardFooter>
      </Card>
    );

    expect(screen.getByTestId('icon')).toBeInTheDocument();
    expect(screen.getByText('Card Title')).toBeInTheDocument();
    expect(screen.getByText('Card description text')).toBeInTheDocument();
    expect(screen.getByText('Main content goes here')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument();
  });
});
