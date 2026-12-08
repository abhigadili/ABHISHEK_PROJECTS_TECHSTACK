# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 1 — DEVOPS FUNDAMENTALS

> Primary stack used throughout every example in this documentation: **React.js + Vite + TypeScript** (frontend) and **Node.js + Express + TypeScript** (backend). Project names, ports, and folder structures introduced here will stay identical in every later part.

---

### 1. What is DevOps?

**What it is:**
DevOps is a combination of **culture, practices, and tooling** that unifies software development (Dev) and IT operations (Ops) so that code can be built, tested, and released to users **faster, more frequently, and more reliably**. It is not a job title or a single tool — it's an engineering discipline that treats "getting code safely into production" as a first-class, automated, repeatable process rather than a manual, once-a-quarter event.

**Why it exists / problem it solves:**
Before DevOps, developers wrote code and "threw it over the wall" to a separate operations team who had to figure out how to run it, with no shared tooling, no shared responsibility, and no shared visibility into failures. DevOps removes that wall by making the same team (or tightly collaborating teams) responsible for both writing the code and keeping it running in production.

**How it works internally:**
DevOps is implemented as a **loop**, not a line:
```text
   Plan → Code → Build → Test → Release → Deploy → Operate → Monitor
     ↑                                                          │
     └──────────────────── feedback ───────────────────────────┘
```
Every stage is automated wherever possible (via CI/CD pipelines, Infrastructure as Code, container orchestration) so that a change can move through the entire loop in minutes instead of weeks, and any failure in production feeds back into planning almost immediately.

**Real-world example:**
Netflix pushes thousands of production changes per day. This is only possible because every commit automatically goes through automated tests, canary deployment, and automated rollback — no human manually SSHes into a server to "deploy."

**React/Node.js example:**
In this documentation's project, a developer who fixes a bug in `node-user-service` pushes to Git. Within minutes, Jenkins builds it, tests it, packages it into a Docker image, and (once later parts implement it) redeploys it — with zero manual server access.

**Where it fits in the lifecycle:**
DevOps is the umbrella that contains every other topic in this document — Git, CI, CD, Docker, Kubernetes, monitoring — they are all *implementations* of the DevOps philosophy.

---

### 2. Why DevOps is Required

**What it is:**
DevOps is required because modern software must ship **frequently, safely, and at scale**, and manual processes cannot keep up with that demand without introducing errors, delay, and burnout.

**Why it exists / problem it solves:**
Business requirements today (rapid feature delivery, 24/7 uptime, fast incident recovery, multiple environments, microservices, cloud infrastructure) are impossible to satisfy through manual deployment run-books and siloed teams.

**How it works internally:**
DevOps addresses this via **automation + measurement**: every manual step (build, test, deploy, provision infrastructure) is turned into code and executed by machines, and every outcome (deployment success rate, mean time to recovery, lead time for changes) is measured so teams can improve continuously (the "DORA metrics").

**Real-world example:**
A company that deploys manually once a month accumulates large, risky changesets. If something breaks, it's hard to know which of the hundred changes caused it. A company using DevOps deploys many small changes per day — if something breaks, it's obvious which tiny change caused it, and rollback is instant.

**React/Node.js example:**
If `react-portal` and `node-order-service` are updated together but deployed manually every 3 weeks, a bug touching both could take days to isolate. With DevOps automation, each service deploys independently and immediately, so failures are isolated to a single, small change.

**Where it fits in the lifecycle:**
This is the *motivation* behind every stage of the lifecycle described in Part 2.

---

### 3. Problems Before DevOps

**What it is:**
The pre-DevOps era (roughly pre-2009) was dominated by the **Waterfall model** combined with siloed Dev and Ops teams.

**Why it exists / problem it solves:**
Understanding these problems is what justifies every DevOps practice that follows — each modern practice was invented to directly kill one of these problems.

**How it worked (the old way) — and what went wrong:**
- Long release cycles (months/quarters) → large, risky deployments.
- Manual deployments → human error, inconsistent environments ("works on my machine").
- Dev team not responsible for production → no incentive to write operable code.
- Ops team not involved early → surprises during deployment ("we didn't know this needed Redis").
- No automated testing → bugs found late, expensive to fix.
- No monitoring feedback loop → outages discovered by customers, not the team.
- Manual server configuration → "snowflake servers" that could never be reliably recreated.

**Real-world example:**
The classic "works on my machine" problem: a developer's laptop has Node 18, the production server has Node 14 installed manually two years ago by someone who has since left the company. The app fails in production despite working perfectly in development.

**React/Node.js example:**
Without DevOps: a developer manually zips a `react-app/build` folder and emails it to an ops engineer who manually copies it to an Nginx server via FTP, hoping the Nginx config wasn't accidentally different from last time.

**Where it fits in the lifecycle:**
This is the "before" state. Every other topic in this Part 1 is the "after" — the specific fix for one of these problems.

---

### 4. Development vs Operations

**What it is:**
**Development (Dev)** is the practice of designing, writing, and testing application code. **Operations (Ops)** is the practice of provisioning, configuring, running, securing, and maintaining the infrastructure that code runs on (servers, networks, databases, monitoring).

**Why it exists / problem it solves:**
These are genuinely different skill sets (writing a React component vs. tuning a Linux kernel parameter), so historically they were organized as separate teams — but that separation is exactly what caused the "problems before DevOps" above.

**How it works internally:**
| Aspect | Development | Operations |
|---|---|---|
| Goal | Ship new features fast | Keep systems stable |
| Artifact | Source code | Running infrastructure |
| Tools | IDE, Git, npm, test frameworks | Servers, Kubernetes, monitoring, firewalls |
| Success metric | Feature velocity | Uptime, reliability |

DevOps does not eliminate these two skill sets — it makes **one team (or tightly-collaborating teams) own both**, using automation to bridge them.

**Real-world example:**
In a DevOps team, the same engineer who wrote a new API endpoint in `node-order-service` also writes the Kubernetes deployment YAML and the alert rule that pages them if that endpoint starts erroring.

**React/Node.js example:**
A frontend developer building `react-dashboard` also owns the Dockerfile and Nginx config that serve it in production — not a separate, disconnected ops team.

