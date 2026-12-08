# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 9 — JENKINS FROM ZERO

This part teaches Jenkins completely, conceptually — Part 10 then installs it. Every concept below feeds directly into the real Jenkinsfiles built in Parts 11-14.

---

### 1. What is Jenkins?

**What it is:** Jenkins is an open-source **automation server** — a long-running application that executes arbitrary automated jobs (most commonly, CI/CD pipelines) in response to triggers like a Git push, a schedule, or a manual click.

**Why it exists / problem it solves:** Before Jenkins (and tools like it), "automated build and test" meant custom scripts run manually or via ad-hoc cron jobs with no visibility, history, or standard structure. Jenkins provides a persistent, extensible platform purpose-built for orchestrating exactly this kind of automation, with a UI, history, and a massive plugin ecosystem.

**How it works internally:** Jenkins is a Java web application (Part 1, topic — "why Java," referenced in this documentation's earlier Jenkins conversation) running inside a servlet container (Jetty, embedded by default), exposing both a web UI and a REST/CLI API, and executing jobs by spawning build processes on itself or on remote agents.

**Real-world example:** Thousands of enterprises (Netflix historically used Jenkins-based build farms; countless mid-size companies today) rely on self-hosted Jenkins specifically because it's free, open-source, endlessly extensible via plugins, and can run entirely on infrastructure they control — a common requirement for companies with strict data residency or compliance needs.

**React/Node.js example:** Every one of this documentation's seven repositories (`react-portal`, `node-order-service`, etc.) will have its own Jenkins job/pipeline, triggered automatically the moment code is pushed.

**Where it fits in the lifecycle:** Jenkins is the concrete tool implementing "CI Pipeline" and "CD Pipeline" (Part 2, Stages 6 and 15) throughout this entire documentation.

---

### 2. Why Jenkins?

**What it is:** A justification for choosing Jenkins specifically, among alternatives (GitHub Actions, GitLab CI, CircleCI, Azure Pipelines).

**Why it exists / problem it solves:** Different CI/CD tools trade off differently between "hosted/managed simplicity" and "self-hosted control/flexibility" — Jenkins sits firmly at the "maximum control" end.

**How it works internally / key differentiators:**
- **Self-hosted**: runs entirely on your own infrastructure (a real requirement for this documentation's "local-first" approach, Part 1, principle 14).
- **Plugin ecosystem**: 1,800+ official plugins covering virtually every tool (Docker, Kubernetes, Slack, every major cloud provider, every major SCM).
- **Pipeline as Code**: the `Jenkinsfile` (topic 9) is fully programmable Groovy, capable of arbitrarily complex logic that YAML-based CI systems often struggle to express cleanly.
- **Free and open-source**: no per-minute/per-build billing, unlike most hosted CI SaaS products.

**Real-world example:** A regulated company (finance, healthcare, government) that cannot send its build artifacts through a third-party SaaS CI provider's infrastructure will almost always choose self-hosted Jenkins specifically for full data control.

**Where it fits in the lifecycle:** This choice is revisited directly in Part 25 ("Jenkins vs Azure DevOps vs AWS"), comparing Jenkins against the fully-managed cloud alternatives covered in Parts 22-24.

---

### 3. Jenkins Architecture

**What it is:** The overall structural model of how Jenkins distributes and executes work.

**How it works internally (full ASCII diagram):**
```text
┌───────────────────────────────────────────────────────────────┐
│                     JENKINS CONTROLLER                          │
│  (the main Jenkins process — web UI, job configs, scheduling)   │
│                                                                   │
│   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│   │  Job Queue   │  │ Job Configs │  │Build History │            │
│   └─────────────┘  └─────────────┘  └─────────────┘            │
└───────────────┬───────────────────────────────┬─────────────────┘
                │                                 │
      dispatches build                  dispatches build
       to an agent                       to another agent
                │                                 │
                ▼                                 ▼
     ┌─────────────────────┐          ┌─────────────────────┐
     │   AGENT (Node) #1      │          │   AGENT (Node) #2      │
     │  label: "docker"        │          │  label: "linux"         │
     │  ┌─────┐ ┌─────┐        │          │  ┌─────┐               │
     │  │Exec-│ │Exec-│        │          │  │Exec-│               │
     │  │utor1│ │utor2│        │          │  │utor1│               │
     │  └─────┘ └─────┘        │          │  └─────┘               │
     └─────────────────────┘          └─────────────────────┘
```

**Explanation:** The **Controller** (formerly called "master") is the brain — it never (ideally) runs actual build work itself in a production setup; it schedules jobs, serves the UI, and stores configuration/history. **Agents** (formerly "slaves") are separate machines/containers that actually execute the build steps, connecting back to the Controller. Each agent has one or more **Executors** — the parallel "slots" that can each run one build at a time.

**Real-world example:** A company with 50 developers might run one Jenkins Controller plus a fleet of 10 auto-scaling agent VMs, so 10+ builds can run genuinely in parallel without queueing.

**Where it fits in the lifecycle:** This documentation's local setup (Part 10) initially runs everything on the Controller itself (the simplest possible setup for learning) — the Controller/Agent split becomes more relevant once Part 13 discusses scaling to multiple applications' pipelines.

---

### 4. Controller

**What it is:** The central Jenkins process — hosts the web UI, stores all job definitions and build history, and orchestrates (but in a mature setup, does not itself execute) builds.

**Why it exists / problem it solves:** Provides one persistent, always-available coordination point that developers and other tools (GitHub webhooks) interact with, regardless of how many agents come and go.

**How it works internally:** Runs as a Java process (`jenkins.war`), storing all state as XML/config files under `$JENKINS_HOME` (`/var/lib/jenkins` on the native Ubuntu install from Part 10) — job configurations, plugin data, credentials (encrypted), and build logs all live here.

**Real-world example:** Backing up `$JENKINS_HOME` is equivalent to backing up "all of Jenkins" — restoring it onto a fresh Jenkins install fully recreates every job, credential, and build history.

**Where it fits in the lifecycle:** The Controller is what a GitHub webhook (Part 2, Stage 6) actually sends its HTTP POST request to.

---

### 5. Agent

**What it is:** A machine (physical, VM, or container) connected to a Jenkins Controller, registered to execute build work on the Controller's behalf.

**Why it exists / problem it solves:** Running all builds directly on the Controller doesn't scale (one machine handling both UI/scheduling and every build's CPU/memory load) and creates a security risk (build scripts running with the same privileges as the entire Jenkins installation). Dedicated agents isolate build execution from the Controller.

**How it works internally:** An agent runs a small Java program (`agent.jar`) that connects back to the Controller (via JNLP/WebSocket or SSH), reports its available executors and labels, and receives build instructions to execute locally, streaming console output back to the Controller in real time.

**Real-world example:** A Jenkins setup might have a Windows agent (for .NET builds), a Linux agent with Docker installed (for containerized builds), and a macOS agent (for iOS builds) — each specialized for what it needs to build.

**React/Node.js example:** This documentation's local Jenkins setup (Part 10) initially uses the **built-in Controller-as-agent** for simplicity — sufficient for learning, but Part 13 explicitly discusses adding dedicated agents once multiple applications' pipelines start competing for build capacity.

**Where it fits in the lifecycle:** Agents are where the "Install Dependencies → Lint → Unit Tests → Build → Docker Build" stages (Part 2) actually execute.

---

### 6. Executors

**What it is:** A configurable "slot" on an agent (or the Controller) representing one build that can run concurrently — an agent with 2 executors can run 2 builds simultaneously; a 3rd queues until one finishes.

**Why it exists / problem it solves:** Prevents a single machine from being overwhelmed by unlimited concurrent builds — executors are a direct, tunable resource-limiting mechanism.

**How it works internally:** Configured per-node (`Manage Jenkins → Nodes → <node> → # of executors`) — Jenkins' scheduler only assigns a queued build to a node that has a free executor matching any required label.

**Real-world example:** A build agent with 4 CPU cores might be configured with 4 executors, ensuring each concurrent build gets roughly one full core, avoiding severe CPU contention that would slow every build down simultaneously.

**Where it fits in the lifecycle:** Directly determines how many of this documentation's 7 repositories' pipelines can genuinely run in parallel (Part 13) rather than queueing behind each other.

---

### 7. Jobs

**What it is:** A Job (also called a "Project") is a configured, named unit of automated work in Jenkins — the top-level object you create, configure, and trigger.

**Why it exists / problem it solves:** Provides the basic organizational unit — one job per thing you want automated (e.g., one job for building `node-order-service`).

**How it works internally:** Each job has a configuration (stored as `config.xml` under `$JENKINS_HOME/jobs/<job-name>/`), a build history, and a specific **type** (Freestyle, Pipeline, Multibranch Pipeline, etc. — see topics 8-9).

**React/Node.js example:** This documentation creates one Jenkins job per repository — `node-order-service`, `react-portal`, etc. — following the "one Jenkins job per application" pattern formalized in Part 13.

**Where it fits in the lifecycle:** A job is the container for everything that happens in Part 2's "CI Pipeline" and "CD Pipeline" stages for one specific application.

---

### 8. Freestyle Jobs

**What it is:** The original, form-based Jenkins job type — configured entirely through the web UI (build steps, triggers, post-build actions selected from dropdowns/text fields), with no code file defining the pipeline.

**Why it exists / problem it solves:** Was Jenkins' original, simplest way to configure a job before Pipeline-as-Code existed — still useful for very simple, one-off automation tasks.

**How it works internally:** Configuration lives entirely as XML inside Jenkins' own database (`config.xml`) — **not** in the project's Git repository, meaning the build configuration has no version history alongside the code it builds, and can't be code-reviewed via a Pull Request.

**Real-world example:** A simple job that just runs `docker system prune -f` on a schedule — trivial enough that a full Pipeline script would be overkill.

**Why this documentation avoids Freestyle for the real pipelines:** The lack of version control for the job configuration is a serious drawback for anything beyond trivial automation — it violates the core DevOps principle (Part 1) that all configuration should be code, reviewed and versioned like everything else. This documentation exclusively uses **Pipeline jobs** (topic 9) for every real CI/CD pipeline.

**Where it fits in the lifecycle:** Mentioned here for completeness/contrast only — not used in Parts 11+.

---

### 9. Pipeline Jobs & Jenkinsfile

**What it is:** A Pipeline job's entire behavior is defined by a `Jenkinsfile` — a text file, written in Groovy-based DSL, checked into the project's Git repository alongside the application code.

**Why it exists / problem it solves:** Solves every drawback of Freestyle jobs: the pipeline definition is versioned, code-reviewed via Pull Requests, and travels with the code it builds — checking out a different branch/commit can even run a genuinely different pipeline definition automatically.

**How it works internally:** Jenkins reads the `Jenkinsfile` from the checked-out repository at build time (for a "Pipeline script from SCM" configuration, as set up in Part 10) and interprets it using the **Pipeline plugin's Groovy-based DSL**, executing declared stages/steps in order.

**Minimal example:**
```groovy
pipeline {
    agent any
    stages {
        stage('Hello') {
            steps {
                echo 'Hello from node-order-service pipeline'
            }
        }
    }
}
```

**React/Node.js example:** `node-order-service/Jenkinsfile` (built fully in Part 11) lives at the root of that exact repository — a change to the pipeline itself (e.g., adding a new test stage) goes through the same Pull Request/Code Review process (Part 2, Stages 4-5) as any application code change.

**Where it fits in the lifecycle:** The Jenkinsfile is the literal, executable definition of Part 2's "CI Pipeline" and "CD Pipeline" stages for one repository.

---

### 10. Declarative Pipeline

**What it is:** A structured, opinionated syntax for writing Jenkinsfiles, using a fixed set of top-level blocks (`pipeline`, `agent`, `stages`, `stage`, `steps`, `post`, `environment`) — the modern, recommended syntax.

**Why it exists / problem it solves:** The older Scripted Pipeline syntax (topic 11) is essentially raw Groovy — extremely flexible but easy to write in inconsistent, hard-to-read ways. Declarative Pipeline enforces a predictable structure, is easier to validate (linting, even IDE autocompletion), and is sufficient for the vast majority of real-world CI/CD needs.

**How it works internally:** Declarative Pipeline is itself implemented as a Groovy DSL on top of the Scripted Pipeline engine — but Jenkins validates the overall structure strictly (e.g., `stages` must directly contain `stage` blocks, which must directly contain `steps`) before execution begins, catching structural mistakes immediately rather than mid-run.

**Full example (used as the base structure for every Jenkinsfile in Part 11+):**
```groovy
pipeline {
    agent any
    environment {
        IMAGE_NAME = 'node-order-service'
    }
    stages {
        stage('Checkout') {
            steps { checkout scm }
        }
        stage('Install') {
            steps { sh 'npm ci' }
        }
        stage('Test') {
            steps { sh 'npm test' }
        }
    }
    post {
        success { echo 'Pipeline succeeded' }
        failure { echo 'Pipeline failed' }
    }
}
```

**Where it fits in the lifecycle:** This is the syntax used for **every** Jenkinsfile in this entire documentation (Parts 11-14, 19) — the default, recommended choice for essentially all new Jenkins pipelines today.

---

### 11. Scripted Pipeline

**What it is:** The original, more flexible Jenkinsfile syntax — essentially arbitrary Groovy code wrapped in a single `node { }` block, with full access to Groovy's control flow (loops, conditionals, try/catch) without Declarative's structural constraints.

**Why it exists / problem it solves:** Provides an "escape hatch" for logic too dynamic/complex to express cleanly in Declarative's structured blocks — e.g., dynamically generating an entire list of parallel stages based on a value computed at runtime.

**How it works internally:**
```groovy
node {
    stage('Build') {
        if (env.BRANCH_NAME == 'main') {
            sh 'npm run build:production'
        } else {
            sh 'npm run build:development'
        }
    }
}
```

**How the two syntaxes interoperate:** Declarative Pipeline supports a `script { }` block that drops into raw Scripted/Groovy code for exactly the parts that need it — this documentation's Declarative Jenkinsfiles use small `script { }` blocks where genuinely necessary (e.g., Part 14's Shared Libraries), rather than writing an entire pipeline in pure Scripted style.

