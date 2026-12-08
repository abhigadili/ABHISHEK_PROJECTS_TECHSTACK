Objectives
1. Review Micro-Frontend Architecture

Review the overall MFE architecture and verify that it is optimal and scalable for future frontend apps.

Specifically check:

Nx configuration and project setup

Folder structure and naming conventions

Division of:

apps

shared libraries

common components

common services

Routing strategy between MFEs

State management and data sharing

Common data storage strategy

Local data storage usage

Build and runtime configuration

Environment handling

Verify that:

The architecture supports easy addition of new frontend apps

There is minimal duplication

Best practices for React + Nx micro-frontends are followed

Provide:

Issues found

Improvements or refactoring suggestions

Standardization recommendations

2. Review Frontend Gateway Usage

The original MCP and FeedX repositories contained a Node.js gateway.
This has been extracted into a standalone Node app named:

rcx-frontend-gateway

Assumptions:

You are connected to the Dev7 environment via VPN

The gateway connects to APIs running on Dev7

All frontend apps must communicate ONLY through this gateway

The gateway handles all API calls including authentication

Review and verify:

Gateway architecture and configuration

API routing and controllers

Authentication handling

Environment configuration

Error handling and logging

Security and CORS setup

Performance and reliability

Ensure that:

MCP and FeedX connect only to the gateway

No frontend directly calls backend APIs

Gateway is correctly proxying requests to Dev7 APIs

Provide:

Validation of correctness

Issues found

Suggestions for improvement or hardening

3. Review Angular → React Conversion (MCP & FeedX)

The MCP and FeedX apps were converted from Angular to React using Cursor and Bolt.

You are provided:

Original Angular source code (local path will be given)

Converted React code in the MFE repository

Your task:

Compare Angular vs React implementations

Verify functional parity

Identify:

Missing features

Incorrect logic

UI mismatches

Data flow issues

Review:

Component structure

Hooks usage

State management

Routing

API integration

Provide:

Gaps or errors found

Code quality concerns

Enhancement suggestions

Standardization opportunities across both apps

4. Ensure Strict Usage of RDS UI Library

A UI library named RDS defines all UI components, styles, and design standards.

Verify that in MCP and FeedX:

Only RDS components are used for UI

No hard-coded UI components exist

No inline or custom styles outside RDS unless justified

No third-party UI libraries bypass RDS

Styling is consistent with RDS standards

Check for:

Violations of RDS usage

Components not migrated to RDS

Opportunities to replace custom UI with RDS components

Provide:

List of violations (if any)

Files and components that need correction

Recommendations to enforce RDS strictly

5. Production Readiness of Micro-Frontend App

Review whether rcx-mstudio is production-ready.

Validate:

Build configuration

Environment separation (dev, qa, prod)

Error boundaries

Logging

Performance considerations

Code splitting and lazy loading

Security concerns

Dependency management

Deployment readiness

Ensure that:

Architecture is stable

No temporary or experimental patterns remain

It is suitable for production deployment

Provide:

Risks or blockers

Improvements needed before production

Best-practice recommendations

Expected Output

Produce a structured review report covering:

Architecture Review

Frontend Gateway Review

Angular to React Conversion Review

RDS Usage Compliance

Production Readiness Assessment

For each section include:

✅ What is correct

⚠️ Issues found

💡 Recommendations

📁 File paths or code references where applicable

Constraints & Assumptions

Source code will be available locally in provided folders

VPN connection to Dev7 environment is active

Focus on correctness, scalability, and maintainability

Follow React, Nx, and Micro-Frontend best practices

Enforce RDS usage strictly

Do not introduce new UI frameworks outside RDS

Final Goal

Ensure that rcx-mstudio is:

Architecturally sound

Correctly integrated with the frontend gateway

Faithfully converted from Angular to React

Fully compliant with RDS UI standards

Stable and ready for production deployment

Easy to extend with new frontend apps in the future