**Where it fits in the lifecycle:**
Dev owns "Plan → Code → Build → Test." Ops owns "Deploy → Operate → Monitor." DevOps merges responsibility across the whole loop.

---

### 5. Dev vs Ops Collaboration

**What it is:**
The practical mechanisms by which developers and operations engineers work together continuously rather than handing off work at the end of a release.

**Why it exists / problem it solves:**
Even with a "DevOps team," people still specialize. Collaboration mechanisms (shared pipelines, shared dashboards, blameless postmortems, on-call rotations that include developers) are what actually make the DevOps philosophy function day-to-day.

**How it works internally:**
- **Shared pipeline**: Dev and Ops both look at the same Jenkins pipeline — Dev owns the `test`/`build` stages, Ops owns the `deploy`/`monitor` stages, but both are visible to everyone in the same `Jenkinsfile`.
- **Shared on-call**: developers are on the pager rotation for the services they write, so they feel the operational pain of bad code directly.
- **Blameless postmortems**: when `node-auth-service` goes down, the team documents *what* broke and *how to prevent it*, not *who* broke it.
- **Infrastructure as Code reviewed like application code**: Ops changes (Kubernetes YAML, Terraform) go through the same Git pull-request review process as application code.

**Real-world example:**
At Google/Amazon-style SRE culture, "you build it, you run it" means the team that wrote a service is paged when it fails — this collaboration is structural, not optional.

**React/Node.js example:**
The engineer who added a new `/api/orders` endpoint to `node-order-service` also updates the readiness probe path in its Kubernetes manifest, because they know the endpoint's actual health-check requirements better than anyone else.

**Where it fits in the lifecycle:**
This collaboration is what makes every stage from "Code Review" through "Monitoring" (Part 2) function as a continuous loop instead of a relay race with dropped batons.

---

### 6. CI (Continuous Integration)

**What it is:**
Continuous Integration is the practice of merging all developers' code changes into a shared main branch **frequently** (multiple times a day), with every merge automatically built and tested.

**Why it exists / problem it solves:**
Before CI, developers worked in long-lived branches for weeks, then faced painful "integration hell" when merging — massive merge conflicts and bugs that only appeared when everyone's code came together at once. CI catches integration problems within minutes of them being introduced, not weeks later.

**How it works internally:**
```text
Developer commits → git push → CI server detects change (webhook/poll)
   → checkout code → install dependencies → lint → run tests → build
   → report pass/fail back to the developer
```
This entire sequence runs automatically, every time, for every push — usually within a few minutes.

**Real-world example:**
A team of 10 developers all pushing to `main` daily; each push triggers an automatic build+test cycle. If developer A's change breaks the build, the whole team is notified within minutes — before B and C build on top of the broken code.

**React/Node.js example:**
Every push to `react-portal` triggers: `npm ci` → `npm run lint` → `npm run test` → `npm run build`. If any step fails, Jenkins marks the build red and the developer is notified immediately, instead of the broken build being discovered when someone else pulls it three days later.

**Where it fits in the lifecycle:**
CI covers the "Code Review → Build → Test" stages of the lifecycle in Part 2. It stops at "build a validated artifact" — it does **not** deploy that artifact.

---

### 7. Continuous Delivery

**What it is:**
Continuous Delivery (CD) extends CI by ensuring that **every change that passes automated tests is automatically packaged into a deployable artifact and is always in a releasable state** — but the final push to production still requires a **manual approval/trigger**.

**Why it exists / problem it solves:**
Solves "we finished the feature three weeks ago but it's still not in production because deploying is a scary manual process." With Continuous Delivery, deploying is a single button click because everything up to that point is already automated and verified.

**How it works internally:**
```text
CI (build + test passes)
   ↓
Package artifact (Docker image, npm package, etc.)
   ↓
Deploy automatically to staging
   ↓
Run additional automated tests (integration/E2E) on staging
   ↓
⏸ WAIT for human approval
   ↓
Deploy to production (manual trigger, automated execution)
```

**Real-world example:**
A bank's software: every change is automatically tested and staged, but a release manager clicks "Approve" before it reaches production customers, satisfying regulatory/compliance requirements.

**React/Node.js example:**
`node-user-service`'s Docker image is automatically built and deployed to a staging Kubernetes namespace after every merge. A team lead reviews the staging environment, then clicks "Deploy to Production" in Jenkins, which runs the already-tested, already-built image — no rebuild, no surprises.

**Where it fits in the lifecycle:**
Continuous Delivery covers "Build → Test → Docker Build → Registry → Staging Deployment," stopping just before the final production push (which needs a human).

---

### 8. Continuous Deployment

**What it is:**
Continuous Deployment goes one step further than Continuous Delivery: **every change that passes all automated tests is automatically deployed to production, with no human approval step at all.**

**Why it exists / problem it solves:**
For high-velocity products (SaaS, consumer web apps) where the team trusts its automated test suite completely, removing the manual gate means features and fixes reach users in minutes instead of days, maximizing feedback speed.

**How it works internally:**
```text
CI (build + test passes)
   ↓
Package artifact
   ↓
Deploy to staging + automated tests
   ↓
Deploy to production AUTOMATICALLY (no human click)
   ↓
Automated health checks + automated rollback if they fail
```

**Real-world example:**
Facebook/Meta historically deployed to production many times per day, fully automated, relying on feature flags and automated canary analysis instead of a human clicking "approve" for each change.

**React/Node.js example:**
Once this documentation's Kubernetes CI/CD pipeline (Part 19) is complete, a merged PR to `node-product-service` can automatically trigger `kubectl set image` on the production deployment, with a readiness-probe-based rollout and automatic rollback on failure — no person involved after the code review approval.

**Where it fits in the lifecycle:**
Continuous Deployment covers the **entire lifecycle end-to-end**, including the final "Deployment → Production" stage, fully automated.

---

### 9. CI vs CD (Disambiguation)

**What it is:**
A direct comparison table clarifying the three terms that are frequently confused.

