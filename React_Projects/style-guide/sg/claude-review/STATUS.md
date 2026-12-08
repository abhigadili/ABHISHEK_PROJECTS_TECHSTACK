# RDS Project Status

**Date:** 2026-01-29
**Current Version:** 2.0.0
**Branch:** `claude-rewrite-unit-tests`

---

## Completed Work

### v2.0.0 Release

| Item | Status | Commit |
|------|--------|--------|
| Tailwind `rds-` namespace prefix (breaking change) | Done | `dafd18b` |
| Unit test rewrite | Done | `141ba52`, `c09e128` |
| E2E framework rewrite (Page Object Model) | Done | `35d0757` |

### v2.0.0 — E2E Framework Details

- Deleted 78 legacy E2E spec files scattered under `src/*/__tests__/e2e/`
- Created clean framework under `tests/e2e/`:
  - `utils/constants.ts` — app title, logo alt text, nav labels
  - `pages/base.page.ts` — base POM with `goto()`, `getTitle()`
  - `pages/app.page.ts` — app shell POM (sidebar, nav, logo, theme)
  - `fixtures/base.fixture.ts` — custom Playwright fixture (`appPage`)
  - `specs/app.spec.ts` — 7 smoke tests (all passing)
- Updated `playwright.config.ts` — `testDir: './tests/e2e'`, `testMatch: 'specs/**/*.spec.ts'`
- Updated `.husky/pre-push` — runs E2E smoke tests after unit tests

### Pre-v2.0.0 Cleanup (P2/P3 Phases)

All 13 items complete (100%):

| Phase | Items | Status |
|-------|-------|--------|
| Phase 1: Quick Wins | Remove console.logs, redundant code, moment.js, file naming | Done |
| Phase 2: Dependency Cleanup | Move docs deps, consolidate charting, fix MUI imports | Done |
| Phase 3: Tooling & Prevention | ESLint color rules, Tailwind safelist audit | Done |
| Phase 4: Documentation | AppSwitcherModal TODO, LoyaltyStatus decision | Done |
| Phase 5: Planning Docs | Tailwind namespace eval, Table consolidation plan | Done |

---

## Pending Items

### ~~P1 — Table Component Consolidation~~ (Done)

**Priority:** Medium
**Target:** v2.1.0 (non-breaking)
**Plan:** `claude-review/phase5-table-consolidation.md`
**Effort:** 4-6 hours
**Status:** ✅ Complete (2026-01-30)

Consolidated 11 table components (7,791 lines) from 3 directories into a single `Table/` directory with a `datagrid/` subdirectory. Renamed MUI X DataGridPro components with `*DataGrid` suffix.

**Implementation:**
- Moved DataTable from `DataTable/` to `Table/`
- Moved 8 RcxTable components to `Table/datagrid/` with new names
- Added deprecated aliases in `src/index.ts` for backward compatibility
- Updated all documentation and test files
- All tests passing (11 DataGrid tests)

### ~~P2 — LoyaltyStatus Component Removal~~ (Done)

Already removed in a prior cleanup. The `src/components/loyalty/` directory no longer exists and there are zero references to `LoyaltyStatus` in the codebase.

### P2 — Expand E2E Test Coverage

**Priority:** Medium
**Target:** Ongoing

Current E2E coverage is a smoke test (7 tests). Future specs to add:

- [ ] Component-level E2E tests (Button, TextField, Card, etc.)
- [ ] Theme switching (light/dark/system) verification
- [ ] Navigation deep-link tests (each top-level section loads correctly)
- [ ] Mobile responsive layout tests
- [ ] Search/command palette functionality
- [ ] Accessibility E2E checks (axe-core integration)

### ~~P3 — Merge Branch to `develop`~~ (Done)

**Priority:** High
**Target:** Immediate
**Status:** ✅ Complete

The `claude-rewrite-unit-tests` branch has been merged to `develop`:
- Unit test rewrite
- E2E framework rewrite
- Pre-push hook with E2E

### P4 — Fix Lint Errors

**Priority:** Medium
**Target:** Before merge to `develop`

Run `npm run lint:check` (zero warnings enforced) and fix all lint errors and warnings across the codebase.
