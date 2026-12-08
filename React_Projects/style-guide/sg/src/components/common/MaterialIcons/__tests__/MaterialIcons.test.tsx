import React from 'react';
import { render } from '../../../../test/test-utils';
import { MaterialIcons } from '../MaterialIcons';
import { SvgIcon } from '@mui/material';

describe('MaterialIcons', () => {
  describe('rendering', () => {
    it('renders the provided icon component', () => {
      const { container } = render(<MaterialIcons icon={SvgIcon} />);

      const svgElement = container.querySelector('.MuiSvgIcon-root');
      expect(svgElement).toBeInTheDocument();
    });

    it('renders as an SVG element', () => {
      const { container } = render(<MaterialIcons icon={SvgIcon} />);

      const svgElement = container.querySelector('svg');
      expect(svgElement).toBeInTheDocument();
    });
  });

  describe('default styling', () => {
    it('applies the default RDS on-surface-variant text color class', () => {
      const { container } = render(<MaterialIcons icon={SvgIcon} />);

      const el = container.querySelector('.MuiSvgIcon-root') as HTMLElement;
      expect(el.getAttribute('class')).toMatch(/text-rds-on-surface-variant/);
    });
  });

  describe('className forwarding', () => {
    it('merges custom className with default classes', () => {
      const { container } = render(
        <MaterialIcons icon={SvgIcon} className="extra-class" />
      );

      const el = container.querySelector('.MuiSvgIcon-root') as HTMLElement;
      const classes = el.getAttribute('class') || '';
      expect(classes).toMatch(/text-rds-on-surface-variant/);
      expect(classes).toMatch(/extra-class/);
    });
  });

  describe('prop forwarding', () => {
    it('forwards titleAccess to the underlying SvgIcon', () => {
      const { container } = render(
        <MaterialIcons icon={SvgIcon} titleAccess="Settings icon" />
      );

      const titleElement = container.querySelector('title');
      expect(titleElement?.textContent).toBe('Settings icon');
    });

    it('forwards fontSize prop', () => {
      const { container } = render(
        <MaterialIcons icon={SvgIcon} fontSize="small" />
      );

      const el = container.querySelector('.MuiSvgIcon-root') as HTMLElement;
      expect(el.getAttribute('class')).toMatch(/MuiSvgIcon-fontSizeSmall/);
    });
  });

  describe('custom icon component', () => {
    it('renders a custom SvgIcon-based component with children', () => {
      const StarIcon = (props: React.ComponentProps<typeof SvgIcon>) => (
        <SvgIcon {...props}>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </SvgIcon>
      );

      const { container } = render(<MaterialIcons icon={StarIcon} />);

      const svgElement = container.querySelector('.MuiSvgIcon-root');
      expect(svgElement).toBeInTheDocument();
      expect(svgElement?.querySelector('path')).toBeInTheDocument();
    });
  });
});