| Term | Automated up to... | Human gate before prod? |
|---|---|---|
| **Continuous Integration** | A tested, merged build | N/A — doesn't deploy at all |
| **Continuous Delivery** | A deployable artifact staged and verified | **Yes** — manual click to release |
| **Continuous Deployment** | Live in production | **No** — fully automatic |

**Why it exists / problem it solves:**
"CI/CD" is often used as one blurred phrase; teams need to explicitly decide (and document) which of the two CDs they are actually implementing, because it changes how much automated test coverage and monitoring must exist before it's safe.

**How it works internally:**
The decision of "Delivery vs Deployment" is usually encoded as a single flag/stage in the pipeline: a manual `input` step in a Jenkinsfile (Delivery) vs. no such step (Deployment).

**Real-world example:**
Regulated industries (finance, healthcare) almost always use Continuous **Delivery** (manual approval, for audit trails), while consumer tech startups often use Continuous **Deployment** for speed.

**React/Node.js example:** In this documentation, `react-portal` and the Node microservices will use **Continuous Delivery** locally (Jenkins pauses for `input` before production-namespace deploy) and later show how removing that `input` step converts it into Continuous Deployment.

**Where it fits in the lifecycle:**
This distinction determines exactly where the human-in-the-loop gate (if any) sits in the Part 2 lifecycle diagram.

---

### 10. Continuous Testing

**What it is:**
Continuous Testing is the practice of running automated tests **at every stage** of the pipeline (not just once), so quality is verified continuously rather than in one late "QA phase."

**Why it exists / problem it solves:**
Traditional QA happened once, right before release, as a bottleneck. Continuous Testing shifts testing "left" (earlier) and spreads it across the whole pipeline, catching issues at the cheapest possible point to fix them.

**How it works internally:**
```text
Unit Tests        → run on every commit (seconds)
Integration Tests → run on every merge to main (minutes)
Contract Tests     → run when an API changes
E2E Tests          → run on staging deployment
Performance Tests  → run nightly or pre-release
Security Scans     → run on every build
```
Each test type has a different cost/speed trade-off, so they run at different pipeline stages — fast/cheap tests run first and most often; slow/expensive tests run less frequently.

**Real-world example:**
Amazon runs thousands of automated tests per deployment pipeline, layered by speed — unit tests fail a build in under a minute, while a full regression suite might run only against a release candidate.

**React/Node.js example:**
`node-auth-service`'s Jenkinsfile runs Jest unit tests on every push (fast), but its Postman/Newman integration test suite (hitting a real Dockerized Postgres) only runs after the Docker image is built, since it needs a running container.

**Where it fits in the lifecycle:**
Continuous Testing isn't a single stage — it's layered across "Lint → Unit Tests → Build → Docker Build → Health Checks" in Part 2.

---

### 11. Continuous Integration Workflow

**What it is:**
The concrete, ordered set of automated steps a CI system executes for every code change.

**How it works internally (step by step):**
```text
1. Developer writes code locally
2. git add / git commit
3. git push (to a feature branch)
4. Pull Request opened
5. CI server detects the push (webhook)
6. Checkout the exact commit into a clean workspace
7. Install dependencies (npm ci — not npm install, for reproducibility)
8. Run static analysis / lint (ESLint, Prettier check)
9. Run unit tests (Jest/Vitest)
10. Run type checking (tsc --noEmit)
11. Build the application (npm run build)
12. Report status back to the Pull Request (✅ or ❌)
```

**Real-world example:**
GitHub Actions/Jenkins posting a green checkmark or red X directly on a GitHub Pull Request, blocking the "Merge" button until it turns green.

**React/Node.js example:**
```text
git push origin feature/add-login-form
   → Jenkins webhook triggers job "react-portal-ci"
   → npm ci (installs exact package-lock.json versions)
   → npm run lint (ESLint)
   → npm run test -- --coverage (Vitest)
   → tsc --noEmit (TypeScript type-check)
   → npm run build (Vite production build)
   → Jenkins reports SUCCESS to the GitHub PR
```

**Where it fits in the lifecycle:**
This is the literal, expanded version of the "CI Pipeline → Install Dependencies → Lint → Unit Tests → Build" stages in Part 2.

---

### 12. Continuous Delivery Workflow

**What it is:**
The extended workflow that takes a CI-validated build and prepares/stages it for release.

**How it works internally (step by step):**
```text
1. CI workflow completes successfully (see above)
2. Docker image is built from the validated build output
3. Docker image is tagged (e.g. git commit SHA) and pushed to a registry
4. Image is automatically deployed to a Staging environment
5. Automated smoke tests / E2E tests run against Staging
6. Release notes / changelog generated
7. Pipeline pauses at a manual approval gate ("Promote to Production?")
8. On approval, the exact same image is deployed to Production
```

**Real-world example:**
A pipeline dashboard showing "Staging: ✅ Deployed | Production: ⏸ Awaiting Approval" — the release manager reviews and clicks promote.

**React/Node.js example:**
```text
Docker image node-order-service:a1b2c3d built & pushed to localhost:5000
   → deployed to k8s namespace "staging"
   → Newman runs API contract tests against staging
   → Jenkins pipeline halts on an `input` step: "Deploy a1b2c3d to production?"
   → Human clicks Proceed
   → same image a1b2c3d deployed to k8s namespace "production"
```
Note: the **same immutable image** is promoted between environments — it is never rebuilt, which guarantees staging and production run byte-for-byte identical code.

**Where it fits in the lifecycle:**
Covers "Docker Image → Container Registry → CD Pipeline → (Staging) Deployment" with an explicit manual gate before the final "Production" stage in Part 2.

---

### 13. Continuous Deployment Workflow

**What it is:**
Identical to the Continuous Delivery workflow above, minus the manual approval gate.

**How it works internally (step by step):**
```text
1-6. Same as Continuous Delivery (CI, Docker build/push, staging deploy, staging tests)
7. NO manual gate — pipeline proceeds automatically
8. Deploy to Production automatically
9. Automated post-deploy health checks run
10. If health checks fail → automatic rollback to previous version
11. If health checks pass → notify team (Slack/email) of successful auto-deploy
```

