import React from 'react';
import { render } from '../../../../test/test-utils';
import { Icons } from '../Icons';
import { SvgIcon } from '@mui/material';

describe('Icons', () => {
  describe('rendering', () => {
    it('renders the provided icon component', () => {
      const { container } = render(<Icons icon={SvgIcon} />);

      const svgElement = container.querySelector('.MuiSvgIcon-root');
      expect(svgElement).toBeInTheDocument();
    });

    it('renders as an SVG element', () => {
      const { container } = render(<Icons icon={SvgIcon} />);

      const svgElement = container.querySelector('svg');
      expect(svgElement).toBeInTheDocument();
    });
  });

  describe('default styling', () => {
    it('applies the default RDS on-surface-variant text color class', () => {
      const { container } = render(<Icons icon={SvgIcon} />);

      const el = container.querySelector('.MuiSvgIcon-root') as HTMLElement;
      expect(el.getAttribute('class')).toMatch(/text-rds-on-surface-variant/);
    });
  });

  describe('className forwarding', () => {
    it('merges custom className with default classes', () => {
      const { container } = render(<Icons icon={SvgIcon} className="custom-icon" />);

      const el = container.querySelector('.MuiSvgIcon-root') as HTMLElement;
      const classes = el.getAttribute('class') || '';
      expect(classes).toMatch(/text-rds-on-surface-variant/);
      expect(classes).toMatch(/custom-icon/);
    });
  });

  describe('prop forwarding', () => {
    it('forwards titleAccess to the underlying SvgIcon', () => {
      const { container } = render(
        <Icons icon={SvgIcon} titleAccess="Info icon" />
      );

      const titleElement = container.querySelector('title');
      expect(titleElement?.textContent).toBe('Info icon');
    });

    it('forwards fontSize prop', () => {
      const { container } = render(
        <Icons icon={SvgIcon} fontSize="large" />
      );

      const el = container.querySelector('.MuiSvgIcon-root') as HTMLElement;
      expect(el.getAttribute('class')).toMatch(/MuiSvgIcon-fontSizeLarge/);
    });
  });

  describe('custom icon component', () => {
    it('renders a custom SvgIcon-based component', () => {
      const CustomIcon = (props: React.ComponentProps<typeof SvgIcon>) => (
        <SvgIcon {...props} data-testid="custom-svg">
          <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
        </SvgIcon>
      );

      const { container } = render(<Icons icon={CustomIcon} />);

      const svgElement = container.querySelector('.MuiSvgIcon-root');
      expect(svgElement).toBeInTheDocument();
      expect(svgElement?.querySelector('path')).toBeInTheDocument();
    });
  });
});
