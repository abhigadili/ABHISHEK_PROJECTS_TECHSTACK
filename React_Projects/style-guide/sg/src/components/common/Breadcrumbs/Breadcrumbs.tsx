import { Link, Breadcrumbs as MuiBreadcrumbs, Typography, Tooltip, styled } from '@mui/material';
import { ChevronRight, Home } from 'lucide-react';
import React from 'react';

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
  maxLabelWidth?: number; // custom max width for labels in pixels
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
  maxWidth: '150px', // Limit width for truncation
  '&:hover': {
    textDecoration: 'underline',
  },
  '& .breadcrumb-label': {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    minWidth: 0, // Allow flex child to shrink
  },
}));

// Helper component to wrap content with tooltip when truncated
const TruncatedLabel: React.FC<{ label: string; maxWidth?: number }> = ({ label, maxWidth = 150 }) => {
  const [isOverflowing, setIsOverflowing] = React.useState(false);
  const textRef = React.useRef<HTMLSpanElement>(null);

  React.useLayoutEffect(() => {
    const element = textRef.current;
    if (element) {
      setIsOverflowing(element.scrollWidth > element.clientWidth);
    }
  }, [label, maxWidth]);

  const content = (
    <span 
      ref={textRef}
      className="breadcrumb-label" 
      style={{ maxWidth: `${maxWidth}px` }}
    >
      {label}
    </span>
  );

  return isOverflowing ? (
    <Tooltip title={label} arrow placement="top">
      {content}
    </Tooltip>
  ) : content;
};

const StyledTypography = styled(Typography)<{ current?: boolean }>(({ theme, current }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  fontSize: '0.875rem',
  color: current
    ? 'var(--md-sys-color-on-surface)'
    : 'var(--md-sys-color-on-surface-variant)',
  fontWeight: current ? 500 : 400,
  maxWidth: current ? '150px' : '150px', // Consistent 150px width
  '& .breadcrumb-label': {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    minWidth: 0, // Allow flex child to shrink
  },
}));

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items,
  className,
  separator = <ChevronRight className="w-4 h-4" />,
  homeIcon = true,
  maxItems = 8, // default: show all, collapse if more than 8
  maxLabelWidth
}) => {
  // Collapsed/ellipsis variant logic
  let displayItems = items;
  let ellipsis = false;
  if (items.length > maxItems) {
    displayItems = [
      items[0],
      { label: '...', icon: <ChevronRight className="w-4 h-4" /> },
      ...items.slice(items.length - (maxItems - 2))
    ];
    ellipsis = true;
  }

  const customWidthStyle = maxLabelWidth ? {
    '& .MuiBreadcrumbs-li .breadcrumb-label': {
      maxWidth: `${maxLabelWidth}px`
    }
  } : undefined;

  return (
    <StyledBreadcrumbs
      separator={separator}
      aria-label="Breadcrumb"
      className={className}
      sx={customWidthStyle}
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
                style={{ fontSize: '0.875rem', maxWidth: maxLabelWidth ? `${maxLabelWidth}px` : '150px' }}
              >
                {showHomeIcon && <Home className="w-4 h-4 pr-1 rcx-breadcrumbs-icon" />}
                {item.icon && <span className="pr-1 rcx-breadcrumbs-icon">{item.icon}</span>}
                <TruncatedLabel label={item.label} maxWidth={maxLabelWidth || 150} />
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
                {showHomeIcon && <Home className="w-4 h-4 pr-1 rcx-breadcrumbs-icon" />}
                {item.icon && <span className="pr-1 rcx-breadcrumbs-icon">{item.icon}</span>}
                <TruncatedLabel label={item.label} maxWidth={maxLabelWidth || 150} />
              </StyledLink>
            );
          }
        } else if (isEllipsis) {
          return (
            <StyledTypography key={index} className="rcx-breadcrumbs-ellipsis" aria-hidden>
              {item.icon && <span className="pr-1 rcx-breadcrumbs-icon">{item.icon}</span>}
              <span className="breadcrumb-label">{item.label}</span>
            </StyledTypography>
          );
        } else {
          return (
            <StyledTypography key={index} current={isLast} aria-current={isLast ? 'page' : undefined} className={isLast ? 'rcx-breadcrumbs-current' : 'rcx-breadcrumbs-text'}>
              {showHomeIcon && <Home className="w-4 h-4 pr-1 rcx-breadcrumbs-icon" />}
              {item.icon && <span className="pr-1 rcx-breadcrumbs-icon">{item.icon}</span>}
              <TruncatedLabel label={item.label} maxWidth={maxLabelWidth || 150} />
            </StyledTypography>
          );}
        }
      )}
    </StyledBreadcrumbs>
  );
};