**Real-world example:**
Etsy historically deployed to production 50+ times per day, fully automated, relying on automated canary metrics instead of a human gate to decide whether a deploy is healthy.

**React/Node.js example:**
```text
Merge to main → CI passes → Docker image built/pushed
   → auto-deployed to k8s "production" namespace via kubectl rollout
   → kubectl rollout status waits for pods to become Ready
   → if rollout fails → automatic `kubectl rollout undo`
   → Slack message: "node-product-service v42 deployed successfully"
```

**Where it fits in the lifecycle:**
Covers the full Part 2 lifecycle end-to-end, with automated "Health Checks" directly gating "Production" with no human step.

---

### 14. Infrastructure as Code (IaC)

**What it is:**
Infrastructure as Code is the practice of defining and provisioning infrastructure (servers, networks, load balancers, Kubernetes clusters, DNS records) through **machine-readable configuration files** rather than manual point-and-click actions or ad-hoc shell commands.

**Why it exists / problem it solves:**
Manually-configured ("clicked together") infrastructure is unreproducible, undocumented, and prone to "configuration drift" (production quietly diverges from staging over months of manual tweaks). IaC makes infrastructure **versioned, reviewable, and reproducible** — you can recreate an entire environment from Git history.

**How it works internally:**
```text
Infrastructure definition (YAML/HCL file) committed to Git
   ↓
IaC tool reads the file (Terraform, Pulumi, or Kubernetes manifests/Helm)
   ↓
Tool computes a diff between "desired state" (the file) and "current state" (real infra)
   ↓
Tool applies only the necessary changes via cloud/platform APIs
```
This is the same "declarative + reconciliation" model Kubernetes itself uses internally (see Part 17).

**Real-world example:**
A Terraform file describing an AWS VPC, subnets, and an EKS cluster — running `terraform apply` recreates the exact same cloud environment in any AWS account, with a full history of every infrastructure change in Git.

**React/Node.js example:**
The Kubernetes YAML files this documentation builds in Part 18 (`namespace.yaml`, `deployment.yaml`, `service.yaml`) **are** Infrastructure as Code for `react-portal` and `node-user-service` — they fully define, in text, how many replicas run, what resources they get, and how they're exposed, and they live in Git right next to the application code.

**Where it fits in the lifecycle:**
IaC underlies the "Kubernetes/VM/App Service/ECS" stage of the Part 2 lifecycle — it's *how* that infrastructure exists and is changed.

---

### 15. Configuration Management

**What it is:**
Configuration Management is the practice of consistently managing the *state and settings* of already-provisioned systems (installed packages, running services, file permissions, config files) — distinct from IaC, which provisions the underlying infrastructure itself.

**Why it exists / problem it solves:**
Even with correctly-provisioned servers, they can drift out of a consistent state (different package versions, forgotten manual patches). Configuration management tools continuously enforce a defined, desired configuration.

**How it works internally:**
Tools like **Ansible, Chef, Puppet** read a declarative definition ("Nginx must be installed, version 1.24, with this config file, service must be running") and periodically (or on-demand) reconcile the actual machine to match it — conceptually identical to Kubernetes reconciling Pods to a Deployment spec, but applied to raw VMs/servers instead of containers.

**Real-world example:**
An Ansible playbook that ensures every VM in a fleet has the same version of Docker installed, the same `/etc/nginx/nginx.conf`, and the same firewall rules — run against 500 servers identically and idempotently.

**React/Node.js example:**
Before containerization, a team might use Ansible to ensure every server running `node-user-service` has Node.js 20 installed, the correct systemd unit file, and the same environment variables. **Docker (Part 5) has largely replaced the need for this at the application layer** by packaging the app with its exact runtime — Configuration Management still matters for the underlying host OS (e.g. configuring the Kubernetes nodes themselves).

**Where it fits in the lifecycle:**
Sits underneath "Kubernetes / VM" in Part 2 — it configures the **hosts** that eventually run your containers, while IaC provisions those hosts and Docker packages your application.

---

### 16. Containerization

**What it is:**
Containerization is packaging an application together with everything it needs to run (runtime, libraries, dependencies, configuration) into a single, portable unit called a **container image** that runs identically anywhere.

**Why it exists / problem it solves:**
Directly solves "works on my machine": if the container includes the exact Node.js version, exact npm packages, and exact OS libraries the app needs, it behaves identically on a developer's laptop, a CI server, and production — because it *is* the same filesystem and runtime everywhere, just running on a different host kernel.

**How it works internally:**
A container is **not** a lightweight VM. It's a set of standard Linux kernel features combined:
- **Namespaces** — isolate what the process can *see* (its own process list, network interfaces, filesystem mount points, hostname).
- **cgroups (control groups)** — limit what the process can *use* (CPU, memory, I/O).
- **Union filesystem (OverlayFS)** — layers a read-only image filesystem with a thin writable layer on top.

All containers on a host share the **same Linux kernel** — this is why containers start in milliseconds and use a fraction of the resources of a full VM.

**Real-world example:**
A company migrating from "each service on its own manually-configured VM" to "each service in a Docker container" typically reduces server count by 60-80% because many containers can safely share one host's kernel and be resource-limited via cgroups.

**React/Node.js example:**
`node-user-service`'s Docker image (built in Part 7) bundles Node.js 20, the exact npm dependencies from `package-lock.json`, and the compiled JavaScript — this exact image runs identically on a developer's Mac, the Jenkins build agent, and a production Kubernetes node.

**Where it fits in the lifecycle:**
This is the "Docker Build → Docker Image" stage of the Part 2 lifecycle — full technical depth is in Part 5.

---

### 17. Orchestration

**What it is:**
Container orchestration is the automated management of **many containers across many machines** — scheduling where containers run, restarting failed ones, scaling them up/down, load-balancing traffic between them, and rolling out updates without downtime.

**Why it exists / problem it solves:**
Docker alone answers "how do I package and run *one* container." It does not answer "I have 50 containers across 10 servers — which server should each run on, what happens when a server dies, how do I update all of them without downtime, how do traffic requests find the right container." Orchestration (Kubernetes) solves exactly that at scale.