**Where it fits in the lifecycle:** A supplementary technique used sparingly inside otherwise-Declarative pipelines throughout this documentation — never the primary syntax.

---

### 12. Stages

**What it is:** A named, logical grouping of steps within a pipeline (e.g., "Checkout," "Test," "Build," "Deploy") — the units displayed as columns/blocks in Jenkins' visual pipeline view.

**Why it exists / problem it solves:** Without stages, a pipeline's console log would be one undifferentiated stream of output — stages give structure, letting engineers see at a glance exactly which phase of the pipeline is running or failed, both in the UI and via the exact Part 2 lifecycle mapping this documentation has followed throughout (each Part 2 stage typically becomes one Jenkinsfile `stage`).

**How it works internally:** Each `stage('name') { steps { ... } }` block is tracked individually by Jenkins — its start time, duration, and pass/fail status are recorded and visualized separately, even though they all run within the same overall build.

**Where it fits in the lifecycle:** This documentation's Jenkinsfiles (Part 11 onward) define stages named to directly mirror Part 2's lifecycle diagram: `Checkout`, `Install Dependencies`, `Lint`, `Unit Tests`, `Build`, `Docker Build`, `Docker Push`, `Deploy`, `Health Check`.

---

### 13. Steps

**What it is:** The individual commands/actions executed within a stage — the smallest unit of work in a pipeline (e.g., `sh 'npm ci'`, `echo 'done'`, `checkout scm`).

