import CancelIcon from '@mui/icons-material/Cancel';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import FilterListIcon from '@mui/icons-material/FilterList';
import SearchIcon from '@mui/icons-material/Search';
import ViewColumnIcon from '@mui/icons-material/ViewColumn';
import { Box, Divider } from "@mui/material";
import Badge from '@mui/material/Badge';
import InputAdornment from '@mui/material/InputAdornment';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import { styled } from '@mui/material/styles';
import {
  ColumnsPanelTrigger,
  ExportCsv,
  ExportPrint,
  FilterPanelTrigger,
  QuickFilter,
  QuickFilterClear,
  QuickFilterControl,
  QuickFilterTrigger,
  Toolbar,
  ToolbarButton,
} from "@mui/x-data-grid-pro";
import React, { useState } from "react";

// Styled components for the custom toolbar
const StyledQuickFilter = styled(QuickFilter)({
  display: 'grid',
  alignItems: 'center',
});

const StyledToolbarButton = styled(ToolbarButton)<{ ownerState: { expanded: boolean } }>(
  ({ theme, ownerState }) => ({
    gridArea: '1 / 1',
    width: 'min-content',
    height: 'min-content',
    zIndex: 1,
    opacity: ownerState.expanded ? 0 : 1,
    pointerEvents: ownerState.expanded ? 'none' : 'auto',
    transition: theme.transitions.create(['opacity']),
  }),
);

const StyledTextField = styled(TextField)<{
  ownerState: { expanded: boolean };
}>(({ theme, ownerState }) => ({
  gridArea: '1 / 1',
  overflowX: 'clip',
  width: ownerState.expanded ? 260 : 'var(--trigger-width)',
  opacity: ownerState.expanded ? 1 : 0,
  transition: theme.transitions.create(['width', 'opacity']),
}));

interface DataGridToolbarProps {
  title: string;
  description?: string;
  showColumnFilters?: boolean;
}

export const DataGridToolbar: React.FC<DataGridToolbarProps> = ({ title, description, showColumnFilters = true }) => {
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const exportMenuTriggerRef = React.useRef<HTMLButtonElement>(null);

  return (
    <Box sx={{
      display: 'flex',
      flexDirection: { xs: 'column', lg: 'row' },
      alignItems: { xs: 'stretch', lg: 'center' },
      gap: { xs: 1, lg: 1 },
      width: '100%',
      minHeight: { xs: 'auto', lg: '64px' },
      maxWidth: '100%',
      boxSizing: 'border-box'
    }}>
      {/* Title and Description Section */}
      <Box sx={{
        flex: { xs: 'none', lg: 1 },
        minWidth: 0,
        width: { xs: '100%', lg: 'auto' },
        pt: 2,
        pl: 2,
        pr: { xs: 2, lg: 3 },
        pb: 1,
        textAlign: 'left',
        backgroundColor: 'transparent',
        borderRadius: 0,
        boxShadow: 'none',
        border: 'none',
        outline: 'none'
      }}>
        <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
          {title}
        </h3>
        {description && (
          <p
            className="text-xs text-[--md-sys-color-on-surface] mt-[2px] max-w-[500px] truncate text-ellipsis"
            title={description}
          >
            {description}
          </p>
        )}
      </Box>

      {/* Controls Section */}
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        justifyContent: { xs: 'flex-start', lg: 'flex-end' },
        width: { xs: '100%', lg: 'auto' },
        pt: 0,
        borderTop: 'none',
        borderColor: 'transparent',
        flexShrink: 0,
        ml: { xs: 0, lg: 'auto' },
        px: 0,
        m: 0
      }}>
        <Toolbar>
          {/* Columns Panel */}
          {showColumnFilters && (
            <Tooltip title="Columns">
              <ColumnsPanelTrigger render={<ToolbarButton />}>
                <ViewColumnIcon fontSize="small" />
              </ColumnsPanelTrigger>
            </Tooltip>
          )}

          {/* Filters Panel */}
          <Tooltip title="Filters">
            <FilterPanelTrigger
              render={(props, state) => (
                <ToolbarButton {...props} color="default">
                  <Badge badgeContent={state.filterCount} color="primary" variant="dot">
                    <FilterListIcon fontSize="small" />
                  </Badge>
                </ToolbarButton>
              )}
            />
          </Tooltip>

          <Divider
            orientation="vertical"
            variant="middle"
            flexItem
            sx={{
              mx: 0.5,
              display: { xs: 'none', sm: 'block' }
            }}
          />

          {/* Export Menu */}
          <Tooltip title="Export">
            <ToolbarButton
              ref={exportMenuTriggerRef}
              id="export-menu-trigger"
              aria-controls="export-menu"
              aria-haspopup="true"
              aria-expanded={exportMenuOpen ? 'true' : undefined}
              onClick={() => setExportMenuOpen(true)}
            >
              <FileDownloadIcon fontSize="small" />
            </ToolbarButton>
          </Tooltip>

          <Menu
            id="export-menu"
            anchorEl={exportMenuTriggerRef.current}
            open={exportMenuOpen}
            onClose={() => setExportMenuOpen(false)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            slotProps={{
              list: {
                'aria-labelledby': 'export-menu-trigger',
              },
            }}
          >
            <ExportPrint render={<MenuItem />} onClick={() => setExportMenuOpen(false)}>
              Print
            </ExportPrint>
            <ExportCsv render={<MenuItem />} onClick={() => setExportMenuOpen(false)}>
              Download as CSV
            </ExportCsv>
          </Menu>

          {/* Quick Filter Search */}
          <StyledQuickFilter>
            <QuickFilterTrigger
              render={(triggerProps, state) => (
                <Tooltip title="Search" enterDelay={0}>
                  <StyledToolbarButton
                    {...triggerProps}
                    ownerState={{ expanded: state.expanded }}
                    color="default"
                    aria-disabled={state.expanded}
                  >
                    <SearchIcon fontSize="small" />
                  </StyledToolbarButton>
                </Tooltip>
              )}
            />
            <QuickFilterControl
              render={({ ref, ...controlProps }, state) => (
                <StyledTextField
                  {...controlProps}
                  ownerState={{ expanded: state.expanded }}
                  inputRef={ref}
                  aria-label="Search"
                  placeholder="Search..."
                  size="small"
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon fontSize="small" />
                        </InputAdornment>
                      ),
                      endAdornment: state.value ? (
                        <InputAdornment position="end">
                          <QuickFilterClear
                            edge="end"
                            size="small"
                            aria-label="Clear search"
                            material={{ sx: { marginRight: -0.75 } }}
                          >
                            <CancelIcon fontSize="small" />
                          </QuickFilterClear>
                        </InputAdornment>
                      ) : null,
                      ...controlProps.slotProps?.input,
                    },
                    ...controlProps.slotProps,
                  }}
                />
              )}
            />
          </StyledQuickFilter>
        </Toolbar>
      </Box>
    </Box>
  );
};
