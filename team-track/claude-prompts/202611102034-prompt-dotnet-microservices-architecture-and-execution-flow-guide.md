# Claude Code Prompt - Beginner-Friendly Architecture and Execution Flow Guide for the ASP.NET Core Microservices Project

> **How to use:** open Claude Code with `~/Documents/DotNet_Projects/StudentManagement` accessible and paste everything below the line `=== PROMPT START ===` (or save this file and say: *"Read the prompt from the file 'Documents/DotNet_Projects/202611102034-prompt-dotnet-microservices-architecture-and-execution-flow-guide.md' and execute it"*).
>
> **Origin:** written for the .NET project generated from `claude-prompts/promptdo-09112026_C.md` (Student Management System, ASP.NET Core 8 microservices at `Documents/DotNet_Projects/StudentManagement`). It follows the structure of the earlier Java guide prompt (`promptdo-10112026e.md`) and adds what was asked for later: a full explanation of `scripts/start-local.sh`, `scripts/e2e.py` and `scripts/stop-local.sh`, all endpoints, every non-test file (including every `appsettings.json`), and a per-endpoint walk-through.
>
> **Why a prompt like this works for a beginner:** it forces the AI to (1) read the real source instead of guessing, (2) explain from the entry point `Program.cs` outwards in the order code actually runs, (3) name real files/classes/methods, (4) separate what exists from what does not, and (5) verify its own claims before finishing.

=== PROMPT START ===

# Generate a Complete Beginner-Friendly Architecture and Execution Flow Guide (ASP.NET Core Microservices)

I am a beginner in C#, ASP.NET Core and microservices. I want to understand the existing application in `~/Documents/DotNet_Projects/StudentManagement` completely from scratch: where execution starts, how each program boots, how a request travels through the gateway, services, database, cache and message broker, and how the scripts run and test everything.

**Hard rule - documentation only:** do not modify any source file, configuration, migration, script, Docker/Kubernetes file or database. Do not start, stop, restart or rebuild any service, container or process, and do not connect to the databases to change anything. (Read-only inspection of files is enough; if you want to confirm a fact at runtime, ask me first.) The only files you may create are the two deliverables below.

## 1. Deliverables

Create exactly two files in the folder `~/Documents/DotNet_Projects/` (not inside the project folder):

1. `YYYYMMDDHHmm-dotnet-microservices-architecture-guide.md` (editable Markdown)
2. `YYYYMMDDHHmm-dotnet-microservices-architecture-guide.pdf`

`YYYYMMDDHHmm` = the current date/time (this is my file-naming standard). Both files must contain the same information. The PDF must be A4, professionally formatted, with a **table of contents with page numbers**, page numbers in the footer, code blocks in a readable (dark or boxed) style, tables that fit the page width (no overflow), and **no browser header/footer** (no date, no `file://` path). Do not use diagrams, flowcharts, Mermaid or images - use clearly numbered textual execution flows instead (the project README already contains Mermaid diagrams; you may mention them but not reproduce them).

Work section by section and write the Markdown file in several parts if it is long (do not try to produce it in one giant step). Do not delegate to parallel background agents; write the sections yourself so they stay consistent.

## 2. Mandatory reading (before writing anything)

Read, in this order, and base every statement on what you read:
1. `README.md`, `StudentManagement.sln`, `Directory.Build.props`, all `*.csproj` files.
2. Every `Program.cs` (ApiGateway and the four services) - this is where each program starts.
3. Every `appsettings.json` (ApiGateway and the four services), `docker-compose.yml`, `.env.example` (**never print real secret values from `.env`; do not open `.env` at all**), `Docker/Dockerfile`, `Docker/healthcheck.sh`, `Kubernetes/*.yaml`, `Monitoring/**`.
4. **All non-test source files** in `ApiGateway/`, `Services/*/`, `BuildingBlocks/*/` (Controllers, Entities, Dtos, Data incl. `Configurations/` and `Migrations/`, Repositories, Services, Commands, Queries, Saga, Outbox, EventHandlers, Clients, Consumers, Processing, Validation).
5. The three scripts: `scripts/start-local.sh`, `scripts/stop-local.sh`, `scripts/e2e.py` (also `scripts/failure-scenarios.py` for completeness).
6. `Documentation/*.md` for design intent (verify against code; the code wins if they differ).

**Exclude test files and test folders** (`Tests/**`) from the file-by-file explanations. You may mention a test only where it proves a behaviour.

## 3. Required content (in this order)

### Part A - How to read this guide
Audience (beginner), conventions (what `Class.Method` and relative paths mean, what "Not implemented" means), a 10-second summary of the system (services, ports, databases, infrastructure) and the recommended way to read.

### Part B - Project structure and build
- Folder-by-folder purpose (ApiGateway, Services, BuildingBlocks, Tests, Docker, Kubernetes, Monitoring, scripts, Documentation).
- The solution (`.sln`), `Directory.Build.props`, how project references work, which project is a runnable program and which is a library, and why the BuildingBlocks contain no business rules.
- Every NuGet package used, grouped by purpose (web, EF Core/Pomelo, Identity/JWT, YARP, RabbitMQ, Redis, resilience, Serilog/OpenTelemetry, Swagger, testing) with one sentence on why it is there.