**How it works internally:** Steps are provided either by Jenkins core (`sh`, `echo`, `dir`) or by installed plugins (`docker.build(...)` from the Docker Pipeline plugin, `git` from the Git plugin) — each step is a Groovy method call under the hood, executed sequentially within its enclosing stage.

**Real-world example:**
```groovy
stage('Test') {
    steps {
        sh 'npm ci'
        sh 'npm run lint'
        sh 'npm test -- --ci --coverage'
    }
}
```
Three sequential steps within one stage — if any step returns a non-zero exit code, the stage (and by default, the whole pipeline) is marked failed immediately, and subsequent steps in that stage do not run.

---

### 14. Environment Variables (in Jenkins)

**What it is:** Jenkins exposes both built-in variables (`BUILD_NUMBER`, `BRANCH_NAME`, `WORKSPACE`, `GIT_COMMIT`) and user-defined variables (via an `environment { }` block) to every step in a pipeline.

**How it works internally:**
```groovy
pipeline {
    agent any
    environment {
        IMAGE_TAG = "${env.GIT_COMMIT.take(7)}"     // use Jenkins' built-in GIT_COMMIT, shortened
        REGISTRY = 'localhost:5000'
    }
    stages {
        stage('Build') {
            steps {
                sh 'echo "Building build number ${BUILD_NUMBER} as ${REGISTRY}/node-order-service:${IMAGE_TAG}"'
            }
        }
    }
}
```
**Where it fits in the lifecycle:** This exact mechanism is what generates the commit-SHA-based Docker image tags established as this documentation's tagging convention back in Part 2, Stage 13.

