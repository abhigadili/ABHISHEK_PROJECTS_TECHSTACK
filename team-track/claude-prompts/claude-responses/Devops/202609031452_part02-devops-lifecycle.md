# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 2 — COMPLETE DEVOPS LIFECYCLE

This part walks through **every single stage** of the lifecycle diagram below, end to end. Every stage is explained with: what happens, which tool performs it, input, output, configuration required, where artifacts are stored, how the next stage receives the output, what happens on failure, and how developers are notified.

Running example used throughout: a developer fixes a bug in **`node-order-service`** (Node.js + TypeScript + Express) and a related UI change in **`react-portal`** (React + Vite + TypeScript).

```text
Developer
   ↓
Local Development
   ↓
Git
   ↓
Pull Request
   ↓
Code Review
   ↓
CI Pipeline
   ↓
Install Dependencies
   ↓
Lint
   ↓
Unit Tests
   ↓
Build
   ↓
Security Scan
   ↓
Docker Build
   ↓
Docker Image
   ↓
Container Registry
   ↓
CD Pipeline
   ↓
Deployment
   ↓
Kubernetes / VM / App Service / ECS
   ↓
Health Checks
   ↓
Monitoring
   ↓
Logging
   ↓
Alerts
   ↓
Production
```

---

### Stage 1 — Developer

**What happens:** A human engineer identifies a task (bug fix, feature, chore) and decides what code needs to change.

**Which tool performs it:** No automation — this is the human entry point of the entire lifecycle. IDE (VS Code) is the typical tool used.

**Input:** A ticket/task (e.g., Jira ticket "ORDER-142: Order total miscalculated when discount applied").

**Output:** A mental/written plan of the code change, and a new local Git branch.

**Configuration required:** Local dev environment set up (Node.js, npm, IDE, repo cloned) — see Part 4 for exact Ubuntu setup.

**Where output is stored:** Nowhere yet — it exists only on the developer's machine.

**How the next stage receives it:** The developer opens their editor and starts writing code — this transitions directly into Local Development.

**What happens on failure:** If requirements are unclear, work stalls before it starts — mitigated by refining tickets in planning meetings, not something the pipeline can catch.

**How developers are notified:** N/A — this is the origin of the notification chain, not a recipient of one.

---

### Stage 2 — Local Development

**What happens:** The developer writes and iteratively tests code on their own machine — editing `node-order-service/src/services/pricing.ts`, running the app locally, and manually verifying the fix.

**Which tool performs it:** VS Code, Node.js runtime, `npm run dev` (with hot-reload via `nodemon` or `tsx watch`), Docker Compose for local dependencies (Postgres, Redis).

**Input:** Source code checked out from Git (`main` branch, as the starting point) plus the developer's own new logic.

**Output:** Modified source files (`.ts`, `.tsx`) on the local filesystem, verified to work against a local environment.

**Configuration required:** A `.env.local` (or `.env`, gitignored) file with local values, e.g.:
```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/orders_dev
PORT=4003
NODE_ENV=development
```

**Where output is stored:** Local filesystem only; not yet versioned in Git.

**How the next stage receives it:** Developer runs `git add` and `git commit`, converting local file changes into a Git commit object.

**What happens on failure:** If the fix doesn't work locally, the developer keeps iterating — nothing propagates further until it works locally. This is the cheapest possible place to catch a bug (before it ever reaches shared infrastructure).

**How developers are notified:** N/A (immediate, direct feedback via their own terminal/browser).

---

### Stage 3 — Git

**What happens:** The verified local change is captured as a permanent, versioned snapshot and pushed to a shared, remote repository.

**Which tool performs it:** Git CLI, hosted on GitHub/GitLab/Bitbucket (this documentation assumes GitHub for concreteness).

**Input:** Modified files in the working directory.

**Output:** A commit object (SHA, e.g. `a1b2c3d`) on a feature branch, pushed to the remote.

