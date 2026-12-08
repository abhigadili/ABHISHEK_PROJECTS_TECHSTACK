# P3.6: Table Component Consolidation Plan

**Date:** 2026-01-29
**Status:** Pending — not included in v2.0.0, target v2.1.0 or v3.0.0
**Type:** BREAKING CHANGE (component renames) or non-breaking (file moves + aliases)
**Risk:** High

---

## Problem Statement

Table functionality is spread across 3 independent directories with 11 component files totaling 7,791 lines of code. This creates confusion about which table to use, duplicates patterns, and increases maintenance burden.

---

## Current Structure

### Directory 1: `src/components/common/Table/` (1,867 lines)

| File | Component | Lines | Technology | Purpose |
|------|-----------|-------|------------|---------|
| Table.tsx | `Table<T>` | 974 | Custom + MUI base | Generic sortable/filterable table with pagination, selection, expansion |
| TableVariants.tsx | `CustomerTable`, `UserTable`, `TransactionTable`, `AnalyticsTable` | 893 | Wraps Table | Pre-built domain-specific table variants |
| index.ts | — | 27 | — | Exports |

### Directory 2: `src/components/common/DataTable/` (1,080 lines)

| File | Component | Lines | Technology | Purpose |
|------|-----------|-------|------------|---------|
| DataTable.tsx | `DataTable<T>` | 1,080 | MUI styled | Advanced filtering presets, quick filters, column visibility, density control, bulk actions, export |
| index.ts | — | 2 | — | Exports |

### Directory 3: `src/components/common/RcxTable/` (4,844 lines)

| File | Component | Lines | Technology | Purpose |
|------|-----------|-------|------------|---------|
| SimpleDataTable.tsx | `SimpleDataTable` | 375 | MUI X DataGridPro | Basic data grid with toolbar |
| AdvancedDataTable.tsx | `AdvancedDataTable` | 411 | MUI X DataGridPro | Advanced data grid with custom toolbar |
| AdvancedSelectableTable.tsx | `AdvancedSelectableDataTable` | 1,487 | MUI X DataGridPro | Feature-rich selectable data grid |
| CheckboxTable.tsx | `CheckboxTable` | 503 | MUI X DataGridPro | Table with checkbox selection |
| DetailsOnDemandTable.tsx | `DetailsOnDemandTable` | 560 | MUI X DataGridPro | Expandable row details |
| DragDropSortingTable.tsx | `DragDropSortingTable` | 464 | MUI X DataGridPro | Drag-and-drop column reordering |
| HierarchicalDataTable.tsx | `HierarchicalDataTable` | 390 | MUI X DataGridPro | Tree/hierarchical data |
| NestedDataTable.tsx | `NestedDataTable` | 654 | MUI X DataGridPro | Nested row expansion |
| index.ts | — | 13 | — | Exports + MUI X type re-exports |

**Grand Total: 11 components, 7,791 lines**

---

## Key Observations

### Architecture
- **Zero cross-dependencies** between the 3 directories
- Each directory is completely self-contained
- All RcxTable components use `@mui/x-data-grid-pro` as their foundation
- Table/ and DataTable/ use basic MUI components

### Technology Split
- **Custom + MUI base:** Table/, DataTable/
- **MUI X DataGridPro:** All of RcxTable/

### Overlap Assessment

| Feature | Table | DataTable | RcxTable |
|---------|-------|-----------|----------|
| Sorting | ✅ | ✅ | ✅ (built-in) |
| Filtering | ✅ | ✅ Advanced | ✅ (built-in) |
| Pagination | ✅ | ✅ | ✅ (built-in) |
| Selection | ✅ | ✅ Bulk | ✅ (Checkbox, Selectable) |
| Column visibility | — | ✅ | ✅ (toolbar) |
| Expandable rows | ✅ | ✅ | ✅ (Details, Nested) |
| Export | — | ✅ | ✅ (toolbar) |
| Drag & drop | — | — | ✅ (DragDrop) |
| Hierarchical | — | — | ✅ (Hierarchical) |
| Domain variants | ✅ | — | — |
| Real-time updates | ✅ | — | — |
| Density control | — | ✅ | — |