---

### 15. Credentials

**What it is:** Jenkins' built-in, encrypted secrets store for sensitive values (Git SSH keys, Docker registry passwords, cloud API tokens, Kubernetes kubeconfig files) — never hardcoded directly in a Jenkinsfile.

**Why it exists / problem it solves:** A Jenkinsfile is committed to Git and visible to anyone with repo access — credentials must live in a separate, access-controlled store, referenced by an opaque ID rather than embedded as plaintext.

**How it works internally:** Configured under `Manage Jenkins → Credentials`, stored encrypted on disk (using a key managed by Jenkins itself), and injected into a pipeline only for the duration of a `withCredentials { }` block or a scoped `credentials()` environment binding — never written to build logs (Jenkins actively masks known credential values in console output).

**Real-world example:**
```groovy
withCredentials([usernamePassword(credentialsId: 'docker-registry-creds', usernameVariable: 'REG_USER', passwordVariable: 'REG_PASS')]) {
    sh 'docker login localhost:5000 -u $REG_USER -p $REG_PASS'
}
```

**Where it fits in the lifecycle:** The exact mechanism enforcing "never invent/hardcode credentials" (Part 1, documentation rule 26) throughout every Jenkinsfile in this documentation — fully detailed in Part 15.

---

### 16. Plugins