### Part C - Startup flow from zero (for every program, then in detail for one)
Explain what happens from `dotnet run`/`dotnet StudentService.dll` to "ready for requests", in beginner language and tied to the real `Program.cs`:
1. `WebApplication.CreateBuilder` and how configuration is built (appsettings.json, environment variables, precedence).
2. Dependency-injection registration (`builder.Services.Add...`): singleton vs scoped vs transient, constructor injection, interfaces vs implementations, where each registered type is used.
3. `builder.Build()`, the middleware pipeline order in `Program.cs` (correlation id, exception handler, Serilog request logging, authentication, authorization, endpoints) and why the order matters.
4. How the DbContext/connection is created, how EF Core migrations are applied at startup, what Pomelo does, what `EnableRetryOnFailure` implies for transactions.
5. Hosted/background services that start with the host (outbox publisher, saga recovery, RabbitMQ consumers, dispatcher, admin seeder).
6. Kestrel, the ports, `Urls`/`ASPNETCORE_URLS`, health endpoints and when the program is "ready".
7. A table: for each of the six programs, what is special at startup.

### Part D - Configuration, in depth (every `appsettings.json`)
For each `appsettings.json` (ApiGateway, Student, Course, Enrollment, Notification) explain **every key**: what it means, who reads it (class/method), default, and the environment-variable override name (`Section__Key`). Include connection strings (describe format only - **never print passwords, tokens or the JWT secret value**; say "a development default exists"), `Jwt`, `RabbitMq`, `Services`, `Resilience`, `Saga`, `Outbox`, `Notification`, `Course`, `ReverseProxy` (routes, clusters, transforms, health checks), `Cors`, `OpenTelemetry`, `Database:MigrateOnStartup`, `Urls`. Add a table of all environment variables (including those in `docker-compose.yml` and `Kubernetes/01-configmap.yaml`), a statement of which configuration is used in each environment (local processes, Docker Compose, Kubernetes) and the rule that this project has/has no environment-specific `appsettings.{Environment}.json` (verify).

### Part E - The three scripts, line by line (very important)
For **`scripts/start-local.sh`**, **`scripts/stop-local.sh`** and **`scripts/e2e.py`** (and briefly `scripts/failure-scenarios.py`):
- Purpose, prerequisites, how to run them, expected output, exit codes.
- A line-by-line (or block-by-block with line numbers) explanation in beginner language: every Bash construct (`set -euo pipefail`, `/dev/tcp`, `nohup`, `$!`, `lsof -ti`, `kill`), every function, every loop and condition.
- For `start-local.sh`: the exact start order, why the gateway starts last, how readiness is detected (`/health/live` polling), where logs go, what happens if a port is already in use, the OpenTelemetry endpoint export.
- For `stop-local.sh`: why it stops by port and never by process-name pattern, what signal is sent and what graceful shutdown means for ASP.NET Core and BackgroundServices.
- For `e2e.py`: the helper functions (`call`, `check`, `poll`), then every test phase as a table: *what is called -> what is expected -> which architectural feature it proves* (auth, refresh rotation, roles, validation, saga success/rejection/compensation, idempotency, duplicate prevention, async notifications via RabbitMQ, concurrency with 15 parallel requests, health, metrics). State the number of checks and what side effects (test data) the script leaves behind.
- A "what runs in which order when I type these three commands" narrative.

### Part F - Every endpoint, and the complete flow behind it (very important)
1. A catalogue table of **all endpoints** (gateway-level and service-level): method, path, which gateway route and cluster carries it, which service/controller/action handles it, required roles/policy, request DTO, success response and status codes, and the notable error codes. Include infrastructure endpoints (`/health*`, `/metrics`, `/swagger`, `/docs/*/swagger.json`, `/gateway/routes`, RabbitMQ/Jaeger/Prometheus/Grafana UIs if relevant).
2. For **each** endpoint explain the whole process as a numbered flow: *client -> gateway (middleware, JWT validation, YARP route match, transforms, load balancing, 503 fallback) -> service middleware -> model binding and validation -> authorization attribute -> controller action -> application service / command or query handler -> repository / DbContext -> SQL (conceptual) -> MySQL -> mapping to DTO -> response* - naming the **actual file, class and method** at every step and saying what each file is used for. To avoid repetition, describe the common prefix/suffix once and then list only the endpoint-specific steps (cache hit/miss, transaction boundaries, atomic seat UPDATE, saga steps, outbox row written, events published, remote HTTP calls and their resilience policies).
3. Explain which files are touched next for each endpoint, and which tables/Redis keys/RabbitMQ messages are read or written.

