import {
  Box,
  Tab as MuiTab,
  Tabs as MuiTabs,
} from "@mui/material";
import React from "react";

// Enhanced Tab Panel Component
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
  sx?: any;
}

export function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

// Custom styled tabs following M3 guidelines
export const StyledTabs = {
  primary: {
    borderBottom: 1,
    borderColor: "var(--md-sys-color-outline-variant)",
    "& .MuiTabs-indicator": {
      backgroundColor: "var(--md-sys-color-primary)",
      height: 3,
      borderRadius: "8px 8px 0 0",
    },
  },
  secondary: {
    backgroundColor: "var(--md-sys-color-surface-container-low)",
    borderRadius: 1,
    p: 0.5,
    "& .MuiTabs-indicator": {
      backgroundColor: "var(--md-sys-color-secondary-container)",
      height: "100%",
      borderRadius: 1,
      zIndex: 0,
    },
  },
  scrollable: {
    borderBottom: 1,
    borderColor: "var(--md-sys-color-outline-variant)",
    "& .MuiTabs-indicator": {
      backgroundColor: "var(--md-sys-color-primary)",
      height: 3,
    },
    "& .MuiTabs-scrollButtons": {
      color: "var(--md-sys-color-on-surface-variant)",
      "&.Mui-disabled": {
        color: "var(--md-sys-color-outline-variant)",
        opacity: 0.5,
      },
    },
  },
};

export const StyledTab = {
  primary: {
    textTransform: "none",
    fontWeight: 500,
    fontSize: "0.875rem",
    color: "var(--md-sys-color-on-surface-variant)",
    "&.Mui-selected": {
      color: "var(--md-sys-color-primary)",
      fontWeight: 600,
    },
    "&:hover": {
      color: "var(--md-sys-color-on-surface)",
      backgroundColor: "var(--md-sys-color-surface-container-highest)",
    },
  },
  secondary: {
    textTransform: "none",
    fontWeight: 500,
    fontSize: "0.875rem",
    color: "var(--md-sys-color-on-surface-variant)",
    borderRadius: 1,
    zIndex: 1,
    "&.Mui-selected": {
      color: "var(--md-sys-color-on-secondary-container)",
      fontWeight: 600,
    },
    "&:hover": {
      backgroundColor: "var(--md-sys-color-surface-container)",
    },
  },
};

// Re-export MUI components for convenience
export { MuiTab as Tab, MuiTabs as Tabs };
