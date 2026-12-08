import React from 'react';
import { render, screen } from '../../../../test/test-utils';
import {
  Typography,
  TypographyVariant,
  getTypographyClasses,
  getColorClasses,
  DisplayLarge,
  DisplayMedium,
  HeadlineLarge,
  HeadlineMedium,
  HeadlineSmall,
  TitleLarge,
  TitleMedium,
  TitleSmall,
  LabelLarge,
  LabelMedium,
  LabelSmall,
  BodyLarge,
  BodyMedium,
  BodySmall,
} from '../Typography';

describe('Typography', () => {
  describe('rendering', () => {
    it('renders text content', () => {
      render(<Typography variant="body-medium">Hello world</Typography>);
      expect(screen.getByText('Hello world')).toBeInTheDocument();
    });

    it('renders JSX children', () => {
      render(
        <Typography variant="body-medium">
          <strong>Bold text</strong> and regular text
        </Typography>
      );
      expect(screen.getByText('Bold text')).toBeInTheDocument();
      expect(screen.getByText(/and regular text/)).toBeInTheDocument();
    });

    it('renders numeric children', () => {
      render(<Typography variant="body-medium">{42}</Typography>);
      expect(screen.getByText('42')).toBeInTheDocument();
    });
  });

  describe('default element', () => {
    it('renders as a div by default', () => {
      render(<Typography variant="body-medium">Default div</Typography>);
      const el = screen.getByText('Default div');
      expect(el.tagName).toBe('DIV');
    });
  });

  describe('as prop (custom element type)', () => {
    it('renders as h1 when as="h1"', () => {
      render(<Typography variant="display-large" as="h1">Heading 1</Typography>);
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Heading 1');
    });

    it('renders as h2 when as="h2"', () => {
      render(<Typography variant="headline-large" as="h2">Heading 2</Typography>);
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Heading 2');
    });

    it('renders as p when as="p"', () => {
      render(<Typography variant="body-medium" as="p">Paragraph</Typography>);
      const el = screen.getByText('Paragraph');
      expect(el.tagName).toBe('P');
    });

    it('renders as span when as="span"', () => {
      render(<Typography variant="label-medium" as="span">Inline text</Typography>);
      const el = screen.getByText('Inline text');
      expect(el.tagName).toBe('SPAN');
    });
  });

  describe('className forwarding', () => {
    it('forwards a custom className to the rendered element', () => {
      render(
        <Typography variant="body-medium" className="extra-spacing">
          Styled text
        </Typography>
      );
      const el = screen.getByText('Styled text');
      expect(el).toHaveClass('extra-spacing');
    });

    it('preserves variant classes alongside custom className', () => {
      render(
        <Typography variant="title-large" className="my-class">
          Combined
        </Typography>
      );
      const el = screen.getByText('Combined');
      expect(el).toHaveClass('my-class');
      expect(el).toHaveClass('text-title-large');
      expect(el).toHaveClass('font-title');
    });
  });

  describe('variant classes', () => {
    const variantExpectations: Array<{
      variant: TypographyVariant;
      expectedTextClass: string;
      expectedFontClass: string;
    }> = [
      { variant: 'display-large', expectedTextClass: 'text-display-large', expectedFontClass: 'font-display' },
      { variant: 'display-medium', expectedTextClass: 'text-display-medium', expectedFontClass: 'font-display' },
      { variant: 'headline-large', expectedTextClass: 'text-headline-large', expectedFontClass: 'font-headline' },
      { variant: 'headline-medium', expectedTextClass: 'text-headline-medium', expectedFontClass: 'font-headline' },
      { variant: 'headline-small', expectedTextClass: 'text-headline-small', expectedFontClass: 'font-headline' },
      { variant: 'title-large', expectedTextClass: 'text-title-large', expectedFontClass: 'font-title' },
      { variant: 'title-medium', expectedTextClass: 'text-title-medium', expectedFontClass: 'font-title' },
      { variant: 'title-small', expectedTextClass: 'text-title-small', expectedFontClass: 'font-title' },
      { variant: 'label-large', expectedTextClass: 'text-label-large', expectedFontClass: 'font-label' },
      { variant: 'label-medium', expectedTextClass: 'text-label-medium', expectedFontClass: 'font-label' },
      { variant: 'label-small', expectedTextClass: 'text-label-small', expectedFontClass: 'font-label' },
      { variant: 'body-large', expectedTextClass: 'text-body-large', expectedFontClass: 'font-body' },
      { variant: 'body-medium', expectedTextClass: 'text-body-medium', expectedFontClass: 'font-body' },
      { variant: 'body-small', expectedTextClass: 'text-body-small', expectedFontClass: 'font-body' },
    ];

    it.each(variantExpectations)(
      'applies correct classes for $variant',
      ({ variant, expectedTextClass, expectedFontClass }) => {
        render(<Typography variant={variant}>{variant}</Typography>);
        const el = screen.getByText(variant);
        expect(el).toHaveClass(expectedTextClass);
        expect(el).toHaveClass(expectedFontClass);
      }
    );
  });

  describe('color prop', () => {
    it('applies default on-surface color when no color is specified', () => {
      render(<Typography variant="body-medium">Default color</Typography>);
      const el = screen.getByText('Default color');
      expect(el).toHaveClass('text-[--md-sys-color-on-surface]');
    });

    it('applies primary color class', () => {
      render(<Typography variant="body-medium" color="primary">Primary</Typography>);
      expect(screen.getByText('Primary')).toHaveClass('text-[--md-sys-color-primary]');
    });

    it('applies secondary color class', () => {
      render(<Typography variant="body-medium" color="secondary">Secondary</Typography>);
      expect(screen.getByText('Secondary')).toHaveClass('text-[--md-sys-color-secondary]');
    });

    it('applies on-surface-variant color class', () => {
      render(<Typography variant="body-medium" color="on-surface-variant">Variant</Typography>);
      expect(screen.getByText('Variant')).toHaveClass('text-[--md-sys-color-on-surface-variant]');
    });

    it('falls back to on-surface for invalid color', () => {
      render(<Typography variant="body-medium" color={'bogus' as any}>Fallback</Typography>);
      expect(screen.getByText('Fallback')).toHaveClass('text-[--md-sys-color-on-surface]');
    });
  });

  describe('getTypographyClasses utility', () => {
    it('returns Inter font and variant-specific classes', () => {
      const classes = getTypographyClasses('headline-large');
      expect(classes).toContain("font-['Inter']");
      expect(classes).toContain('text-headline-large');
      expect(classes).toContain('font-headline');
    });
  });

  describe('getColorClasses utility', () => {
    it('returns default on-surface class when called with undefined', () => {
      expect(getColorClasses(undefined)).toBe('text-[--md-sys-color-on-surface]');
    });

    it('returns correct class for a known color', () => {
      expect(getColorClasses('primary')).toBe('text-[--md-sys-color-primary]');
    });

    it('returns on-surface fallback for unknown color', () => {
      expect(getColorClasses('unknown')).toBe('text-[--md-sys-color-on-surface]');
    });
  });
});

