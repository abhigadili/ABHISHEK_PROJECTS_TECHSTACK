# Changelog

All notable changes to the ReactorCX Design System (RDS) will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## Commit Message Format

This project uses [Conventional Commits](https://www.conventionalcommits.org/) for automated changelog generation.

Format: `<type>(<scope>): <subject>`

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`

### [2.0.2](https://github.com/reactorcx/rcx-style-guide/compare/v2.0.1...v2.0.2) (2026-01-30)


### ✨ Features

* **datatables:** fix the folder structure for data tables and grids ([7d8b16e](https://github.com/reactorcx/rcx-style-guide/commit/7d8b16ededf8937087e825fe51b33e364f1b1f03))
* **dialog:** closeOnBackdropClick functionality implemented ([770e9b8](https://github.com/reactorcx/rcx-style-guide/commit/770e9b8e2cc789be9a67c75f55038b601bc950bb))


### ♻️ Code Refactoring

* **datatable:** refactored the no rows sx logic in all datatables ([aa8ba2b](https://github.com/reactorcx/rcx-style-guide/commit/aa8ba2b994aa53d4fce8c9e4970fa8641fcfb33b))
* **datatables:** extract shared toolbar, pagination, and styles from 8 DataGrid components ([4027f61](https://github.com/reactorcx/rcx-style-guide/commit/4027f61f8a32b631f7cc033cbd48725e6401ec36))


### 🐛 Bug Fixes

* address PR [#131](https://github.com/reactorcx/rcx-style-guide/issues/131) review feedback ([1176060](https://github.com/reactorcx/rcx-style-guide/commit/1176060f94db78525cfb209f3fae3b774eac0931))
* **conflicts:** merge develop into PR [#131](https://github.com/reactorcx/rcx-style-guide/issues/131) branch ([1c56470](https://github.com/reactorcx/rcx-style-guide/commit/1c564708026e05807aa961ff89412ebb5f8585ca))
* **conflicts:** resolved conflicts ([905d158](https://github.com/reactorcx/rcx-style-guide/commit/905d1582586aef2a8f4ec9f3811fd1ac6b584f13))
* **datatable:** Fixed No Rows message padding issues & overlap border issue for child table ([37db64c](https://github.com/reactorcx/rcx-style-guide/commit/37db64cb72aca3e30a6e87eafc47af09b2c95f54))
* **datepicker:** fixed datepicker width issue ([707ad1f](https://github.com/reactorcx/rcx-style-guide/commit/707ad1f91571c04de7f5037cb42c79e903f4caf2))
* **dialog:** Dialog page examples are added for closeOnBackdropClick ([248372d](https://github.com/reactorcx/rcx-style-guide/commit/248372d1756bf722520402891af865e5fab2c8a9))

### [2.0.1](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.31...v2.0.1) (2026-01-30)


### ⚠ BREAKING CHANGES

* All Tailwind color utility classes have been renamed
with an `rds-` prefix to prevent collisions with consuming apps.
This is a major version release that requires updating all `rds-`
prefixed class names in consuming applications.

Examples of required changes:
- `bg-primary` → `bg-rds-primary`
- `text-on-surface` → `text-rds-on-surface`
- `border-outline-variant` → `border-rds-outline-variant`
- `hover:bg-primary-hover` → `hover:bg-rds-primary-hover`

Additional changes:
- Add explanatory comment to tailwind.config.js
- Fix FAB, icon button, and warning button color specificity
- Add border/shadow to Autocomplete dropdown
- Fix modal title/content padding alignment
- Remove rounded corners from Drawer
- Fix filter icon size consistency in DataTable
- Add missing warning hover/pressed CSS variables
- Disable MUI ripple effect globally via theme

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>

### ✨ Features

* rename Tailwind color utilities with `rds-` namespace prefix ([dafd18b](https://github.com/reactorcx/rcx-style-guide/commit/dafd18b9cd79a67a61e1c21a05ddadf720e99e9c))

## [2.0.0](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.31...v2.0.0) (2026-01-29)


### ⚠️ BREAKING CHANGES

* **tailwind:** All RDS color utility classes now use the `rds-` namespace prefix to avoid collisions when consuming apps merge the library's Tailwind config with their own. For example, `bg-primary` is now `bg-rds-primary`, `text-on-surface` is now `text-rds-on-surface`. ([dafd18b](https://github.com/reactorcx/rcx-style-guide/commit/dafd18b))


### ✅ Tests

* **unit:** rewrite unit tests with improved structure and coverage ([141ba52](https://github.com/reactorcx/rcx-style-guide/commit/141ba52))
* **unit:** update unit tests ([c09e128](https://github.com/reactorcx/rcx-style-guide/commit/c09e128))
* **e2e:** rewrite E2E framework with Page Object Model pattern and smoke tests ([35d0757](https://github.com/reactorcx/rcx-style-guide/commit/35d0757))

### [1.1.31](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.30...v1.1.31) (2026-01-29)


### 💄 Styles

* **tables:** standardize font sizes across all table components ([a1f0bdb](https://github.com/reactorcx/rcx-style-guide/commit/a1f0bdbdb2cd7e597182fd018fe40457e228e5ed))


### 🐛 Bug Fixes

* **datagrid:** remove cell focus outline overflow on row selection ([07b9875](https://github.com/reactorcx/rcx-style-guide/commit/07b9875c263a8fa45551c676a3052d55b4cf7737))


### 📚 Documentation

* **changelog:** add table font standardization and DataGrid outline fix entries ([9c0ef6a](https://github.com/reactorcx/rcx-style-guide/commit/9c0ef6a5e0337db9334d90f4780d48c0235ae88f))

### [1.1.30](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.29...v1.1.30) (2026-01-29)


### 🏗️ Build System

* **deps): upgrade React, MUI, Tailwind + style(appnav:** active nav bg only ([#127](https://github.com/reactorcx/rcx-style-guide/issues/127)) ([d88b7c6](https://github.com/reactorcx/rcx-style-guide/commit/d88b7c67e20e42f8dfff42ead51daede21b44a57))

### [1.1.28](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.27...v1.1.28) (2026-01-21)


### ✨ Features

* **navigation:** enhance search and add visibility controls ([61d3278](https://github.com/reactorcx/rcx-style-guide/commit/61d32782fdef51b4dfc6cb1e3e64c6025feebd24))
  * Add enhanced search functionality to AppNav with highlighting, results count, and clear button
  * Add hideNotifications and hideUserMenu props to AppWrapper for visibility control
  * Update Navigation patterns page to show search by default
  * Update AppWrapper demo page with new props documentation


### 🐛 Bug Fixes

* **select:** Fix dropdown positioning at 150% zoom to prevent viewport overflow ([61d3278](https://github.com/reactorcx/rcx-style-guide/commit/61d32782fdef51b4dfc6cb1e3e64c6025feebd24))

### [1.1.27](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.26...v1.1.27) (2026-01-20)


### ✨ Features

* **ai-code-gen:** Add a code generator ([43a2ae1](https://github.com/reactorcx/rcx-style-guide/commit/43a2ae188952fce9e21fcebe370eda1c6315ca81))
* **codegen:** add code generator ([85c9258](https://github.com/reactorcx/rcx-style-guide/commit/85c9258b4c2179cf14b3b77bfefbc15d68093944))
* enhance UI components with typography and UX improvements ([7db9883](https://github.com/reactorcx/rcx-style-guide/commit/7db9883e92ffcd39287404aae7ca187bade24e2a))
* **mcp:** Add playwright mcp server ([8f37b82](https://github.com/reactorcx/rcx-style-guide/commit/8f37b825386cd0839775a5c671002fb954d71b8d))

### [1.1.26](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.25...v1.1.26) (2026-01-02)


### 🐛 Bug Fixes

* **appnav:** side nav transition fix ([2351528](https://github.com/reactorcx/rcx-style-guide/commit/23515288506a66c24b74224f2ff84619e60a74be))

### [1.1.25](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.24...v1.1.25) (2026-01-02)


### 🐛 Bug Fixes

* **appnav:** removed highlighting dashboard if path is not matched ([5e3b6f9](https://github.com/reactorcx/rcx-style-guide/commit/5e3b6f9f60f5a617c4a0ef5f493f1036935449f5))

### [1.1.24](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.23...v1.1.24) (2026-01-02)


### 🐛 Bug Fixes

* **appnav:** width fix ([39eb73a](https://github.com/reactorcx/rcx-style-guide/commit/39eb73a361d94cf14f477c35d6e383bd6b7b4715))

### [1.1.23](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.22...v1.1.23) (2025-12-22)


### 🐛 Bug Fixes

* **appnav:** Fix the width and border of appNav ([370f896](https://github.com/reactorcx/rcx-style-guide/commit/370f8961caa993f5d9c8cd1b47147b17599f7af4))

### [1.1.22](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.21...v1.1.22) (2025-12-22)


### 🐛 Bug Fixes

* **datatable:** hosting partner and no results found display fix ([2dc269b](https://github.com/reactorcx/rcx-style-guide/commit/2dc269b8e4524ef5b50906f803dcb854ffdac9d1))

### [1.1.21](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.20...v1.1.21) (2025-12-22)


### 📚 Documentation

* **ai:** Update the Claude.md ([76d83be](https://github.com/reactorcx/rcx-style-guide/commit/76d83be78c0d2a4dcf05310ab71ac7f113b07c08))


### 💄 Styles

* **appnav:** use full width for app nav ([0f9f9f0](https://github.com/reactorcx/rcx-style-guide/commit/0f9f9f0f8827c001856c3cf679191172ec545a08))


### 🐛 Bug Fixes

* **appnav:** update appnav colors ([849fe0a](https://github.com/reactorcx/rcx-style-guide/commit/849fe0aa9fb55cf66649e02974a1e83d63bdac81))

### [1.1.20](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.19...v1.1.20) (2025-12-22)

### [1.1.19](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.18...v1.1.19) (2025-12-19)

### [1.1.18](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.17...v1.1.18) (2025-12-18)

### [1.1.17](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.16...v1.1.17) (2025-12-18)

### [1.1.16](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.15...v1.1.16) (2025-12-18)


### 🐛 Bug Fixes

* **dynamictable:** nested table space fix ([1986095](https://github.com/reactorcx/rcx-style-guide/commit/1986095d13e3bf8eb78d6bc582b678f94724908f))
* **dynamictable:** no results found font style fix ([45e6c17](https://github.com/reactorcx/rcx-style-guide/commit/45e6c17fe184c47361443f89683d818670adc09e))
* **nesteddatatable:** nested table toggle button ui fix ([144d626](https://github.com/reactorcx/rcx-style-guide/commit/144d62603d475a313324aad3730d761c722631dd))
* **package:** version update fix for build failure ([34893fd](https://github.com/reactorcx/rcx-style-guide/commit/34893fd9f9ffae3c694bd80b3c44e3194ceec153))


### ✨ Features

* **ui:** enhance AppWrapper, Select, and Drawer components ([d35839f](https://github.com/reactorcx/rcx-style-guide/commit/d35839fa92a639e93f91e3821b66319994dd793a))

### [1.1.15](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.14...v1.1.15) (2025-12-11)


### ✨ Features

* **ann-nav:** Update npm token and modify the appnav ([01df985](https://github.com/reactorcx/rcx-style-guide/commit/01df985db54b012c2d1d9062501711aef33a1559))
* **appnav:** Update side nav and npmrc token in my-app zip ([9a6acd3](https://github.com/reactorcx/rcx-style-guide/commit/9a6acd3251ec99104b025b25696545c58a8466d4))

### [1.1.14](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.13...v1.1.14) (2025-12-10)

### [1.1.13](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.12...v1.1.13) (2025-12-10)

### [1.1.12](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.11...v1.1.12) (2025-12-10)

### [1.1.11](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.10...v1.1.11) (2025-12-10)


### 📚 Documentation

* **datatables:** DataTable Example is updated for AdvancedSelectableDataTable rowSelectionModel ([ec76a7c](https://github.com/reactorcx/rcx-style-guide/commit/ec76a7cc51b30186736ee6d927b0db06b599a5cf))


### 🐛 Bug Fixes

* **advanced-selectable-table:** UIUX-1114 Selected checkboxes are cleared when switching ([2248160](https://github.com/reactorcx/rcx-style-guide/commit/224816056a118c836b6354b2ff65d6148579515c))
* **data-table:** uiux-970 header and body are not in sync when scrolling ([0405d2d](https://github.com/reactorcx/rcx-style-guide/commit/0405d2d8e08eb0a56f2193ef7d96318d2e6589ce))
* **datatable:** uiux-1017 using MUI tooltip and max-width of 400px ([1b40f7f](https://github.com/reactorcx/rcx-style-guide/commit/1b40f7f309ae25ce032bdca5f99f75ed50f589d6))
* **datatable:** uiux-1017 using MUI tooltip and max-width of 400px ([41f5918](https://github.com/reactorcx/rcx-style-guide/commit/41f5918002923b9dd3804d9f0a7bbc5555fe3968))
* **datatable:** width issue fixed for advancedselectabletable ([4f75466](https://github.com/reactorcx/rcx-style-guide/commit/4f754662e5c0b34ec76945c784fafd9e2f741cd8))
* **table:** uiux-948 and uiux-950 ([18fac8e](https://github.com/reactorcx/rcx-style-guide/commit/18fac8e7df5eb2bf1c5a636e31f7bdebe00e907d))

### [1.1.10](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.9...v1.1.10) (2025-12-08)


### 🐛 Bug Fixes

* **advanced-selectable-table:** UIUX-1114 Selected checkboxes are cleared when switching ([91bd1da](https://github.com/reactorcx/rcx-style-guide/commit/91bd1dac6d9582dc85d8d57bf108bb26946c1695))

### [1.1.9](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.8...v1.1.9) (2025-12-08)


### 🐛 Bug Fixes

* **breadcrumb:** uiux 1034 added tooltip when text is truncated ([e0b765b](https://github.com/reactorcx/rcx-style-guide/commit/e0b765ba7a208c034c1622274671310f49ec0cd9))
* **datatable:** uiux-1050  added missing hosting partner ([5836e9b](https://github.com/reactorcx/rcx-style-guide/commit/5836e9b062ab01628b716aa8bcbd2e1fdbb39250))
* **date-time-picker:** uiux 1019 required and errormessage update ([fa4e7d1](https://github.com/reactorcx/rcx-style-guide/commit/fa4e7d18aefeac834a288ff64a12fb44fa056c68))
* **select:** uiux-1036 dropdown options should display in asc order ([1512d21](https://github.com/reactorcx/rcx-style-guide/commit/1512d214cdeae840527f576b6c9e4b50b8490171))

### [1.1.8](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.7...v1.1.8) (2025-12-03)


### 🐛 Bug Fixes

* **advancedselectabletable:** uiux-930, uiux-950, uiux-1002 ([94980f6](https://github.com/reactorcx/rcx-style-guide/commit/94980f687e3a29f66eba0578623dc7b7aa4fd971))
* **components:** table header styling, card ellipsis, select autocomplete, and page navigation ([89c9683](https://github.com/reactorcx/rcx-style-guide/commit/89c96833a7e88cecfbe479f640293e65cf8de1d3))

### [1.1.7](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.6...v1.1.7) (2025-12-03)


### 🐛 Bug Fixes

* **breadcrumb:** uiux-964 added maxwidth for label truncation ([0976f5c](https://github.com/reactorcx/rcx-style-guide/commit/0976f5ce380afba550d3d4314c95d1d552af98e9))
* **dialog:** uiux-1009 width update for dialog ([e640653](https://github.com/reactorcx/rcx-style-guide/commit/e640653c2c5510cbe91b0f8003876aa083e787cb))
* **form-control:** uiux-1001 updated margin left to 0 ([9cc858d](https://github.com/reactorcx/rcx-style-guide/commit/9cc858d6b536be922bbcfae7ec3f351f0eda6278))
* **form-control:** uiux-1001 updated margin left to 0 ([9374f0d](https://github.com/reactorcx/rcx-style-guide/commit/9374f0dd97cd3ac33a5e9b8c87aa636cf379b2b7))
* **select:** uiux-973 removed default placeholder ([ec57b83](https://github.com/reactorcx/rcx-style-guide/commit/ec57b830f9a1e2d7c1fb6a1fd8ce3acb6835583b))

### [1.1.6](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.5...v1.1.6) (2025-12-02)


### 🐛 Bug Fixes

* **data-grid:** UIUX-926 handle selected row path for edge case scenarios ([bc3ae70](https://github.com/reactorcx/rcx-style-guide/commit/bc3ae70ad40215bb4c313460af5626cae989a279))


### 💄 Styles

* **select:** UIUX-952 placeholder change ([4be1fd8](https://github.com/reactorcx/rcx-style-guide/commit/4be1fd8b404c9b189aa401407b906cade0493713))

### [1.1.5](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.4...v1.1.5) (2025-11-26)


### 🐛 Bug Fixes

* **on-this-page:** Make SectionHeader render correct heading tags and add h2 variants ([516f073](https://github.com/reactorcx/rcx-style-guide/commit/516f073f8da99fc3b3ad903551053e2910828cab))


### ✨ Features

* add skeleton loading to all pages with 600ms duration ([6ef187f](https://github.com/reactorcx/rcx-style-guide/commit/6ef187f0517457bb18cde45aa09840edfdb365f4))

### [1.1.4](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.3...v1.1.4) (2025-11-26)

### [1.1.3](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.2...v1.1.3) (2025-11-24)


### 📚 Documentation

* **changelog:** Fix alignment issue of changelog bullets ([a9cda96](https://github.com/reactorcx/rcx-style-guide/commit/a9cda96a304e0a24e6954c30c7219de0c1bd2f7f))


### ✨ Features

* **table:** Consolidate table components into unified Table with 7 variants ([60603aa](https://github.com/reactorcx/rcx-style-guide/commit/60603aa5c8a8839f9271a7c802d260e0f22b959f))

## [1.1.2](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.1...v1.1.2) (2025-11-21)


### ✨ Features

* **appwrapper:** allow control to hide/show the appnav ([be4c58f](https://github.com/reactorcx/rcx-style-guide/commit/be4c58fad9e7b525db7426806608ab3d760ad423))

## [1.1.1](https://github.com/reactorcx/rcx-style-guide/compare/v1.1.0...v1.1.1) (2025-11-21)


### 🐛 Bug Fixes

* **changelog:** support standard-version format in parser ([09ed650](https://github.com/reactorcx/rcx-style-guide/commit/09ed6502c2b83d3740569a3dbb9db62c525cab58))


### 📚 Documentation

* **changelog:** Update the changelog page ([160291d](https://github.com/reactorcx/rcx-style-guide/commit/160291dc945f6dfcba24ec2cc0141cb0910e50e8))
* **cursorrules:** enhance to serve both app and library developers ([a1da667](https://github.com/reactorcx/rcx-style-guide/commit/a1da66764b4b57a6db1cda10ba0039cb35e16d80))

## [1.1.0](https://github.com/reactorcx/rcx-style-guide/compare/v1.0.131...v1.1.0) (2025-11-20)


### ✨ Features

* **changelog:** add automated changelog system ([c04f12a](https://github.com/reactorcx/rcx-style-guide/commit/c04f12a39c3eedb172c532d52c34d6fb4e42b67d))


### 📚 Documentation

* **changelog:** Update changelog error message ([a287aa3](https://github.com/reactorcx/rcx-style-guide/commit/a287aa32dc53a942f2e2378215b35c620cd51927))


### 🏗️ Build System

* **lib:** Add post release to update changelog ([89cdf18](https://github.com/reactorcx/rcx-style-guide/commit/89cdf182cd86972ed8edb4c38fcf079eb06ede21))

## [1.0.131] - 2025-11-14

### 💄 Styles

- Updated ellipsis class for better text truncation

### 🐛 Bug Fixes

- Fixed React hooks rendering error in getDetailPanelContent function
- Removed useMemo causing "Rendered more hooks than during the previous render" error

---

## [1.0.130] - 2025-11-12

### 🔧 Chores

- Package maintenance and version bump

---

## [1.0.129] - 2025-11-12

### ✨ Features

- Implemented RDS NestedDataTable component in style-guide
- Added link path support for column type routelink

### 🐛 Bug Fixes

- Reverted hiding of Expand and Collapse icons for expanded table
- Fixed ellipsis and search functionality
- Fixed button colors and clearTimeout issues

### 💄 Styles

- Adjusted and increased padding-x for Nested DataTable

---

## [1.0.128] - 2025-10-24

### ✨ Features

- Added Checkbox as Columns feature for data tables

---

## [1.0.127] - 2025-10-23

### ✨ Features

- Added scrollbar to AppWrapper sidebar search results
- Exported Toast component in common components index

### 🐛 Bug Fixes

- Removed blue background color from Paper component

---

## [1.0.126] - 2025-10-23

### ✨ Features

- Added Toaster component with do's and dont's documentation

### 📚 Documentation

- Updated previous and next page navigation in Tabs, Toaster, and TreeView pages
- Added do's and dont's guidelines for Toaster component

---

## How to Read This Changelog

- **Features** (✨ feat): New components, features, or capabilities
- **Bug Fixes** (🐛 fix): Bug fixes and patches
- **Performance** (⚡ perf): Performance improvements
- **Refactoring** (♻️ refactor): Code restructuring without feature changes
- **Documentation** (📚 docs): Documentation updates
- **Styles** (💄 style): Code formatting and style changes
- **Tests** (✅ test): Test additions or updates
- **Build System** (🏗️ build): Build configuration and dependencies
- **CI/CD** (👷 ci): Continuous integration changes

**Breaking Changes** are marked with ⚠️ and include migration guides.

---

## Version History

All versions are available on npm: [@lm-org/rds](https://www.npmjs.com/package/@lm-org/rds)

Documentation: https://rcx-styleguide.qa.rcx-dev7.lmvi.net/