**How it works internally (high level — full depth in Part 17):**
```text
You declare desired state: "I want 3 replicas of node-order-service, each with 256Mi memory"
   ↓
Orchestrator continuously compares desired state vs actual state
   ↓
If a container dies → orchestrator automatically starts a replacement
   ↓
If you scale to 5 replicas → orchestrator schedules 2 more onto available nodes
   ↓
Built-in load balancer (Service) distributes traffic across all healthy replicas
```

**Real-world example:**
Spotify runs thousands of microservice containers across a Kubernetes fleet; when a physical server fails, Kubernetes automatically reschedules the containers that were on it onto healthy nodes within seconds, with no human intervention.

**React/Node.js example:**
In Part 18, `node-product-service` will run as a Kubernetes **Deployment** with 3 replicas — if one pod crashes, Kubernetes' controller notices immediately (via the reconciliation loop) and starts a new pod automatically, and the `Service` continues routing traffic only to healthy pods.

**Where it fits in the lifecycle:**
This is the "Kubernetes" node of the Part 2 lifecycle diagram — everything after "Container Registry" that has to do with *running many containers reliably* is orchestration's job.

---

### 18. Monitoring

**What it is:**
Monitoring is the continuous collection and analysis of quantitative data (metrics) about running systems — CPU, memory, request rate, error rate, response time — used to detect problems and understand system health.

**Why it exists / problem it solves:**
Without monitoring, teams find out about outages when angry customers complain. Monitoring provides an objective, real-time picture of system health so problems are caught (and often fixed) before users notice.

**How it works internally:**
```text
Application/Infrastructure exposes metrics (e.g. an /metrics endpoint in Prometheus format)
   ↓
A metrics collector (Prometheus) scrapes those endpoints on an interval
   ↓
Metrics stored in a time-series database
   ↓
A visualization tool (Grafana) queries and graphs them
   ↓
Alert rules evaluate metrics continuously and fire notifications when thresholds are breached
```

**Real-world example:**
A Grafana dashboard showing CPU usage climbing to 95% across a Kubernetes cluster triggers a PagerDuty alert to the on-call engineer minutes before the service becomes unresponsive.

**React/Node.js example:**
`node-auth-service` exposes a `/metrics` endpoint (using `prom-client` npm package) reporting request count, request duration histograms, and error count. Prometheus scrapes it every 15 seconds; a Grafana panel shows "Auth Service P99 latency" in real time (full setup in Part 27).

**Where it fits in the lifecycle:**
This is the "Monitoring" stage after "Health Checks" in Part 2 — it runs continuously, forever, after deployment (not a one-time step).

---

### 19. Logging

**What it is:**
Logging is the practice of recording discrete, timestamped events (a request came in, an error occurred, a database query ran) emitted by an application or infrastructure component, typically as text or structured JSON.

**Why it exists / problem it solves:**
Metrics tell you *that* something is wrong (error rate spiked); logs tell you *why* (this exact request, from this user, hit this exact stack trace). They answer different questions and both are needed to debug production issues.

**How it works internally:**
```text
Application writes a log line (stdout, in a container — never to a local file)
   ↓
Container runtime captures stdout/stderr
   ↓
A log shipper/agent (Fluentd, Filebeat, Promtail) collects logs from every container
   ↓
Logs are shipped to a centralized store (Elasticsearch, Loki)
   ↓
Engineers query/search across ALL containers' logs in one place (Kibana, Grafana)
```
The critical DevOps principle here: containers are **ephemeral** — if you don't ship logs off the container immediately, they're lost the moment the container is deleted. That's why logs go to stdout, not to a file inside the container.

**Real-world example:**
An engineer searching Kibana for `traceId:abc123` and instantly seeing the exact request's path across five different microservices, each of which logged independently.

**React/Node.js example:**
`node-order-service` uses a structured logger (e.g. `pino`) writing JSON lines to stdout: `{"level":"error","service":"order-service","msg":"Payment gateway timeout","orderId":"1234","timestamp":"..."}`. In Kubernetes, these are automatically captured and can be shipped to Loki/Elasticsearch (Part 27).

**Where it fits in the lifecycle:**
Runs alongside Monitoring, feeding the same "Alerts" stage in Part 2 — but answering "why," where metrics answer "what."

---

### 20. Observability

**What it is:**
Observability is the broader property of a system being **understandable from the outside**, based on the data it emits — it's the combination of the **three pillars**: Metrics, Logs, and **Traces** (the path a single request takes across multiple services).

**Why it exists / problem it solves:**
Monitoring and logging alone tell you about known failure modes you thought to build dashboards/alerts for. Observability is about being able to answer **new, unanticipated questions** about system behavior without shipping new code — critical in microservice architectures where a single user request might touch 5+ services.

**How it works internally:**
```text
Request enters system → assigned a unique Trace ID
   ↓
Trace ID is propagated through every service call (HTTP headers)
   ↓
Each service reports a "span" (start time, duration, metadata) tagged with that Trace ID
   ↓
A tracing backend (Jaeger, via OpenTelemetry) reconstructs the full request path
   ↓
Engineer sees exactly which of the 5 services added 800ms of latency to a slow request
```

**Real-world example:**
Uber's microservices architecture relies heavily on distributed tracing (Jaeger, which Uber created) to diagnose latency in a system where one ride-booking request touches dozens of services.

**React/Node.js example:**
A slow page load in `react-dashboard` triggers a call to `node-user-service`, which calls `node-order-service`, which calls PostgreSQL. With OpenTelemetry instrumentation on all three, a trace shows the request spent 5ms in `user-service`, 900ms waiting on `order-service`'s database query, and 2ms in the frontend — instantly pinpointing the database call as the bottleneck.

**Where it fits in the lifecycle:**
Observability = Monitoring + Logging + Tracing combined; it spans the entire "Production" stage of the Part 2 lifecycle, continuously.

---

### 21. DevSecOps

**What it is:**
DevSecOps extends DevOps by integrating **security as an automated, continuous part of the pipeline** ("shifting security left") rather than a manual audit performed right before (or worse, after) release.