**Configuration required:** SSH key or credential configured (`git config user.email/user.name`, `~/.ssh/id_ed25519` registered with GitHub — see Part 3).

**Commands:**
```bash
git checkout -b fix/order-discount-calc
git add src/services/pricing.ts
git commit -m "fix(order-service): correct discount calculation for percentage-based coupons"
git push origin fix/order-discount-calc
```

**Where output is stored:** GitHub's remote repository (`github.com/my-company/node-order-service`), on the `fix/order-discount-calc` branch.

**How the next stage receives it:** Pushing a branch to GitHub enables opening a Pull Request against `main`.

**What happens on failure:** `git push` can fail on network errors or non-fast-forward conflicts (someone else pushed to the same branch) — the developer runs `git pull --rebase` and resolves conflicts locally before retrying.

**How developers are notified:** GitHub confirms the push in the CLI output; no team-wide notification yet (that starts at the Pull Request).

---

### Stage 4 — Pull Request

**What happens:** The developer formally proposes merging their branch into `main`, describing the change for reviewers.

**Which tool performs it:** GitHub Pull Requests (or GitLab Merge Requests).

**Input:** The pushed feature branch (`fix/order-discount-calc`) compared against `main`.

**Output:** A Pull Request object (e.g. `#248`) containing the diff, description, and linked ticket.

**Configuration required:** A PR template (`.github/PULL_REQUEST_TEMPLATE.md`) standardizing what info reviewers need (what changed, how it was tested, screenshots for UI changes).

**Where output is stored:** GitHub's PR database, permanently linked to the repository's history.

**How the next stage receives it:** Opening the PR automatically fires a GitHub webhook that triggers both Code Review (human) and the CI Pipeline (automated) in parallel.

**What happens on failure:** If the PR has merge conflicts with `main`, GitHub blocks merging until conflicts are resolved — shown directly in the PR UI.

**How developers are notified:** GitHub notifies requested reviewers via email/Slack integration; the PR author sees the PR's status checks appear within seconds.

---

### Stage 5 — Code Review

**What happens:** One or more human reviewers read the diff, leave comments, request changes, or approve.

**Which tool performs it:** GitHub's review UI (human-driven; not automatable, though tools like linters/CodeRabbit can assist).

**Input:** The PR diff plus the description/context.

**Output:** Either "Approved," "Changes requested," or ongoing comment threads.

**Configuration required:** **Branch protection rules** on `main` (Part 3) requiring at least 1-2 approvals before merge is allowed, and requiring CI checks to pass.

**Where output is stored:** Review comments and approval status stored on the GitHub PR permanently (auditable history).

**How the next stage receives it:** Once approved AND CI passes, the "Merge" button becomes enabled; a maintainer (or the author, if auto-merge is configured) clicks it.

**What happens on failure:** "Changes requested" sends the PR back to Stage 2 (Local Development) — the developer pushes new commits to the same branch, which re-triggers CI automatically.

**How developers are notified:** GitHub notifies the PR author immediately when a review comment/approval is left.

---

### Stage 6 — CI Pipeline

**What happens:** An automated pipeline is triggered to validate the change before it's trusted enough to merge/deploy.

