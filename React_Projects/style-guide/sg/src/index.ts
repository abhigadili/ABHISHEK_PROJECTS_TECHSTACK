// ThemeContext and Colors override
export * from './theme';

// Component Exports
export * from './components/common/Accordion';
export * from './components/common/Alert';
export * from './components/common/AppBar';
export * from './components/common/AppNav';
export * from './components/common/AppSwitcher';
export * from './components/common/AppWrapper';
export * from './components/common/Autocomplete';
export * from './components/common/Avatar';
export * from './components/common/Backdrop';
export * from './components/common/Badge';
export * from './components/common/Box';
export * from './components/common/Breadcrumbs';
export * from './components/common/Button';
export * from './components/common/ButtonGroup';
export * from './components/common/Card';
export * from './components/common/Checkbox';
export * from './components/common/Chip';
export * from './components/common/Container';
export * from './components/common/DataGrid';
export * from './components/common/DatePicker';
export * from './components/common/Dialog';
export * from './components/common/Divider';
export * from './components/common/Drawer';
export * from './components/common/Fab';
export * from './components/common/FormLabel';
export * from './components/common/Icons';
export * from './components/common/Link';
export * from './components/common/List';
export * from './components/common/MaterialIcons';
export * from './components/common/Menu';
export * from './components/common/Modal';
export * from './components/common/Pagination';
export * from './components/common/Paper';
export * from './components/common/ProgressIndicator';
export * from './components/common/Radio';
export * from './components/common/RadioGroup';
export * from './components/common/Rating';
export * from './components/common/SectionHeader';
export * from './components/common/Select';
export * from './components/common/Skeleton';
export * from './components/common/Slider';
export * from './components/common/Snackbar';
export * from './components/common/SpeedDial';
export * from './components/common/Stepper';
export * from './components/common/Switch';
export * from './components/common/Table';

// Deprecated aliases for backward compatibility (will be removed in v3.0.0)
// @deprecated Use SimpleDataGrid instead. Renamed to clarify MUI X DataGridPro dependency.
export { SimpleDataGrid as SimpleDataTable } from './components/common/Table';
// @deprecated Use AdvancedDataGrid instead. Renamed to clarify MUI X DataGridPro dependency.
export { AdvancedDataGrid as AdvancedDataTable } from './components/common/Table';
// @deprecated Use SelectableDataGrid instead. Renamed to clarify MUI X DataGridPro dependency.
export { SelectableDataGrid as AdvancedSelectableDataTable } from './components/common/Table';
// @deprecated Use CheckboxDataGrid instead. Renamed to clarify MUI X DataGridPro dependency.
export { CheckboxDataGrid as CheckboxTable } from './components/common/Table';
// @deprecated Use DetailsDataGrid instead. Renamed to clarify MUI X DataGridPro dependency.
export { DetailsDataGrid as DetailsOnDemandTable } from './components/common/Table';
// @deprecated Use DragDropDataGrid instead. Renamed to clarify MUI X DataGridPro dependency.
export { DragDropDataGrid as DragDropSortingTable } from './components/common/Table';
// @deprecated Use HierarchicalDataGrid instead. Renamed to clarify MUI X DataGridPro dependency.
export { HierarchicalDataGrid as HierarchicalDataTable } from './components/common/Table';
// @deprecated Use NestedDataGrid instead. Renamed to clarify MUI X DataGridPro dependency.
export { NestedDataGrid as NestedDataTable } from './components/common/Table';

export * from './components/common/Tabs';
export * from './components/common/TextField';
export * from './components/common/ToggleButton';
export * from './components/common/Tooltip';
export * from './components/common/TransferList';
export * from './components/common/TreeView';
export * from './components/common/Typography';
export * from './components/common/GlobalSearch';
export * from './components/common/Toast/Toast';

// MUI Re-exports for documentation and advanced usage
export { FormControl, InputLabel, OutlinedInput, InputAdornment } from '@mui/material';
// GridRowSelectionModel, GridColDef, GridRenderCellParams now exported via Table/index.ts