**Why it exists / problem it solves:**
Traditionally, security review happened at the very end of a release cycle (or via periodic external audits), often too late to fix issues without delaying release — or issues shipped to production undetected. DevSecOps catches vulnerabilities the moment they're introduced, in the same pipeline that builds and tests the code.

**How it works internally:**
```text
Every commit/build automatically runs:
   - Dependency scanning (npm audit, Snyk) — checks for known-vulnerable packages
   - SAST (Static Application Security Testing) — scans source code for insecure patterns
   - Secret scanning (gitleaks, TruffleHog) — blocks commits containing API keys/passwords
   - Container image scanning (Trivy, Grype) — checks the Docker image's OS packages for CVEs
   - DAST (Dynamic Application Security Testing) — attacks a running staging deployment
```
A failing security scan can (and should) fail the build, just like a failing unit test.

**Real-world example:**
The 2017 Equifax breach was caused by a known, publicly-disclosed vulnerability in Apache Struts that went unpatched for months — exactly the class of issue automated dependency scanning in a DevSecOps pipeline is designed to catch and block automatically.

**React/Node.js example:**
Jenkins runs `npm audit --audit-level=high` on every build of `node-payment-service`; if a critical vulnerability is found in a dependency, the pipeline fails before the Docker image is even built, forcing the dependency to be patched immediately (full detail in Part 15).

**Where it fits in the lifecycle:**
DevSecOps isn't a separate stage — it's a set of automated gates layered onto "Test," "Build," and "Docker Build" in the Part 2 lifecycle.

---

### 22. GitOps

**What it is:**
GitOps is an operating model where **Git is the single source of truth for the desired state of infrastructure and deployments**, and an automated agent continuously reconciles the live system to match what's declared in Git — deployments happen via `git push`, not via direct `kubectl`/CLI commands.

**Why it exists / problem it solves:**
When engineers deploy by running ad-hoc `kubectl apply` or `helm upgrade` commands from their laptops, there's no audit trail, no easy rollback, and cluster state can drift silently from what's documented. GitOps makes every infrastructure/deployment change go through a Pull Request — reviewed, versioned, and auditable, exactly like application code.

**How it works internally:**
```text
Engineer commits a change to a Kubernetes manifest in Git (e.g. image tag bump)
   ↓
Pull Request reviewed and merged
   ↓
A GitOps agent running IN the cluster (ArgoCD, Flux) detects the Git change
   ↓
Agent automatically applies the change to the cluster (pulls, doesn't get pushed to)
   ↓
Agent continuously compares live cluster state vs Git — auto-corrects any manual drift
```
The key inversion vs. traditional CD: instead of Jenkins *pushing* changes into the cluster with credentials, an in-cluster agent *pulls* changes from Git — the cluster never needs to expose deploy credentials to an external CI system.

**Real-world example:**
Intuit (creators of Argo CD) runs thousands of microservices where every deployment is a Git commit — rolling back a bad production deploy is literally `git revert`, and ArgoCD applies the reverted state automatically.

**React/Node.js example:**
Instead of Jenkins running `kubectl set image deployment/react-portal react-portal=react-portal:v43`, a GitOps pipeline updates a YAML file in a `k8s-manifests` Git repo (`image: react-portal:v43`), and ArgoCD, watching that repo, applies it to the cluster automatically — visible, reviewed, and reverted through Git history alone.

**Where it fits in the lifecycle:**
GitOps is an alternative implementation of the "CD Pipeline → Deployment" stages in Part 2 — this documentation's Jenkins-driven `kubectl apply` approach (Part 19) is the traditional "push" CD model; GitOps is the modern "pull" alternative, noted here for completeness.

---

### 23. Release Management

**What it is:**
Release management is the process of planning, scheduling, coordinating, and tracking **what** version of software goes to production, **when**, and communicating that to stakeholders — distinct from the technical deployment mechanism itself.

**Why it exists / problem it solves:**
Even with fully automated deployment pipelines, organizations still need to answer questions like: "What features are in version 2.4?", "Can we deploy during the holiday freeze?", "Which team needs to be on standby for this release?" Release management provides that coordination layer on top of technical CI/CD.

**How it works internally:**
- **Release versioning** (see Semantic Versioning, Part 3) tags exactly what code is in a release.
- **Changelogs** are generated automatically from commit messages/PR titles.
- **Release calendars/freezes** block deployments during high-risk periods (e.g., Black Friday for e-commerce).
- **Release notes** communicate what changed to internal stakeholders or customers.

**Real-world example:**
An e-commerce company enforces a "code freeze" from November 20 to December 1 — no releases except critical security hotfixes — because that's their highest-traffic sales period and any instability is unacceptable.

**React/Node.js example:**
Before tagging `v2.4.0` across `react-portal` and its four backing Node.js services, a release manager confirms all four services' changelogs, ensures database migrations (Part 34) are backward-compatible, and schedules the release window for a low-traffic time (2 AM).

**Where it fits in the lifecycle:**
Release management sits as governance *around* the "CD Pipeline → Deployment" stages — it decides *when* the fully-built, fully-tested pipeline is allowed to execute its final production step.

---

### 24. Deployment Strategies (Overview)

**What it is:**
A deployment strategy is the specific technique used to replace an old running version of an application with a new version **while it's serving live traffic**, balancing risk, downtime, and complexity.

**Why it exists / problem it solves:**
Naively stopping the old version and starting the new one causes downtime and, if the new version is broken, an outage with no easy recovery. Different strategies trade off speed, cost, and safety differently depending on the application's risk tolerance.

**How it works internally (comparison — details in the following four sub-sections):**
| Strategy | Downtime | Rollback speed | Infra cost | Risk exposure |
|---|---|---|---|---|
| Recreate | Yes | Slow (redeploy old) | Low (1 set of resources) | High (all users hit new version at once) |
| Rolling | No | Medium | Low | Medium (gradual) |
| Blue/Green | No | Instant (switch back) | High (2x resources briefly) | Low (test green before switching) |
| Canary | No | Fast (route back) | Medium | Very Low (tiny % of users exposed first) |

