import React from 'react';
import { Breadcrumbs as MuiBreadcrumbs, Link, Typography, styled } from '@mui/material';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ReactNode;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement, MouseEvent>) => void;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
  separator?: React.ReactNode;
  homeIcon?: boolean;
  maxItems?: number; // for collapsed/ellipsis variant
}

const StyledBreadcrumbs = styled(MuiBreadcrumbs)(({ theme }) => ({
  '& .MuiBreadcrumbs-separator': {
    color: 'var(--md-sys-color-on-surface-variant)',
    margin: '0 8px',
    display: 'flex',
    alignItems: 'center',
  },
  '& .MuiBreadcrumbs-ol': {
    padding: 0,
    margin: 0,
    listStyle: 'none',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
}));

const StyledLink = styled(Link)(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  color: 'var(--md-sys-color-on-surface-variant)',
  textDecoration: 'none',
  fontSize: '0.875rem',
  transition: 'color 0.2s, text-decoration 0.2s',
  '&:hover': {
    textDecoration: 'underline',
  },
}));

const StyledTypography = styled(Typography)<{ current?: boolean }>(({ theme, current }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  fontSize: '0.875rem',
  color: current
    ? 'var(--md-sys-color-on-surface)'
    : 'var(--md-sys-color-on-surface-variant)',
  fontWeight: current ? 500 : 400,
}));

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items,
  className,
  separator = <ChevronRight className="h-4 w-4" />,
  homeIcon = true,
  maxItems = 8 // default: show all, collapse if more than 8
}) => {
  // Collapsed/ellipsis variant logic
  let displayItems = items;
  let ellipsis = false;
  if (items.length > maxItems) {
    displayItems = [
      items[0],
      { label: '...', icon: <ChevronRight className="h-4 w-4" /> },
      ...items.slice(items.length - (maxItems - 2))
    ];
    ellipsis = true;
  }

  return (
    <StyledBreadcrumbs
      separator={separator}
      aria-label="Breadcrumb"
      className={className}
    >
      {displayItems.map((item, index) => {
        const isLast = index === displayItems.length - 1;
        const isFirst = index === 0;
        const showHomeIcon = isFirst && homeIcon && !item.icon;
        const isEllipsis = item.label === '...';

        if ((item.href || item.onClick) && !isLast && !isEllipsis) {
          if (item.onClick) {
            // Render as button for onClick
            return (
              <button
                key={index}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  item.onClick && item.onClick(e);
                }}
                className="rcx-breadcrumbs-link bg-transparent border-none p-0 m-0 inline-flex items-center text-[--md-sys-color-on-surface-variant] hover:underline cursor-pointer"
                style={{ fontSize: '0.875rem' }}
              >
                {showHomeIcon && <Home className="h-4 w-4 pr-1 rcx-breadcrumbs-icon pr-1" />}
                {item.icon && <span className="rcx-breadcrumbs-icon pr-1">{item.icon}</span>}
                <span>{item.label}</span>
              </button>
            );
          } else {
            // Render as link
          return (
              <StyledLink
                key={index}
                href={item.href}
                underline="hover"
                aria-current={isLast ? 'page' : undefined}
                className="rcx-breadcrumbs-link"
              >
              {showHomeIcon && <Home className="h-4 w-4 pr-1 rcx-breadcrumbs-icon pr-1" />}
              {item.icon && <span className="rcx-breadcrumbs-icon pr-1">{item.icon}</span>}
              <span>{item.label}</span>
            </StyledLink>
          );
          }
        } else if (isEllipsis) {
          return (
            <StyledTypography key={index} className="rcx-breadcrumbs-ellipsis" aria-hidden>
              {item.icon && <span className="rcx-breadcrumbs-icon pr-1">{item.icon}</span>}
              <span>{item.label}</span>
            </StyledTypography>
          );
        } else {
          return (
            <StyledTypography key={index} current={isLast} aria-current={isLast ? 'page' : undefined} className={isLast ? 'rcx-breadcrumbs-current' : 'rcx-breadcrumbs-text'}>
              {showHomeIcon && <Home className="h-4 w-4 pr-1 rcx-breadcrumbs-icon pr-1" />}
              {item.icon && <span className="rcx-breadcrumbs-icon pr-1">{item.icon}</span>}
              <span>{item.label}</span>
            </StyledTypography>
          );
        }
      })}
    </StyledBreadcrumbs>
  );
};