**What it is:** Installable extensions adding new steps, integrations, UI views, and build triggers to Jenkins core.

**Why it exists / problem it solves:** Jenkins core is deliberately minimal — virtually all real capability (Git integration, Docker support, Kubernetes deployment, Slack notifications) comes from Jenkins' vast plugin ecosystem, letting each installation stay lean and install only what it actually needs.

**Key plugins used throughout this documentation:** Git, Pipeline, Docker Pipeline, Credentials Binding, Kubernetes CLI, Blue Ocean (visual pipeline UI), Slack Notification.

**How it works internally:** Installed via `Manage Jenkins → Plugins`, each plugin is a `.hpi`/`.jpi` file loaded into the running Jenkins JVM, registering new Groovy DSL steps and/or UI extension points.

---

### 17. Webhooks

**What it is:** An HTTP callback configured on the Git hosting platform (GitHub) that fires automatically the moment a specific event occurs (a push, a PR opened) — sent directly to Jenkins, triggering a build within seconds.

**Why it exists / problem it solves:** Without webhooks, Jenkins would have to repeatedly ask GitHub "has anything changed yet?" (Poll SCM, topic 19) — inherently less immediate and wasteful of both systems' resources at any meaningful scale.

**How it works internally:** GitHub sends a `POST` request to `http://<jenkins-host>:8080/github-webhook/` containing the push event's JSON payload; Jenkins' GitHub plugin parses it and triggers any job configured to build on push for the affected repository/branch.

**Where it fits in the lifecycle:** This is the literal mechanism that connects Part 2, Stage 4 ("Pull Request") to Stage 6 ("CI Pipeline") — covered concretely in Part 10, step 16 ("Connecting Git").

---

### 18. Build Triggers

**What it is:** The overall category of mechanisms that cause a Jenkins job to start a new build — webhooks (topic 17), Poll SCM (topic 19), a schedule (cron-style), an upstream job finishing, or a manual click.

**Real-world example:** A nightly full-regression-test job triggered purely on a schedule (`H 2 * * *` — roughly 2 AM daily), independent of any code push.

---

### 19. Poll SCM

**What it is:** A build trigger where Jenkins itself periodically checks the Git repository for new commits (rather than waiting for a webhook to be pushed to it), triggering a build only if something actually changed since the last check.

**Why it exists / problem it solves:** A fallback for environments where a webhook can't reach Jenkins (e.g., Jenkins running on a private network with no public URL, unable to receive GitHub's webhook calls).

**How it works internally:** Configured with a cron-like schedule expression, e.g. `H/5 * * * *` (check roughly every 5 minutes — the `H` hashes the exact minute across jobs to avoid every job polling at the exact same instant). Jenkins runs `git ls-remote` (or equivalent) and compares the latest commit SHA against what it saw last time.

**Trade-off vs. webhooks:** Poll SCM introduces up to the full poll-interval's worth of delay before a build starts, and wastes some resources checking even when nothing changed — webhooks are strictly preferred whenever Jenkins is reachable from the Git host.

---

### 20. Build Parameters

**What it is:** Named inputs a job can accept at trigger time, letting a human (or an upstream automated call) customize a specific build run without editing the Jenkinsfile.