**Real-world example:**
A high-traffic checkout service would never use "Recreate" (guaranteed downtime during sales); it would use Canary to expose new code to 1% of users first.

**React/Node.js example:**
`react-portal` (low-risk, stateless static site) might safely use a simple **Rolling** deployment, while `node-payment-service` (high-risk, revenue-critical) uses **Canary** to limit blast radius of a bad release.

**Where it fits in the lifecycle:**
This choice determines exactly *how* the "Deployment" stage of Part 2 executes — Kubernetes supports all four natively or via extensions (Part 17-20).

---

### 25. Blue/Green Deployment

**What it is:**
Two identical, fully-provisioned production environments exist simultaneously — "Blue" (currently live) and "Green" (the new version). Traffic is switched from Blue to Green **instantly**, all at once, at the load balancer/router level.

**Why it exists / problem it solves:**
Provides **instant rollback**: if Green has a problem after the switch, traffic is instantly routed back to Blue, which was never touched or torn down.

**How it works internally:**
```text
1. Blue environment (v1) serving 100% of live traffic
2. Green environment (v2) deployed fully, in parallel, receiving ZERO live traffic
3. Run smoke tests against Green directly (not via public traffic)
4. Switch router/load-balancer to send 100% of traffic to Green
5. Monitor Green closely
6. If healthy after a soak period → decommission Blue
7. If unhealthy → switch router back to Blue instantly (near-zero downtime rollback)
```

**Real-world example:**
Many banking systems use Blue/Green for core transaction systems specifically because instant, guaranteed rollback is worth the doubled infrastructure cost during the deployment window.

**React/Node.js example:**
In Kubernetes, this is implemented with two full Deployments (`node-order-service-blue`, `node-order-service-green`) and a single `Service` whose selector is switched between them: `kubectl patch service node-order-service -p '{"spec":{"selector":{"version":"green"}}}'`.

**Where it fits in the lifecycle:**
A specific implementation choice for the "Deployment" stage in Part 2, favoring safety/rollback speed over infrastructure efficiency.

---

### 26. Canary Deployment

**What it is:**
A small percentage of production traffic (e.g., 5%) is routed to the new version while the vast majority (95%) continues hitting the old, stable version. If metrics stay healthy, traffic is gradually shifted until the new version handles 100%.

**Why it exists / problem it solves:**
Limits the "blast radius" of a bad release — if the new version has a critical bug, only a small fraction of users are ever affected, and it's caught by automated metrics before wide rollout.

**How it works internally:**
```text
1. Deploy new version (v2) alongside old version (v1) — both running
2. Route 5% of traffic to v2 (via Ingress weighting / service mesh)
3. Automatically compare error rate & latency: v2 vs v1
4. If v2 metrics are healthy → increase to 25%, then 50%, then 100%
5. If v2 metrics degrade at ANY step → automatically route all traffic back to v1
6. Once v2 is at 100% and stable → decommission v1
```