---

## Public API Exports

From `src/index.ts`:

```ts
export * from './components/common/DataTable';                          // DataTable + types
export * from './components/common/RcxTable';                          // 8 RcxTable components + types
export * from './components/common/Table';                             // Table + 4 variants + types
export * from './components/common/RcxTable/AdvancedSelectableTable'; // EnhancedColumnConfig type
export type { GridRowSelectionModel } from '@mui/x-data-grid-pro';   // MUI X type re-export
```

**All 13 exports (11 components + 2 type-only)** are part of the public API.

---

## Consumer Usage

**Low usage detected:**
- `src/pages/components/preview/DataPreview.tsx` — uses Table, DataTable
- `src/pages/patterns/DataDisplay.tsx` — uses AdvancedDataTable
- `src/pages/components/DataTables.tsx` — documentation page

---

## Proposed Consolidated Structure

### Option A: Single Directory with Clear Grouping (Recommended)

```
src/components/common/Table/
├── index.ts                         # All exports
├── Table.tsx                        # Base table (keep as-is)
├── TableVariants.tsx                # Domain variants (keep as-is)
├── DataTable.tsx                    # Advanced DataTable (move from DataTable/)
├── datagrid/
│   ├── SimpleDataGrid.tsx           # Renamed from SimpleDataTable
│   ├── AdvancedDataGrid.tsx         # Renamed from AdvancedDataTable
│   ├── SelectableDataGrid.tsx       # Renamed from AdvancedSelectableTable
│   ├── CheckboxDataGrid.tsx         # Renamed from CheckboxTable
│   ├── DetailsDataGrid.tsx          # Renamed from DetailsOnDemandTable
│   ├── DragDropDataGrid.tsx         # Renamed from DragDropSortingTable
│   ├── HierarchicalDataGrid.tsx     # Renamed from HierarchicalDataTable
│   └── NestedDataGrid.tsx           # Renamed from NestedDataTable
└── __tests__/
    └── ...
```

**Naming convention:**
- `Table` / `DataTable` — Custom implementations (basic MUI)
- `*DataGrid` — MUI X DataGridPro-based implementations

**Why this naming?**
- Clearly signals which components depend on MUI X Pro license
- Matches MUI's own naming convention (DataGrid vs Table)
- Reduces confusion about capabilities

### Option B: Flat Directory

```
src/components/common/Table/
├── index.ts
├── SimpleTable.tsx
├── DataTable.tsx
├── AdvancedDataTable.tsx
├── SelectableTable.tsx
├── CheckboxTable.tsx
├── DetailsTable.tsx
├── DragDropTable.tsx
├── HierarchicalTable.tsx
├── NestedTable.tsx
└── TableVariants.tsx
```

**Simpler but loses the technology distinction.**

---

## Recommendation: Option A

**Rationale:**
1. **Technology clarity:** `*DataGrid` suffix signals MUI X Pro dependency
2. **Grouping:** `datagrid/` subdirectory keeps Pro components together
3. **Backward compat path:** Can add aliases/re-exports from old paths
4. **Maintainability:** One directory to search, clear hierarchy

---

## Import Path Migration

### Current → Proposed Mapping

