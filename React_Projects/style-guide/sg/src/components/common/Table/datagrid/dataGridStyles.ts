// Shared DataGrid sx style constants
// These are plain objects spread into the sx prop of DataGridPro components

export const baseDataGridStyles = {
  backgroundColor: "var(--md-sys-color-surface-container-lowest)",
  borderRadius: 1,
};

export const cellFocusStyles = {
  "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": {
    outline: "none",
  },
  "& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within": {
    outline: "none",
    border: "none",
  },
};

export const cellStyles = {
  "& .MuiDataGrid-cell": {
    backgroundColor: "var(--md-sys-color-surface-container-lowest)",
    alignItems: "center",
    display: "flex",
  },
};

export const columnHeaderStyles = {
  "& .MuiDataGrid-columnHeaders": {
    height: "48px !important",
    minHeight: "48px !important",
    maxHeight: "48px !important",
    borderTop: "1px solid var(--md-sys-color-outline-variant)",
    borderBottom: "1px solid var(--md-sys-color-outline-variant)",
  },
  "& .MuiDataGrid-columnHeader": {
    height: "48px !important",
    minHeight: "48px !important",
    maxHeight: "48px !important",
  },
};

export const cellPaddingStyles = {
  "& .MuiDataGrid-cell:first-of-type": {
    paddingLeft: 2,
  },
  "& .MuiDataGrid-cell:last-of-type": {
    paddingRight: 2,
  },
};

export const toolbarContainerStyles = (
  toolbarBgColor: string = "var(--md-sys-color-surface-container-lowest)"
) => ({
  "& .MuiDataGrid-toolbarContainer": {
    padding: { xs: 1, sm: 1.5, lg: 2 },
    minHeight: { xs: "auto", lg: "64px" },
    flexWrap: "wrap" as const,
    gap: 1,
    width: "100%",
    backgroundColor: "var(--md-sys-color-surface-container-lowest)",
    borderRadius: 1,
    "& .MuiDataGrid-toolbar": {
      width: "100%",
      padding: 2,
      "& .MuiToolbar-root": {
        backgroundColor: toolbarBgColor,
        padding: 2,
        minHeight: "auto",
        width: "100%",
      },
    },
  },
});

export const emptyStateStyles = (hasRows: boolean) => ({
  ...(!hasRows && {
    "& .MuiDataGrid-main": {
      height: "100px",
      minHeight: "100px",
      maxHeight: "100px",
      overflow: "hidden" as const,
    },
    "& .MuiDataGrid-virtualScroller": {
      minHeight: "100px",
      maxHeight: "100px",
    },
    "& .MuiDataGrid-overlayWrapperInner": {
      height: "100% !important",
    },
  }),
});