**Real-world example:**
Google and Netflix pioneered automated canary analysis (Netflix's "Kayenta" tool) that statistically compares canary vs baseline metrics and automatically aborts a bad rollout without human intervention.

**React/Node.js example:**
Using an Nginx Ingress with canary annotations, 10% of requests to `node-user-service` are routed to `node-user-service-canary` (the new image version) while 90% go to the stable version — Prometheus alerts on the canary pod's error rate would automatically trigger a rollback.

**Where it fits in the lifecycle:**
The safest, most gradual implementation of the "Deployment" stage — commonly paired with automated Monitoring/Alerting (Part 27) to make the promote/rollback decision automatically.

---

### 27. Rolling Deployment

**What it is:**
The new version is deployed **incrementally**, replacing old-version instances one (or a few) at a time, while the rest continue serving traffic — this is Kubernetes' **default** deployment strategy.

**Why it exists / problem it solves:**
Achieves zero-downtime deployment without needing double the infrastructure (unlike Blue/Green) — a good default balance of safety and cost for most applications.

**How it works internally:**
```text
Deployment has 4 replicas of v1
   ↓
Update triggered (new image v2)
   ↓
Kubernetes starts 1 new pod (v2) — now 4×v1 + 1×v2, over-provisioned briefly
   ↓
Once v2 pod passes its readiness probe → 1 old v1 pod is terminated
   ↓
Repeat: start next v2 pod → wait for readiness → terminate next v1 pod
   ↓
Continue until all 4 pods are running v2
```
This is controlled by the Deployment's `strategy.rollingUpdate.maxSurge` (how many extra pods can be created) and `maxUnavailable` (how many can be down at once) settings.

**Real-world example:**
This is the out-of-the-box behavior when you run `kubectl set image` or `kubectl apply` on a standard Kubernetes Deployment — no special tooling required, which is why it's the most commonly used strategy.

**React/Node.js example:**
```bash
kubectl set image deployment/node-product-service node-product-service=node-product-service:v5
kubectl rollout status deployment/node-product-service
```
Kubernetes replaces the 3 running `v4` pods with `v5` pods one at a time, and `rollout status` blocks until all 3 are healthy on `v5`.

**Where it fits in the lifecycle:**
The default "Deployment" mechanism used throughout Part 19 (Kubernetes CI/CD) in this documentation.

---

### 28. Recreate Deployment

**What it is:**
The simplest strategy: **all** old-version instances are stopped completely, and only then are new-version instances started.

**Why it exists / problem it solves:**
It's the only strategy that guarantees no two versions ever run simultaneously — necessary when a new version's database schema or shared state is genuinely incompatible with the old version running concurrently.

**How it works internally:**
```text
1. Terminate ALL running pods of v1 (traffic now has nowhere to go — downtime starts)
2. Wait for termination to complete
3. Start all pods of v2
4. Wait for v2 pods to become ready (downtime ends)
```
In Kubernetes, this is a Deployment `strategy.type: Recreate`.

**Real-world example:**
Used for internal batch-processing tools or non-critical admin dashboards where a few seconds/minutes of downtime during off-hours deployment is completely acceptable and simplicity is preferred over zero-downtime complexity.

**React/Node.js example:**
An internal `react-admin` tool used only 9am-5pm by 5 internal employees, deployed at 6am, might reasonably use `Recreate` — the operational simplicity outweighs the minor downtime, since no real users are affected.

**Where it fits in the lifecycle:**
The simplest, lowest-effort "Deployment" strategy — reserved for genuinely low-risk, low-traffic, or state-incompatible scenarios; it is explicitly identified here as **suitable only for non-critical/local-learning scenarios**, not typical production-facing services.

---

### 29. Feature Flags

**What it is:**
Feature flags (feature toggles) are conditional checks in application code that let you enable or disable a feature **at runtime, without deploying new code** — decoupling "deploying code" from "releasing a feature to users."

**Why it exists / problem it solves:**
Without feature flags, "deploy" and "release" are the same event — risky, because you can't test a half-finished feature in production or instantly disable a feature that's causing problems without a full redeploy (which takes time). Feature flags let you deploy dark code continuously and release it independently, later, to a controlled audience.

**How it works internally:**
```text
Code checks a flag: if (featureFlags.isEnabled('new-checkout-flow', userId)) { ... }
   ↓
Flag value is stored externally (a flag service like LaunchDarkly, or even a simple database row/env var)
   ↓
Flag can target specific users, percentages, or environments
   ↓
Toggling the flag changes behavior INSTANTLY, with no deployment
```

**Real-world example:**
LaunchDarkly/Split.io let teams roll out a feature to 1% of users, then 100%, purely by toggling a flag in a dashboard — completely decoupled from any deployment pipeline, so a bad feature can be killed in seconds, not by an emergency redeploy.

**React/Node.js example:**
`react-dashboard` checks `process.env.REACT_APP_NEW_UI_ENABLED` or a runtime flag service to decide whether to render the redesigned dashboard — the *code* for both old and new UI is already deployed to 100% of users; only the *flag* controls who sees which.

**Where it fits in the lifecycle:**
Feature flags decouple "Deployment" from "Release" entirely — a very advanced pattern that sits on top of (and reduces the risk of) Continuous Deployment (topic 8).

---

### 30. Environment Management

**What it is:**
Environment management is the practice of maintaining multiple, consistent, isolated copies of the application stack — typically Development, Testing/QA, Staging, and Production — each used for a different purpose in the release process.

**Why it exists / problem it solves:**
Testing directly against production is unacceptably risky. Separate environments let code be validated progressively, each environment more production-like than the last, before real users are exposed to it.

**How it works internally:**
```text
Development  → developer's local machine / local Docker Compose — fast iteration, fake data
Testing/QA   → shared environment for manual/automated QA — realistic but not sensitive data
Staging      → as close to production config as possible — used for final validation
Production   → real users, real data — the environment everything else exists to protect
```
Each environment typically has its own configuration (database URLs, API keys, feature flags), managed via environment variables, ConfigMaps, and Secrets (Part 33) — while running the **exact same application code/image** in every environment, only configuration differs.

**Real-world example:**
A SaaS company runs `staging.myapp.com` with a full copy of the production Kubernetes setup (same Docker images, smaller replica counts) so that a release can be validated end-to-end before ever touching `myapp.com`.

**React/Node.js example:**
`node-order-service` reads `DATABASE_URL` from its environment — in Development it points to a local Docker Postgres container, in Staging to a staging RDS instance with anonymized data, in Production to the real production database — the same Docker image (`node-order-service:v12`) runs unmodified in all three; only the injected environment variable differs.

**Where it fits in the lifecycle:**
This concept underlies the entire "left-to-right" progression of the Part 2 lifecycle — code doesn't jump straight from a developer's laptop to Production; it flows through these environments, each stage in Part 2 typically corresponding to a specific environment.

---

## Part 1 Summary Table

| # | Concept | One-line takeaway |
|---|---|---|
| 1 | DevOps | Culture + automation uniting Dev and Ops into one continuous loop |
| 2 | Why DevOps | Manual processes can't meet modern speed/scale/reliability demands |
| 3 | Problems before DevOps | Siloed teams, manual deploys, late testing, no feedback loop |
| 4 | Dev vs Ops | Different skills, unified ownership |
| 5 | Dev/Ops collaboration | Shared pipelines, shared on-call, blameless postmortems |
| 6 | CI | Merge + auto build/test frequently |
| 7 | Continuous Delivery | Always releasable, manual production gate |
| 8 | Continuous Deployment | Always releasable, fully automatic production release |
| 9 | CI vs CD | Three distinct automation boundaries |
| 10 | Continuous Testing | Tests layered at every pipeline stage |
| 11 | CI workflow | Checkout → install → lint → test → build |
| 12 | CD (Delivery) workflow | + package → staging → manual gate → prod |
| 13 | CD (Deployment) workflow | + no manual gate, auto rollback |
| 14 | Infrastructure as Code | Infra defined in versioned, reproducible files |
| 15 | Configuration Management | Enforces consistent state on provisioned systems |
| 16 | Containerization | Package app + runtime into one portable unit |
| 17 | Orchestration | Automates running many containers reliably at scale |
| 18 | Monitoring | Continuous metrics to detect problems |
| 19 | Logging | Discrete event records for root-cause debugging |
| 20 | Observability | Metrics + Logs + Traces = answer unknown questions |
| 21 | DevSecOps | Security scans automated into every pipeline stage |
| 22 | GitOps | Git is source of truth; in-cluster agent pulls & applies |
| 23 | Release management | Coordinates *when*/*what* ships, beyond the tech mechanism |
| 24 | Deployment strategies | Recreate/Rolling/Blue-Green/Canary trade-offs |
| 25 | Blue/Green | Two full environments, instant traffic switch |
| 26 | Canary | Gradual traffic shift with automated health comparison |
| 27 | Rolling | Kubernetes default — incremental pod replacement |
| 28 | Recreate | Full stop/start — simplest, causes downtime |
| 29 | Feature flags | Decouple deployment from release |
| 30 | Environment management | Dev/QA/Staging/Prod — same image, different config |

---

```text
COMPLETED:
Part 1 — DevOps Fundamentals

NEXT:
Part 2 — Complete DevOps Lifecycle
```

Say **CONTINUE** to generate Part 2.