describe('Typography convenience components', () => {
  const convenienceComponents = [
    { Component: DisplayLarge, name: 'DisplayLarge', textClass: 'text-display-large', fontClass: 'font-display' },
    { Component: DisplayMedium, name: 'DisplayMedium', textClass: 'text-display-medium', fontClass: 'font-display' },
    { Component: HeadlineLarge, name: 'HeadlineLarge', textClass: 'text-headline-large', fontClass: 'font-headline' },
    { Component: HeadlineMedium, name: 'HeadlineMedium', textClass: 'text-headline-medium', fontClass: 'font-headline' },
    { Component: HeadlineSmall, name: 'HeadlineSmall', textClass: 'text-headline-small', fontClass: 'font-headline' },
    { Component: TitleLarge, name: 'TitleLarge', textClass: 'text-title-large', fontClass: 'font-title' },
    { Component: TitleMedium, name: 'TitleMedium', textClass: 'text-title-medium', fontClass: 'font-title' },
    { Component: TitleSmall, name: 'TitleSmall', textClass: 'text-title-small', fontClass: 'font-title' },
    { Component: LabelLarge, name: 'LabelLarge', textClass: 'text-label-large', fontClass: 'font-label' },
    { Component: LabelMedium, name: 'LabelMedium', textClass: 'text-label-medium', fontClass: 'font-label' },
    { Component: LabelSmall, name: 'LabelSmall', textClass: 'text-label-small', fontClass: 'font-label' },
    { Component: BodyLarge, name: 'BodyLarge', textClass: 'text-body-large', fontClass: 'font-body' },
    { Component: BodyMedium, name: 'BodyMedium', textClass: 'text-body-medium', fontClass: 'font-body' },
    { Component: BodySmall, name: 'BodySmall', textClass: 'text-body-small', fontClass: 'font-body' },
  ];

  it.each(convenienceComponents)(
    '$name renders children with correct variant classes',
    ({ Component, name, textClass, fontClass }) => {
      render(<Component>{name} text</Component>);
      const el = screen.getByText(`${name} text`);
      expect(el).toBeInTheDocument();
      expect(el).toHaveClass(textClass);
      expect(el).toHaveClass(fontClass);
    }
  );

  it('convenience component forwards className', () => {
    render(<BodyMedium className="custom-class">Styled body</BodyMedium>);
    expect(screen.getByText('Styled body')).toHaveClass('custom-class');
  });

  it('convenience component forwards as prop', () => {
    render(<HeadlineLarge as="h1">Main heading</HeadlineLarge>);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Main heading');
  });

  it('convenience component forwards color prop', () => {
    render(<TitleMedium color="primary">Primary title</TitleMedium>);
    expect(screen.getByText('Primary title')).toHaveClass('text-[--md-sys-color-primary]');
  });
});