### Part G - File-by-file explanation (non-test files only)
For **every** non-test source file (including every `Program.cs`, every `appsettings.json`, `.csproj`, entity configuration, migration, Dockerfile, compose, Kubernetes manifest, Prometheus/Grafana file): complete relative path, responsibility, important classes/interfaces/methods, who uses it, and how it connects to other files. Do not just list files - explain the connections. Generated EF migration/designer/snapshot files may be explained as a group.

### Part H - Layers, patterns and architecture in this project
Explain what actually exists (with the files) and mark anything not implemented: Controller/Application service/Repository/Entity/DTO/validation/exception-handling layers; interface vs implementation; DI lifetimes; EF Core (DbContext, Fluent API, migrations, `ExecuteUpdateAsync`, raw SQL, concurrency tokens, generated columns, transactions and execution strategies); Identity + JWT + refresh tokens + role-based authorization; YARP gateway; typed HttpClients with Microsoft.Extensions.Http.Resilience (retry, circuit breaker, timeouts); RabbitMQ topology, publisher confirms, consumer retry and dead-letter queues; orchestrated saga and compensation; transactional outbox with `FOR UPDATE SKIP LOCKED`; inbox and idempotency; CQRS (commands vs queries); Redis cache-aside; BackgroundService jobs; Serilog, correlation ids, OpenTelemetry, Prometheus/Grafana, health checks; Docker and Kubernetes. Distinguish **implemented** patterns from **background concepts that are not implemented** (for example event sourcing, a separate read database, service discovery) - never invent functionality.

### Part I - Code tracing examples (at least four, with real code snippets)
Trace step by step with file/class/method names: (1) create a student through the gateway, (2) log in and call a protected endpoint, (3) enrol a student (saga, remote calls, outbox), (4) from outbox row to RabbitMQ message to notification "sent" (asynchronous path), (5) a failed request (validation error and a business conflict) with the exact error body. Show input and output JSON.

### Part J - Cross-cutting behaviour
Exception-to-HTTP mapping table, error body shape, logging and correlation ids (how to follow one request across service logs), what happens when RabbitMQ, Redis, MySQL or a downstream service is down.

### Part K - Learning path, glossary, index
- A recommended reading order of the **source files** for a beginner with the reason for each step (start at `scripts/start-local.sh` and `Program.cs`, then configuration, controllers, services, repositories, entities/DTOs, migrations, security, messaging, saga/outbox, then run `e2e.py`).
- A glossary of C#/ASP.NET Core/microservices terms used.
- An index of all non-test source files with complete relative paths.

### Part L - Verification and honesty section
State what was verified from the source, what could not be verified (for example Kubernetes never applied, Docker application stack not run, library default values not set in the project), and list gaps or oddities you noticed (unused settings, behaviours a beginner might not expect). Do not claim anything you did not read.

## 4. Quality rules

- Write for a complete beginner: explain every technical term the first time it appears (what it is, why it exists, where it lives here, how it behaves at runtime). Prefer detailed explanations over one-line definitions, but do not pad.
- Use real class names, method names, relative paths and short real code excerpts; explain excerpts line by line where it helps. Include input/output examples.
- Use tables for endpoint catalogues, configuration keys, file responsibilities and test phases; make sure none overflows the PDF page.
- Do not print secrets: no passwords, JWT secret, tokens or connection-string credentials - describe them as "development default exists" instead.
- Keep a consistent heading hierarchy; start each major part on a new PDF page.

## 5. PDF generation and validation

Generate the PDF from the Markdown (for example Python `markdown` + headless Chrome with `--no-pdf-header-footer`, then stamp "Page X of N" and fill the table of contents with real page numbers by a two-pass render). Remove any temporary files you created. Then verify and report:
1. Every file path and `Class.Method` named in the guide exists in the source (write a small script to check; report the result).
2. Every endpoint in the catalogue matches the `[Http*]`/route attributes and `[Authorize]` roles in the controllers and the YARP routes in `ApiGateway/appsettings.json`.
3. The three scripts are explained completely and the e2e check count matches the script.
4. No secret values appear in either file (search for them).
5. Markdown and PDF are equivalent; PDF pages look right (render a few pages to images and inspect tables, code blocks, TOC, footer).
6. The project source tree is unchanged (only the two deliverables were added to `~/Documents/DotNet_Projects/`).

## 6. Final answer

Reply briefly with: the two file paths, the page count, the sections covered, the verification results, and any limitations (what could not be verified).

=== PROMPT END ===

---

### Notes for the prompt's author (not part of the prompt)

| Question | Answer |
|---|---|
| Where does the generated guide go? | `~/Documents/DotNet_Projects/` (as requested), file names prefixed with the datetime. |
| Why is Docker/service starting forbidden in the prompt? | The task is documentation; the project's own `scripts/start-local.sh` / `e2e.py` are *explained*, not run. Ask the AI separately if you want live verification. |
| Why exclude `Tests/**`? | You asked to explain every file "excluding test files". Remove that line if you later want the tests explained too. |
| Why a two-pass PDF? | Page numbers in the table of contents are only known after a first render. |
| Reuse | Replace the folder name `StudentManagement` and the program names to apply the same prompt to another generated .NET solution. |