**How it works internally:**
```groovy
pipeline {
    agent any
    parameters {
        choice(name: 'ENVIRONMENT', choices: ['staging', 'production'], description: 'Target environment')
        booleanParam(name: 'SKIP_TESTS', defaultValue: false, description: 'Skip test stage (emergency only)')
    }
    stages {
        stage('Deploy') {
            steps {
                echo "Deploying to ${params.ENVIRONMENT}"
            }
        }
    }
}
```
**Real-world example:** A manually-triggered "Deploy to Production" job prompting the operator to choose which previously-built image tag to promote — directly implementing the manual approval gate from Continuous Delivery (Part 1, topic 7).

---

### 21. Artifacts

**What it is:** Files produced by a build that Jenkins explicitly preserves and makes downloadable after the build finishes (test reports, coverage HTML, compiled binaries) — distinct from the ephemeral workspace (topic 22), which is typically wiped/reused for the next build.

**How it works internally:** The `archiveArtifacts` step copies specified files out of the workspace into Jenkins' permanent build record storage (`$JENKINS_HOME/jobs/<job>/builds/<number>/archive/`), where they remain available (subject to retention settings) even after the workspace itself is cleaned.

```groovy
post {
    always {
        archiveArtifacts artifacts: 'coverage/**', allowEmptyArchive: true
        junit 'junit.xml'
    }
}
```

---

### 22. Workspace

**What it is:** The directory on the build agent where a specific job's build actually executes — where the repository is checked out, dependencies installed, and the build produced.

**How it works internally:** By default located at `$JENKINS_HOME/workspace/<job-name>/` on whichever agent ran the build — reused across builds of the same job by default (for caching benefits, e.g., `node_modules` might persist between runs unless explicitly cleaned), though this can be configured to always start clean.

```bash
ls /var/lib/jenkins/workspace/node-order-service/
# src/  dist/  node_modules/  package.json  Jenkinsfile  ...
```

**Where it fits in the lifecycle:** This is the literal "clean workspace" referenced back in Part 2, Stage 6 ("Checkout the exact commit into a clean workspace").

---

### 23. Build History

**What it is:** The permanent, chronological record of every past execution of a job — status (success/failure/unstable), duration, console log, and any archived artifacts — viewable in Jenkins' UI or via its REST API.

**Why it matters:** Provides the audit trail answering "when did this start failing," "what changed between build #45 and #46," and feeds trend graphs (e.g., test count/coverage over time).

**Practical access:**
```bash
curl http://localhost:8080/job/node-order-service/lastBuild/api/json
curl http://localhost:8080/job/node-order-service/45/consoleText
```

---

### 24. Agents, Labels, Nodes

**What it is:** "Node" is Jenkins' general term for any machine that can run builds (the Controller itself is technically Node "built-in"; every other connected machine is an Agent Node). A **Label** is a tag assigned to a node (e.g., `docker`, `linux`, `high-memory`) used to control which nodes a specific pipeline is allowed/required to run on.

**How it works internally:**
```groovy
pipeline {
    agent { label 'docker' }     // only run on a node tagged "docker" (i.e., one that has Docker installed)
    stages {
        stage('Docker Build') {
            steps { sh 'docker build -t node-order-service .' }
        }
    }
}
```
**Real-world example:** A team with both Linux and Windows agents might label the Windows ones `windows` and the Linux ones `linux, docker` — a Jenkinsfile building a Linux container would specify `agent { label 'docker' }`, guaranteeing it never accidentally gets scheduled onto an incompatible Windows agent.

**Where it fits in the lifecycle:** Directly relevant to Part 13's discussion of running multiple applications' pipelines efficiently across a small fleet of appropriately-labeled agents.

---

## Full Jenkins Architecture — Applied to This Documentation

```text
┌─────────────────────────────────────────────────────────────────┐
│                     JENKINS CONTROLLER (localhost:8080)           │
│                                                                     │
│  Jobs (Multibranch Pipelines, one per repo):                      │
│    ├── react-portal            ├── node-auth-service              │
│    ├── react-admin             ├── node-user-service               │
│    ├── react-dashboard         ├── node-product-service            │
│                                 └── node-order-service               │
└──────────────────────────────┬──────────────────────────────────┘
                                │  build dispatched to
                                ▼
                    ┌───────────────────────┐
                    │  Built-in Agent          │   (this documentation's
                    │  (Controller itself,     │    local setup — Part 10)
                    │   label: "built-in")     │
                    │  Docker Engine installed  │
                    └───────────────────────┘
```

---

```text
COMPLETED:
Part 9 — Jenkins from Zero

NEXT:
Part 10 — Local Jenkins Setup
```

Say **CONTINUE** to generate Part 10.