**Which tool performs it:** Jenkins (this documentation's primary tool — Parts 9-14), triggered via a GitHub webhook.

**Input:** The exact commit SHA of the PR branch.

**Output:** A pass/fail status posted back to the PR, plus build logs.

**Configuration required:** A `Jenkinsfile` in the repo root (Part 11) and a configured Jenkins Multibranch Pipeline job pointed at the GitHub repo, with a webhook configured in GitHub (`Settings → Webhooks → https://<jenkins-host>:8080/github-webhook/`).

**Where output is stored:** Jenkins build history (`http://localhost:8080/job/node-order-service/`), retained per Jenkins' configured retention policy.

**How the next stage receives it:** The CI Pipeline is a **container** for the next several stages (Install Dependencies → Lint → Unit Tests → Build → Security Scan) — each runs as a `stage {}` block inside the same Jenkins pipeline run, in the same workspace.

**What happens on failure:** Jenkins marks the entire pipeline (and the specific failing stage) red; the PR's GitHub status check shows ❌, blocking merge if branch protection requires it.

**How developers are notified:** Jenkins posts the commit status directly to GitHub (visible in the PR); optionally Jenkins also sends a Slack message to the team channel via the Slack Notification plugin.

---

### Stage 7 — Install Dependencies

**What happens:** All npm packages the project depends on are installed into `node_modules`, from an exact, locked version manifest.

**Which tool performs it:** `npm ci` (not `npm install` — `ci` is faster and strictly uses `package-lock.json` without ever modifying it, guaranteeing reproducibility).

**Input:** `package.json` and `package-lock.json` from the checked-out commit.

**Output:** A fully populated `node_modules/` directory in the Jenkins workspace.

**Configuration required:** None beyond the `package-lock.json` being committed to Git (it must always be committed — never gitignored).

**Command:**
```bash
npm ci
```

**Where output is stored:** Jenkins workspace only (ephemeral per build); optionally cached between builds via Jenkins' npm cache configuration to speed up repeat installs.

**How the next stage receives it:** `node_modules/` remains on disk in the same workspace for the Lint stage to use immediately.

**What happens on failure:** A missing/corrupted lockfile, an unreachable npm registry, or a package published-then-unpublished all fail this step — the entire pipeline stops here; nothing downstream runs.

**How developers are notified:** Jenkins console output shows the exact npm error (e.g. `404 Not Found - GET https://registry.npmjs.org/some-package`); GitHub PR check shows ❌ at the "Install Dependencies" stage specifically.

---

### Stage 8 — Lint

**What happens:** Static analysis tools scan the source code for style violations, likely bugs, and anti-patterns, without executing it.

**Which tool performs it:** ESLint (JavaScript/TypeScript rules) and Prettier (formatting check).

**Input:** All `.ts`/`.tsx` source files in `src/`.

**Output:** A pass (no violations) or a list of violations with file/line references.

**Configuration required:** `.eslintrc.json` / `eslint.config.js` defining rules, and a `lint` script in `package.json`: `"lint": "eslint src --max-warnings=0"`.

**Command:**
```bash
npm run lint
```

**Where output is stored:** Jenkins console log; optionally an ESLint JSON report archived as a Jenkins build artifact for trend tracking.

**How the next stage receives it:** Nothing is passed forward except a pass/fail signal — Lint doesn't modify files, it only gatekeeps.

**What happens on failure:** Pipeline stops; the specific rule violations (e.g. `no-unused-vars`, `@typescript-eslint/no-explicit-any`) are printed with exact file:line references.

**How developers are notified:** GitHub PR check shows ❌ "Lint failed"; developer runs `npm run lint -- --fix` locally to auto-fix what's fixable, then re-pushes.

---

### Stage 9 — Unit Tests

**What happens:** Automated tests execute isolated pieces of logic (a single function/module) with mocked dependencies, verifying correctness.

**Which tool performs it:** Jest (or Vitest for Vite-based projects) with `ts-jest`/native TS support.

**Input:** Test files (`*.test.ts`) alongside source files, e.g. `pricing.test.ts` testing `pricing.ts`.

**Output:** Pass/fail per test, plus a code coverage report.

**Configuration required:** `jest.config.js` and a `test` script: `"test": "jest --coverage"`. A coverage threshold can be enforced:
```js
coverageThreshold: { global: { branches: 70, functions: 75, lines: 80 } }
```

**Command:**
```bash
npm run test -- --ci --coverage
```

**Example test (validates the bug fix from Stage 2):**
```ts
test('applies percentage discount correctly', () => {
  expect(calculateTotal(100, { type: 'percentage', value: 10 })).toBe(90);
});
```

**Where output is stored:** JUnit XML report (`junit.xml`) and HTML coverage report archived as Jenkins build artifacts, displayed in the Jenkins UI via the JUnit/Coverage plugins.

**How the next stage receives it:** Only a pass/fail signal passes forward; test artifacts remain archived in Jenkins for later inspection.

**What happens on failure:** Pipeline stops immediately; the exact failing assertion and stack trace are shown (e.g. `Expected: 90, Received: 100`).

**How developers are notified:** GitHub PR check ❌ "Unit Tests failed" with a link to the Jenkins console showing the failing test name and assertion diff.

---

### Stage 10 — Build

**What happens:** Source TypeScript is compiled/bundled into production-ready JavaScript.

**Which tool performs it:** `tsc` (TypeScript compiler) for `node-order-service`; `vite build` for `react-portal`.

**Input:** All validated `.ts`/`.tsx` source files that passed lint and tests.

**Output:** A `dist/` (Node.js) or `dist/` (Vite, static assets) folder containing compiled/bundled output.

**Configuration required:** `tsconfig.json` (Node) / `vite.config.ts` (React) defining target, output directory, and build options.

**Command:**
```bash
npm run build
```

**Where output is stored:** Jenkins workspace `dist/` folder for this build; typically archived as a Jenkins build artifact for traceability, though its main purpose is to feed the next stage (Docker Build) directly.

**How the next stage receives it:** The `dist/` folder is copied into the Docker build context — the Dockerfile's `COPY dist/ ./dist/` instruction (Parts 6-7) picks it up directly from the same workspace.

**What happens on failure:** TypeScript type errors (e.g. a function called with wrong argument types) fail the build with exact file:line:column references; nothing downstream runs.

**How developers are notified:** GitHub PR check ❌ "Build failed"; Jenkins console shows the `tsc` compiler error output verbatim.

---

### Stage 11 — Security Scan

**What happens:** Automated tools scan dependencies and source code for known vulnerabilities and insecure patterns (DevSecOps, Part 1 topic 21).

**Which tool performs it:** `npm audit` (dependency CVEs), and optionally Snyk or a SAST tool for source-level issues.

**Input:** `package-lock.json` (for dependency scanning) and source code (for SAST).

**Output:** A vulnerability report categorized by severity (low/moderate/high/critical).

**Configuration required:** An audit threshold in the pipeline, e.g. fail only on high/critical:
```bash
npm audit --audit-level=high
```

**Where output is stored:** Jenkins console + an archived JSON report; in mature setups, results are also pushed to a central security dashboard (e.g. Snyk's web UI) for tracking across all repos.

**How the next stage receives it:** Pass/fail gate only — a clean scan allows Docker Build to proceed.

**What happens on failure:** Pipeline stops; the specific vulnerable package, version, and CVE ID are listed (e.g. `lodash@4.17.15 — CVE-2020-8203 — Prototype Pollution`).

**How developers are notified:** GitHub PR check ❌ "Security Scan failed"; developer runs `npm audit fix` or manually bumps the vulnerable dependency.

---

### Stage 12 — Docker Build

**What happens:** The application (its compiled `dist/` output plus a minimal runtime) is packaged into an immutable container image, layer by layer, per the instructions in a `Dockerfile`.

**Which tool performs it:** Docker Engine (via the `docker build` CLI command, run by Jenkins on a build agent that has Docker installed — Part 10 covers giving Jenkins Docker access).

**Input:** The `Dockerfile`, the `dist/` build output, and any files not excluded by `.dockerignore`.

**Output:** A local image in the Docker daemon's image store, identified by a temporary build ID until tagged.

**Configuration required:** A production-ready multi-stage `Dockerfile` (Parts 6-7) and a `.dockerignore` excluding `node_modules`, `.git`, `*.md`.

**Command:**
```bash
docker build -t node-order-service:a1b2c3d .
```

**Where output is stored:** The local Docker daemon's image cache on the Jenkins build agent — not yet shared with anyone else.

**How the next stage receives it:** The next stage (Docker Image / tagging + push) operates on this same image by its tag/ID, still on the same machine.

**What happens on failure:** A missing file referenced by `COPY`, a failing `RUN` command inside the Dockerfile (e.g. `npm ci` failing inside the image due to a platform mismatch), or insufficient disk space all fail this step.

**How developers are notified:** GitHub PR check ❌ "Docker Build failed"; Jenkins console shows exactly which Dockerfile line/layer failed.

---

### Stage 13 — Docker Image

**What happens:** The successfully built image is tagged with meaningful, traceable identifiers.

**Which tool performs it:** `docker tag` (Docker CLI).

**Input:** The freshly built image from Stage 12.

**Output:** The same image, now referenced by one or more human/machine-meaningful tags.

**Configuration required:** A tagging convention (Part 16) — this documentation uses the Git commit SHA as the primary immutable tag, never relying on `latest` for deployments:
```bash
docker tag node-order-service:a1b2c3d localhost:5000/node-order-service:a1b2c3d
docker tag node-order-service:a1b2c3d localhost:5000/node-order-service:latest
```

**Where output is stored:** Still only in the local Docker daemon at this point — tagging doesn't move the image anywhere yet.

**How the next stage receives it:** The tagged image reference (`localhost:5000/node-order-service:a1b2c3d`) is what gets pushed in the next stage.

**What happens on failure:** Tagging essentially never fails unless the source image ID no longer exists (rare, would indicate a build-agent disk cleanup race condition).

**How developers are notified:** N/A — this is an internal, near-instant step with no meaningful failure mode to report.

---

### Stage 14 — Container Registry

**What happens:** The tagged image is uploaded (pushed) to a centralized registry, making it available to any machine authorized to pull it (Kubernetes nodes, other developers, other pipelines).

**Which tool performs it:** `docker push`, targeting a registry — this documentation's local setup uses a **local Docker Registry** at `localhost:5000` (Part 12); cloud parts later use Azure Container Registry / Amazon ECR.

**Input:** The tagged image reference.

**Output:** The image's layers uploaded and stored in the registry, addressable by `<registry>/<image>:<tag>`.

**Configuration required:** The registry must be running and reachable; for a local insecure registry, Docker's daemon needs `insecure-registries` configured (Part 12 shows this exact configuration).

**Command:**
```bash
docker push localhost:5000/node-order-service:a1b2c3d
```

**Where output is stored:** The registry's backing storage (a Docker volume for the local registry container; blob storage in cloud registries).

**How the next stage receives it:** The CD Pipeline references this exact `registry/image:tag` string when instructing Kubernetes (or another target) to pull and run it.

**What happens on failure:** Network failure to the registry, registry disk full, or authentication failure (for private cloud registries) all fail the push — deployment cannot proceed without a successfully pushed image.

**How developers are notified:** GitHub PR check / Jenkins console shows ❌ "Docker Push failed" with the exact registry error (e.g. `connection refused` if the local registry container isn't running).

---

### Stage 15 — CD Pipeline

**What happens:** A separate pipeline (or a continuation of the same Jenkins pipeline) takes the now-registry-hosted image and orchestrates getting it running in a target environment.

**Which tool performs it:** Jenkins (continuing the same `Jenkinsfile`, in later `stage {}` blocks — Part 12), or a dedicated CD tool/GitOps agent in more advanced setups (Part 1 topic 22).

**Input:** The specific image tag that just passed CI and was pushed to the registry (never a rebuild — the exact same bytes that were tested).

**Output:** A deployment instruction/manifest referencing that exact image tag.

**Configuration required:** Deployment target credentials (kubeconfig for Kubernetes, SSH keys for a VM, cloud CLI credentials for App Service/ECS) stored in Jenkins Credentials (Part 15), never hardcoded in the pipeline script.

**Where output is stored:** N/A — this stage is orchestration logic, not an artifact-producing stage.

**How the next stage receives it:** The CD Pipeline stage directly invokes the Deployment stage's commands (`kubectl apply`, `docker run`, `az webapp deploy`, etc.) as its next step.

**What happens on failure:** If credentials are invalid or the target cluster/server is unreachable, the CD stage fails before any deployment command executes — the currently running production version is untouched and continues serving traffic.

**How developers are notified:** Jenkins pipeline stage view shows ❌ at "CD Pipeline"/"Deploy"; Slack notification sent to the team channel (not just the PR, since this may run post-merge, disconnected from the original PR).

---

### Stage 16 — Deployment

**What happens:** The concrete action of instructing the target platform to run the new image, replacing (per the chosen strategy — Part 1 topics 24-28) the currently running version.

**Which tool performs it:** `kubectl` (Kubernetes), `docker run`/`docker compose up -d` (single VM/local), `az webapp deploy` (Azure App Service), or `aws ecs update-service` (ECS) — Parts 19-24 cover each in detail.

**Input:** The registry image reference and a deployment manifest (Kubernetes YAML, Compose file, or platform-specific config).

**Output:** New container instance(s) instructed to start on the target platform.

**Configuration required:** The manifest itself (`deployment.yaml` for Kubernetes — Part 18) must already exist and be updated with the new image tag, e.g.:
```bash
kubectl set image deployment/node-order-service node-order-service=localhost:5000/node-order-service:a1b2c3d
```

**Where output is stored:** The target platform's own state store (Kubernetes' `etcd`, Part 17) now reflects the new desired image.

**How the next stage receives it:** The platform (Kubernetes/VM/etc.) itself takes over execution — starting containers, which then must pass Health Checks before being considered live.

**What happens on failure:** An invalid manifest, insufficient cluster resources, or an unreachable registry from the cluster's nodes causes the deployment command itself to fail or the resulting pods to fail to schedule — the previous version keeps running (with Rolling/Canary/Blue-Green strategies).

**How developers are notified:** `kubectl rollout status` blocking in the Jenkins console will show timeout/failure; Jenkins marks the stage red and notifies via Slack; in a fully automated setup, an automatic rollback (`kubectl rollout undo`) is also triggered (Part 19).

---

### Stage 17 — Kubernetes / VM / App Service / ECS

**What happens:** The target compute platform actually schedules, starts, and runs the new container(s), replacing or joining existing running instances according to the deployment strategy.

**Which tool performs it:** Kubernetes' own control plane (kube-scheduler, kubelet — Part 17 covers this deeply), or the equivalent mechanism on a VM (systemd/Docker directly), Azure App Service's platform, or AWS ECS's task scheduler.

**Input:** The desired-state manifest from Stage 16.

**Output:** Running container(s)/Pod(s) with assigned network endpoints.

**Configuration required:** Cluster/platform must already be provisioned (Part 18 for local Kubernetes) with sufficient CPU/memory capacity and correct networking (Services, Ingress) already defined.

**Where output is stored:** The platform's live runtime state (which Pods/containers are running, on which nodes) — visible via `kubectl get pods`.

**How the next stage receives it:** Once a container starts, the platform immediately begins running the configured Health Checks against it before routing any real traffic to it.

**What happens on failure:** `ImagePullBackOff` (image reference wrong/registry unreachable), `CrashLoopBackOff` (container starts then immediately exits — usually a startup error or missing env var), or insufficient node resources (`Pending` pod) — all covered with commands in Part 28.

**How developers are notified:** `kubectl get pods` shows the exact failure state; if integrated with monitoring (Part 27), an alert fires automatically for pods stuck in a bad state for too long.

---

### Stage 18 — Health Checks

**What happens:** The platform actively probes the running container to determine if it's alive and ready to receive traffic, before including it in load-balanced traffic routing.

**Which tool performs it:** Kubernetes' **liveness** and **readiness** probes (Part 17/20), configured per-container, hitting an HTTP endpoint, TCP port, or running a command.

**Input:** An HTTP endpoint the application exposes specifically for this purpose, e.g. `GET /healthz`.

**Output:** A boolean "healthy"/"unhealthy" signal, re-evaluated on a fixed interval for the container's entire lifetime (not just once at startup).

**Configuration required:** The application must implement the health endpoint, and the manifest must define the probe:
```yaml
readinessProbe:
  httpGet: { path: /healthz, port: 4003 }
  initialDelaySeconds: 5
  periodSeconds: 10
```

**Where output is stored:** Kubernetes' internal Pod status (`Ready` condition), queryable via `kubectl describe pod`.

**How the next stage receives it:** Only Pods marked `Ready` are added to a Service's load-balancing endpoint list — this is literally how Monitoring/real traffic starts flowing to a newly deployed version.

**What happens on failure:** A failing readiness probe removes the Pod from traffic routing (without killing it) — the Deployment stage's rollout will never proceed past this Pod, effectively halting/failing the rollout automatically. A failing liveness probe causes Kubernetes to kill and restart the container entirely.

**How developers are notified:** `kubectl rollout status` (running inside the Jenkins CD stage) times out and fails the pipeline; `kubectl get events` shows `Readiness probe failed: HTTP probe failed with statuscode: 500`.

---

### Stage 19 — Monitoring

**What happens:** Once live, the running application's operational metrics are continuously collected to track its health over time (not just at deploy time).

**Which tool performs it:** Prometheus (scraping metrics) + Grafana (visualizing them) — Part 27.

**Input:** A `/metrics` endpoint exposed by the application (via `prom-client` for Node.js) and Kubernetes' own resource metrics (via `metrics-server`/`kube-state-metrics`).

**Output:** Time-series data: request rate, error rate, latency percentiles, CPU/memory usage, Pod restart counts.

**Configuration required:** A `ServiceMonitor` (if using the Prometheus Operator) or static scrape config pointing Prometheus at the service's metrics endpoint.

**Where output is stored:** Prometheus' time-series database (persisted to disk, typically with a retention window of 15-30 days locally, longer in cloud setups using remote storage).

**How the next stage receives it:** The same metrics feed both Grafana dashboards AND the Alerting rules engine simultaneously — Logging and Alerts run in parallel to Monitoring, not strictly after it.

**What happens on failure:** If Prometheus itself can't scrape a target (target down, network policy blocking it), the target shows as "down" in Prometheus' own UI — a meta-failure that itself should be alerted on.

**How developers are notified:** Dashboards are pull-based (someone has to look); genuine push notifications happen via the Alerts stage below, driven by rules evaluated against this same metric data.

---

### Stage 20 — Logging

**What happens:** Every meaningful application event (requests, errors, warnings) is captured as a discrete log line and shipped off the ephemeral container to durable, centralized storage.

**Which tool performs it:** Application writes structured JSON to stdout (via `pino`/`winston`); a log agent (Fluent Bit/Promtail, running as a Kubernetes DaemonSet) tails container logs and ships them to Loki or Elasticsearch.

**Input:** Raw stdout/stderr streams from every running container.

**Output:** Centrally indexed, searchable log entries, each tagged with Pod name, namespace, and timestamp.

**Configuration required:** A DaemonSet manifest for the log shipper (deployed once per cluster, Part 27), and the application must log to stdout — never to a local file inside the container (containers are ephemeral; a local file is lost on restart).

**Where output is stored:** Loki/Elasticsearch's backing storage — durable, outliving any individual container's lifetime.

**How the next stage receives it:** Log-based alert rules (e.g. "more than 50 ERROR-level logs in 5 minutes") feed into the same Alerts stage as metric-based rules.

**What happens on failure:** If the log shipper itself crashes or falls behind, logs from that window are effectively lost for querying — a known operational risk, mitigated by monitoring the log pipeline's own health.

**How developers are notified:** Engineers actively query logs (Kibana/Grafana Explore) when investigating an incident — this stage is mostly pull-based, feeding the Alerts stage for the push-based cases.

---

### Stage 21 — Alerts

**What happens:** Predefined rules continuously evaluate metrics and logs; when a threshold is breached, a notification is actively pushed to the responsible humans.

**Which tool performs it:** Prometheus Alertmanager (metric-based rules), evaluated continuously; routes notifications to Slack, PagerDuty, or email.

**Input:** Metric/log data from Stages 19-20, plus alert rule definitions.

**Output:** A fired alert, routed and possibly deduplicated/grouped with related alerts.

**Configuration required:** An `AlertRule` such as:
```yaml
- alert: HighErrorRate
  expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.05
  for: 5m
  labels: { severity: critical }
  annotations: { summary: "node-order-service error rate above 5%" }
```

**Where output is stored:** Alertmanager's own state (for deduplication/silencing); a permanent record in the incident-management tool (PagerDuty/Opsgenie) once routed there.

**How the next stage receives it:** A fired critical alert is what actually pages the on-call engineer, who then investigates/rolls back — closing the loop back to Stage 1 (Developer) if a fix is needed.

**What happens on failure:** A misconfigured alert (wrong threshold, missing `for:` duration causing flapping/noisy alerts) either fails to fire when it should ("silent outage") or fires too often ("alert fatigue") — both are considered incidents in their own right and are periodically reviewed/tuned.

**How developers are notified:** Directly — this stage's entire purpose IS the notification (Slack message, PagerDuty phone call/push notification, email) to the on-call engineer.

---

### Stage 22 — Production

**What happens:** The application is now live, serving real user traffic, continuously observed by the Monitoring/Logging/Alerts loop above.

**Which tool performs it:** The full running stack (Kubernetes cluster, load balancer/Ingress, databases) — no single "tool," this is the steady-state operational condition.

**Input:** Real user HTTP requests.

**Output:** Real user-facing responses; continuous telemetry feeding back into Stages 19-21.

**Configuration required:** Production-grade resource limits, replica counts, autoscaling (HPA — Part 20), backups, and TLS certificates all must be correctly configured before this point is trustworthy.

**Where output is stored:** N/A — Production is the live system itself, not an artifact.

**How the next stage receives it:** There is no "next" stage in a single pass — instead, Production **feeds back** into Stage 1: real-world usage surfaces new bugs/feature requests, which become the next Developer task, closing the DevOps loop described in Part 1, topic 1.

**What happens on failure:** A production incident triggers Alerts (Stage 21), an on-call response, a fix that re-enters the lifecycle at Stage 1/2, and ideally a blameless postmortem documenting root cause and prevention.

**How developers are notified:** Ongoing, via dashboards (pull) and alerts (push) for as long as the application remains live.

---

## End-to-End Artifact Flow Summary

```text
Source code (Git)
   → node_modules (Install Dependencies, ephemeral)
   → dist/ build output (Build, ephemeral → copied into image)
   → Docker image (Docker Build, local to build agent)
   → Tagged image (Docker Image, local to build agent)
   → Pushed image (Container Registry, durable, shared)
   → Deployment manifest referencing the pushed image (CD Pipeline)
   → Running Pods (Kubernetes/VM/App Service/ECS)
   → Metrics + Logs (Monitoring/Logging, durable, queryable)
   → Alerts (transient notifications, historical record in incident tool)
```

Notice the two genuinely **durable, shared** artifacts in this entire chain are: (1) the Git commit history, and (2) the pushed Docker image in the registry. Everything else (`node_modules`, `dist/`, the local unpushed image) is disposable/regenerable — this is intentional: a build should be fully reproducible from Git alone, and a running system should be fully reproducible from the registry image alone.

---

```text
COMPLETED:
Part 2 — Complete DevOps Lifecycle

NEXT:
Part 3 — Git and Source Control
```

Say **CONTINUE** to generate Part 3.
