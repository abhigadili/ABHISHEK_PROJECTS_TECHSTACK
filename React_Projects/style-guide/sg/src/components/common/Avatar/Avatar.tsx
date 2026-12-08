import {
  Avatar as MuiAvatar,
  type AvatarProps as MuiAvatarProps,
  styled,
} from "@mui/material";
import { User } from "lucide-react";
import React from "react";

export interface AvatarProps extends Omit<MuiAvatarProps, "variant"> {
  size?: "sm" | "md" | "lg";
  variant?: "circular" | "rounded" | "square";
  src?: string;
  alt?: string;
  fallback?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

interface StyledAvatarProps {
  $size: "sm" | "md" | "lg";
  $variant: "circular" | "rounded" | "square";
}

const StyledAvatar = styled(MuiAvatar, {
  shouldForwardProp: (prop) => prop !== "$size" && prop !== "$variant",
})<StyledAvatarProps>(({ $size, $variant }) => ({
  backgroundColor: "var(--md-sys-color-primary-container)",
  color: "var(--md-sys-color-on-primary-container)",
  ...($size === "sm" && {
    width: "2rem",
    height: "2rem",
    fontSize: "0.875rem",
  }),
  ...($size === "md" && {
    width: "2.5rem",
    height: "2.5rem",
    fontSize: "1rem",
  }),
  ...($size === "lg" && {
    width: "3rem",
    height: "3rem",
    fontSize: "1.25rem",
  }),
  ...($variant === "rounded" && {
    borderRadius: "4px",
  }),
  ...($variant === "square" && {
    borderRadius: 0,
  }),
}));

export const Avatar: React.FC<AvatarProps> = ({
  size = "md",
  variant = "circular",
  src,
  alt,
  fallback,
  className,
  children,
  ...props
}) => {
  const [imgError, setImgError] = React.useState(false);

  const handleError = () => {
    setImgError(true);
  };

  const renderFallback = () => {
    if (fallback) return fallback;
    return <User className="w-1/2 h-1/2" />;
  };

  return (
    <StyledAvatar
      src={imgError ? undefined : src}
      alt={alt || ""}
      className={className}
      onError={handleError}
      $size={size}
      $variant={variant}
      {...props}
    >
      {children ? children : imgError || !src ? renderFallback() : null}
    </StyledAvatar>
  );
};