| Current Import | New Import |
|----------------|------------|
| `@lm-org/rds` → `Table` | `@lm-org/rds` → `Table` (unchanged) |
| `@lm-org/rds` → `CustomerTable` | `@lm-org/rds` → `CustomerTable` (unchanged) |
| `@lm-org/rds` → `DataTable` | `@lm-org/rds` → `DataTable` (unchanged) |
| `@lm-org/rds` → `SimpleDataTable` | `@lm-org/rds` → `SimpleDataGrid` (renamed) |
| `@lm-org/rds` → `AdvancedDataTable` | `@lm-org/rds` → `AdvancedDataGrid` (renamed) |
| `@lm-org/rds` → `AdvancedSelectableDataTable` | `@lm-org/rds` → `SelectableDataGrid` (renamed) |
| `@lm-org/rds` → `CheckboxTable` | `@lm-org/rds` → `CheckboxDataGrid` (renamed) |
| `@lm-org/rds` → `DetailsOnDemandTable` | `@lm-org/rds` → `DetailsDataGrid` (renamed) |
| `@lm-org/rds` → `DragDropSortingTable` | `@lm-org/rds` → `DragDropDataGrid` (renamed) |
| `@lm-org/rds` → `HierarchicalDataTable` | `@lm-org/rds` → `HierarchicalDataGrid` (renamed) |
| `@lm-org/rds` → `NestedDataTable` | `@lm-org/rds` → `NestedDataGrid` (renamed) |

**Key point:** All imports still come from `@lm-org/rds`. Only the component names change for DataGridPro-based ones. The internal file reorganization is invisible to consumers.

**Non-breaking option:** Keep old names as deprecated aliases:

```ts
// src/index.ts
export { SimpleDataGrid as SimpleDataTable } from './components/common/Table/datagrid/SimpleDataGrid';
// @deprecated Use SimpleDataGrid instead. Will be removed in v3.0.
```

---

## Migration Impact

### Internal Changes

| Scope | Count | Effort |
|-------|-------|--------|
| Files to move | 10 | Low (git mv) |
| Files to rename | 8 | Low |
| Component renames | 8 | Medium |
| Index.ts updates | 3 → 1 | Low |
| src/index.ts updates | 5 export lines | Low |
| Documentation pages | 2-3 | Medium |
| Test files | 10-15 | Medium |

**Estimated internal effort:** 4-6 hours

### Consumer Impact

**If using deprecated aliases (recommended for v2.0):**
- No immediate changes needed
- Deprecation warnings in IDE
- Full migration before v3.0

**If no aliases:**
- Search & replace component names
- Estimated: 15-30 minutes per consuming app

---

## Implementation Plan (for v2.1.0 or v3.0.0)

### Step 1: Create New Directory Structure
```bash
mkdir -p src/components/common/Table/datagrid
```

### Step 2: Move and Rename Files
```bash
# Move DataTable
git mv src/components/common/DataTable/DataTable.tsx src/components/common/Table/DataTable.tsx

# Move and rename RcxTable components
git mv src/components/common/RcxTable/SimpleDataTable.tsx src/components/common/Table/datagrid/SimpleDataGrid.tsx
git mv src/components/common/RcxTable/AdvancedDataTable.tsx src/components/common/Table/datagrid/AdvancedDataGrid.tsx
git mv src/components/common/RcxTable/AdvancedSelectableTable.tsx src/components/common/Table/datagrid/SelectableDataGrid.tsx
git mv src/components/common/RcxTable/CheckboxTable.tsx src/components/common/Table/datagrid/CheckboxDataGrid.tsx
git mv src/components/common/RcxTable/DetailsOnDemandTable.tsx src/components/common/Table/datagrid/DetailsDataGrid.tsx
git mv src/components/common/RcxTable/DragDropSortingTable.tsx src/components/common/Table/datagrid/DragDropDataGrid.tsx
git mv src/components/common/RcxTable/HierarchicalDataTable.tsx src/components/common/Table/datagrid/HierarchicalDataGrid.tsx
git mv src/components/common/RcxTable/NestedDataTable.tsx src/components/common/Table/datagrid/NestedDataGrid.tsx
```

### Step 3: Update Component Names
- Rename each component's export name inside the file
- Update internal references

