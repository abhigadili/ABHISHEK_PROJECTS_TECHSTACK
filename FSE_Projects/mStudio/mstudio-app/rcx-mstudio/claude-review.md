RCX MStudio – Claude Code Review Instructions (Optimized)
Context

You have access to:

rcx-mstudio – Micro-frontend app (final product)

MCP  & FeedX – Converted from Angular to React

rcx-frontend-gateway (/home/vgunasekaran/Documents/projects/rcx-frontend-gateway) – Node.js gateway

RDS (/home/vgunasekaran/Documents/projects/rcx-style-guide)  – UI library

Original Angular source code for MCP (/home/vgunasekaran/Documents/projects/rcx-sei-membercare-portal) & FeedX(/home/vgunasekaran/Documents/projects/rcx-fx-ui)

The micro-frontend uses Nx + React, designed for easy addition of new frontend apps.

Tasks for Claude
1. MFE Architecture

Validate Nx setup, folder structure, apps, libraries, shared components & services.

Verify routing, state management, common/local data storage.

Check scalability for adding new frontend apps.

Identify duplication, missing standards, or refactoring opportunities.

Output: Correctness ✅, Issues ⚠️, Recommendations 💡

2. Frontend Gateway

Confirm rcx-frontend-gateway routes all API calls correctly.

Ensure all frontend apps communicate only via gateway.

Validate authentication, Dev7 API connectivity (VPN assumed), error handling, logging, security.

Identify performance or configuration issues.

Output: Correctness ✅, Issues ⚠️, Recommendations 💡

3. Angular → React Conversion (MCP & FeedX)

Compare converted React apps with original Angular code.

Verify functional parity, routing, API integration, state management, hooks, UI structure.

Identify missing features, inconsistencies, or non-standard patterns.

Suggest enhancements and standardization.

Output: Issues ⚠️, Enhancements 💡, File references 📁

4. RDS Compliance

Verify all UI components in MCP & FeedX use RDS exclusively.

No hard-coded components or inline styling outside RDS.

No bypass of RDS with third-party UI frameworks.

Output: Violations ⚠️, Components to fix 📁, Recommendations 💡

5. Production Readiness (rcx-mstudio)

Validate build setup, environment separation, error boundaries, logging, performance, security, dependency management, code splitting, lazy loading.

Ensure stable architecture and deployment readiness.

Output: Stability ✅, Risks ⚠️, Required fixes 💡

Expected Deliverable

Structured report covering all 5 tasks:

✅ Correct aspects

⚠️ Issues / Violations

💡 Recommendations

📁 File references where applicable

Constraints

Work with local source code and Dev7 APIs via VPN.

Follow React, Nx, MFE, and RDS best practices.

Focus on correctness, maintainability, scalability, and production readiness.