import {
  Card as MuiCard,
  CardContent as MuiCardContent,
  type CardContentProps as MuiCardContentProps,
  type CardHeaderProps as MuiCardHeaderProps,
  type CardProps as MuiCardProps,
  Typography,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import React from "react";

interface CardProps extends MuiCardProps {
  elevation?: 1 | 2 | 3;
}

const StyledCard = styled(MuiCard, {
  shouldForwardProp: (prop) => prop !== "$elevation",
})<{ $elevation?: 1 | 2 | 3 }>(({ theme, $elevation }) => ({
  backgroundColor: "var(--md-sys-color-surface-container-lowest)",
  borderRadius: "8px",
  border: $elevation ? "none" : "1px solid var(--md-sys-color-outline-variant)",
  boxShadow:
    $elevation === 1
      ? "var(--md-sys-elevation-1)"
      : $elevation === 2
      ? "var(--md-sys-elevation-2)"
      : $elevation === 3
      ? "var(--md-sys-elevation-3)"
      : "none",
}));

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, elevation, children, ...props }, ref) => {
    return (
      <StyledCard
        ref={ref}
        $elevation={elevation}
        elevation={elevation}
        className={className}
        {...props}
      >
        {children}
      </StyledCard>
    );
  }
);

Card.displayName = "Card";

interface CardHeaderProps
  extends Omit<MuiCardHeaderProps, "title" | "subheader"> {
  icon?: React.ReactNode;
}

const StyledCardHeader = styled("div")(() => ({
  padding: "1rem",
  borderBottom: "1px solid var(--md-sys-color-outline-variant)",
  minHeight: "56px",
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-start",
}));

export const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, icon, children, ...props }, ref) => {
    return (
      <StyledCardHeader ref={ref} className={className} {...props}>
        {icon && (
          <div className="w-12 h-12 rounded-[4px] bg-[--md-sys-color-primary-container] flex items-center justify-center mr-4">
            {icon}
          </div>
        )}
        {children}
      </StyledCardHeader>
    );
  }
);

CardHeader.displayName = "CardHeader";

const StyledCardTitle = styled(Typography)(() => ({
  fontSize: "1.25rem",
  fontWeight: 600,
  color: "var(--md-sys-color-on-surface)",
  lineHeight: "normal",
  marginBottom: "0.5rem",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
}));

export const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, children, ...props }, ref) => {
  return (
    <StyledCardTitle
      ref={ref}
      variant="h3"
      className={`text-title-large font-title ${className}`}
      {...props}
    >
      {children}
    </StyledCardTitle>
  );
});

CardTitle.displayName = "CardTitle";

const StyledCardDescription = styled(Typography)(() => ({
  color: "var(--md-sys-color-on-surface-variant)",
}));

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, children, ...props }, ref) => {
  return (
    <StyledCardDescription
      ref={ref}
      variant="body2"
      className={`text-body-medium font-body ${className}`}
      {...props}
    >
      {children}
    </StyledCardDescription>
  );
});

CardDescription.displayName = "CardDescription";

const StyledCardContent = styled(MuiCardContent)(() => ({
  padding: "1rem",
}));

export const CardContent = React.forwardRef<
  HTMLDivElement,
  MuiCardContentProps
>(({ className, children, ...props }, ref) => {
  return (
    <StyledCardContent ref={ref} className={className} {...props}>
      {children}
    </StyledCardContent>
  );
});

CardContent.displayName = "CardContent";

const StyledCardFooter = styled("div")(() => ({
  display: "flex",
  alignItems: "center",
  padding: "1rem",
  borderTop: "1px solid var(--md-sys-color-outline-variant)",
}));

export const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  return (
    <StyledCardFooter ref={ref} className={className} {...props}>
      {children}
    </StyledCardFooter>
  );
});

CardFooter.displayName = "CardFooter";