### Step 4: Create Consolidated index.ts
```ts
// src/components/common/Table/index.ts

// Base tables
export * from './Table';
export * from './TableVariants';
export * from './DataTable';

// DataGrid Pro components
export * from './datagrid/SimpleDataGrid';
export * from './datagrid/AdvancedDataGrid';
export * from './datagrid/SelectableDataGrid';
export * from './datagrid/CheckboxDataGrid';
export * from './datagrid/DetailsDataGrid';
export * from './datagrid/DragDropDataGrid';
export * from './datagrid/HierarchicalDataGrid';
export * from './datagrid/NestedDataGrid';

// MUI X type re-exports
export type { GridColDef, GridRenderCellParams } from '@mui/x-data-grid-pro';
```

### Step 5: Update src/index.ts
```ts
// Replace 5 export lines with 1:
export * from './components/common/Table';

// Add deprecated aliases if desired
```

### Step 6: Remove Old Directories
```bash
rm -rf src/components/common/DataTable
rm -rf src/components/common/RcxTable
```

### Step 7: Update Documentation & Tests
- Update all import paths in docs pages
- Update all import paths in test files
- Update CLAUDE.md component reference
- Add migration guide

### Step 8: Release
- Major version bump (v2.0.0)
- Release notes with migration guide
- Codemod script for consumers

---

## Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|------------|
| Breaking consumer imports | High | Deprecated aliases in v2.0, remove in v3.0 |
| Missing file moves | Medium | Automated test suite catches missing imports |
| Component name confusion | Low | Clear naming convention (Table vs DataGrid) |
| MUI X license confusion | Low | DataGrid suffix signals Pro requirement |
| Test failures | Medium | Run full test suite after each step |

---

## Decision

**Status:** Pending — deferred past v2.0.0 (which shipped Tailwind `rds-` namespace prefix only). Target v2.1.0 or v3.0.0.

**Options:**
1. **v2.1.0 (non-breaking):** Move files, consolidate directories, keep old component names as deprecated aliases. No consumer impact.
2. **v3.0.0 (breaking):** Move files + rename DataGridPro components (`*Table` → `*DataGrid`). Requires consumer migration.

**When to execute:**
- When consuming apps have migrated to v2.0.0
- When team capacity allows the 4-6 hour effort

---

## References

### Component Inventory

| # | Component | Directory | Lines | Technology | Status |
|---|-----------|-----------|-------|------------|--------|
| 1 | Table | Table/ | 974 | Custom + MUI | Keep as-is |
| 2 | CustomerTable | Table/ | variant | Wraps Table | Keep as-is |
| 3 | UserTable | Table/ | variant | Wraps Table | Keep as-is |
| 4 | TransactionTable | Table/ | variant | Wraps Table | Keep as-is |
| 5 | AnalyticsTable | Table/ | variant | Wraps Table | Keep as-is |
| 6 | DataTable | DataTable/ | 1,080 | MUI styled | Move to Table/ |
| 7 | SimpleDataTable | RcxTable/ | 375 | DataGridPro | → SimpleDataGrid |
| 8 | AdvancedDataTable | RcxTable/ | 411 | DataGridPro | → AdvancedDataGrid |
| 9 | AdvancedSelectableDataTable | RcxTable/ | 1,487 | DataGridPro | → SelectableDataGrid |
| 10 | CheckboxTable | RcxTable/ | 503 | DataGridPro | → CheckboxDataGrid |
| 11 | DetailsOnDemandTable | RcxTable/ | 560 | DataGridPro | → DetailsDataGrid |
| 12 | DragDropSortingTable | RcxTable/ | 464 | DataGridPro | → DragDropDataGrid |
| 13 | HierarchicalDataTable | RcxTable/ | 390 | DataGridPro | → HierarchicalDataGrid |
| 14 | NestedDataTable | RcxTable/ | 654 | DataGridPro | → NestedDataGrid |

### Files
- Table directory: `src/components/common/Table/`
- DataTable directory: `src/components/common/DataTable/`
- RcxTable directory: `src/components/common/RcxTable/`
- Public exports: `src/index.ts`
