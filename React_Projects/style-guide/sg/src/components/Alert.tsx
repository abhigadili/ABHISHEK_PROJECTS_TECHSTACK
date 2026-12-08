import React from "react";

interface AlertProps {
  type?: "info" | "success" | "warning" | "error";
  children: React.ReactNode;
  className?: string;
}

export const Alert: React.FC<AlertProps> = ({
  type = "info",
  children,
  className = "",
}) => {
  const colors = {
    info: {
      bg: "bg-[--md-sys-color-info-container]",
      text: "text-[--md-sys-color-on-info-container]",
      border: "border-[--md-sys-color-info]",
    },
    success: {
      bg: "bg-[--md-sys-color-success-container]",
      text: "text-[--md-sys-color-on-success-container]",
      border: "border-[--md-sys-color-success]",
    },
    warning: {
      bg: "bg-[--md-sys-color-warning-container]",
      text: "text-[--md-sys-color-on-warning-container]",
      border: "border-[--md-sys-color-warning]",
    },
    error: {
      bg: "bg-[--md-sys-color-error-container]",
      text: "text-[--md-sys-color-on-error-container]",
      border: "border-[--md-sys-color-error]",
    },
  };

  return (
    <div
      className={`
      p-4 rounded-[4px] border
      ${colors[type].bg}
      ${colors[type].text}
      ${colors[type].border}
      ${className}
    `}
    >
      {children}
    </div>
  );
};
