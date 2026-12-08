# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 13 — JENKINS CI/CD FOR MULTIPLE APPLICATIONS

Parts 11-12 built one complete pipeline each for `react-portal` and `node-order-service` individually. This part addresses the real question every growing team faces: **how does Jenkins scale from "1 pipeline" to "7 repositories, all needing CI/CD, without becoming unmanageable"?** Every named concept gets full depth — what it is, why it exists, how it works internally, a real-world example, and how it applies specifically to this documentation's seven repositories:

```text
react-portal              react-admin              react-dashboard
node-auth-service         node-user-service        node-product-service        node-order-service
```

---

### 1. One Jenkins Job Per Application

**What it is:** Each of the seven repositories gets its own, completely independent Jenkins job (a Multibranch Pipeline, specifically — see below), reading its own `Jenkinsfile` from its own repository.

**Why it exists / problem it solves:** A single, giant Jenkins job trying to build all seven applications together would mean: a broken `react-admin` build blocks/delays feedback for an unrelated `node-order-service` change, one team's pipeline changes risk breaking every other team's builds, and build logs/history for seven unrelated applications get tangled together, making it hard to answer "is `node-user-service` currently healthy?" at a glance.

**How it works internally:** Jenkins simply stores each job as its own directory under `$JENKINS_HOME/jobs/<job-name>/` (Part 9, topic 7) — there's no inherent relationship between jobs unless you explicitly create one (see "Dependency pipelines," topic 10below). Each job independently tracks its own build history, credentials scope, and trigger configuration.

**Real-world example:** A company the size of Spotify or Uber, with hundreds of microservices, runs hundreds (sometimes thousands) of independent CI/CD jobs — one per repository/service — specifically so that one team's deploy failure never blocks or delays another team's unrelated release.

**React/Node.js example:** This documentation's Jenkins instance (Part 10) will have exactly **seven top-level jobs**: `react-portal`, `react-admin`, `react-dashboard`, `node-auth-service`, `node-user-service`, `node-product-service`, `node-order-service` — a push to `node-order-service` alone triggers only that one job; `react-admin`'s pipeline is completely unaffected and doesn't even run.

**Where it fits in the lifecycle:** This is the direct, structural consequence of the **multi-repo** decision made in Part 3, topic 24 — one repo, one Jenkins job, one independent CI/CD lifecycle per application.

---

### 2. One Pipeline Per Application

**What it is:** Distinct from "one job" (an organizational/administrative unit in Jenkins) — "one pipeline" refers to each application having its **own distinct `Jenkinsfile` content**, tailored to that application's actual build/test/deploy needs, rather than all applications sharing one generic, one-size-fits-all script.

**Why it exists / problem it solves:** `react-portal` needs `vite build` and an Nginx-based Docker image (Part 6); `node-order-service` needs `tsc` and a Node.js runtime image with a database health check (Part 7) — forcing both through one identical pipeline script would require constant branching logic (`if (isReactApp) { ... } else { ... }`) inside a single shared file, which becomes unreadable and fragile as more application types are added.

**How it works internally:** Each repository's own `Jenkinsfile`, checked out fresh at the start of every build (Part 9, topic 9), is what Jenkins actually executes — there is no shared, central pipeline definition unless a team deliberately factors out common logic into a Shared Library (topic 5, below).

**React/Node.js example:** `react-portal/Jenkinsfile` (Part 11) and `node-order-service/Jenkinsfile` (Part 12) are genuinely different files, with different stage names, different build commands, and different health-check ports — each accurately reflecting its own application's real needs.

**Where it fits in the lifecycle:** Each application's pipeline independently implements the full Part 2 lifecycle for *that specific application* — seven applications means seven independently-evolving implementations of the same conceptual flow.

---

### 3. Monorepo Pipeline

**What it is:** The CI/CD approach used when a team has chosen a **monorepo** (Part 3, topic 24) instead of multi-repo — a single Jenkins job (or Multibranch Pipeline) handles the entire repository, but must intelligently determine **which specific applications inside it actually changed**, to avoid rebuilding/redeploying everything on every single commit.

**Why it exists / problem it solves:** A naive monorepo pipeline that rebuilds all applications on every commit doesn't scale — a one-line typo fix in `react-admin` would otherwise also trigger full rebuilds and redeployments of `node-auth-service`, `node-order-service`, and every other unrelated service in the repo, wasting enormous CI time and, worse, redeploying services that didn't actually change (a real risk, not just an inefficiency).

**How it works internally:** A monorepo Jenkinsfile typically starts with a "detect changes" stage using `git diff --name-only <last-successful-commit> HEAD` (or a dedicated tool like Nx/Turborepo's "affected" graph, referenced in Part 3, topic 24) to compute exactly which application directories were touched, then dynamically builds a list of stages to run — often using Scripted Pipeline's dynamic stage generation (Part 9, topic 11) since Declarative's static stage list can't easily express "run N stages, where N is only known at runtime."

**Conceptual example:**
```groovy
script {
    def changedFiles = sh(script: "git diff --name-only origin/main...HEAD", returnStdout: true).trim().split('\n')
    def appsToTest = []
    if (changedFiles.any { it.startsWith('apps/react-admin/') }) { appsToTest << 'react-admin' }
    if (changedFiles.any { it.startsWith('services/node-order-service/') }) { appsToTest << 'node-order-service' }

    appsToTest.each { app ->
        stage("Build ${app}") {
            dir(app) { sh 'npm ci && npm run build' }
        }
    }
}
```

**Real-world example:** Google's internal monorepo build system (Bazel-based, far more sophisticated than this simplified example) computes precisely which of tens of thousands of internal targets are affected by a given change, building/testing only those — at Google's scale, a naive "rebuild everything" approach would be completely infeasible.

**Where it fits:** Not directly used by this documentation (which chose multi-repo in Part 3), but explained here for architectural completeness since many real organizations do use this model.

---

### 4. Multi-Repo Pipeline

**What it is:** The approach this documentation actually uses — each of the seven independent repositories has its own Jenkins job with its own complete, self-contained pipeline (as established in topics 1-2 above); there is no "change detection" step needed at all, because a job is only ever triggered by a push to *its own* repository in the first place.

**Why it exists / problem it solves:** Directly solves the monorepo's "which apps changed" problem simply by construction — a webhook fires only for the specific repository that changed, so there is nothing to detect.

**How it works internally:** Each repository's GitHub webhook (Part 10, step 16) is configured to notify Jenkins specifically about events on that one repository — Jenkins' GitHub plugin then triggers only the one job whose SCM configuration matches that repository's URL.

**React/Node.js example:** A push to `node-user-service` fires a webhook containing that repository's URL; Jenkins matches it to the `node-user-service` job only — the other six jobs never even see a trigger event.

**Trade-off vs. monorepo (recap from Part 3, topic 24):** Simpler CI logic per repository, at the cost of needing separate coordination (e.g., a shared TypeScript types package, published via npm) when multiple repositories must change together for one feature.

---

### 5. Shared Jenkins Library

*(Introduced here conceptually — fully implemented with real code in Part 14.)* **What it is:** A separate Git repository containing reusable Groovy pipeline code (custom steps, common stage logic) that any of the seven applications' `Jenkinsfile`s can import and call, rather than duplicating the same 30 lines of Docker-build-and-push logic across seven separate files.

**Why it exists / problem it solves:** Without a shared library, fixing a bug in the health-check retry logic (Part 11/12) would require manually copy-pasting the fix into all seven `Jenkinsfile`s — error-prone, and guarantees they'll eventually drift out of sync. A shared library centralizes this logic in one versioned, testable location.

**How it works internally:** Configured globally (`Manage Jenkins → System → Global Pipeline Libraries`) with a name and a Git repository URL; any `Jenkinsfile` can then start with `@Library('my-shared-library') _` to import custom steps defined in that library's `vars/` directory (e.g., `vars/dockerBuild.groovy` becomes a callable `dockerBuild(...)` step, usable identically across all seven Jenkinsfiles).

**Where it fits:** Fully built out with real, complete Groovy files (`buildReact.groovy`, `buildNode.groovy`, `dockerBuild.groovy`, `dockerPush.groovy`, `deploy.groovy`) in Part 14 — this is deliberately deferred to its own dedicated part given its depth.

---

### 6. Reusable Pipeline

**What it is:** The broader practice (of which a Shared Library, topic 5, is the primary Jenkins-specific mechanism) of writing pipeline logic once and parameterizing it for reuse across multiple, similar applications — rather than one bespoke, hand-written pipeline per repository with duplicated logic.

**Why it exists / problem it solves:** This documentation's four Node.js services (`node-auth-service`, `node-user-service`, `node-product-service`, `node-order-service`) are structurally almost identical — same `npm ci`/lint/test/build/Docker sequence, differing only in image name, port number, and database name. Writing this sequence out fully, by hand, four separate times (as Part 12 did for just one) is repetitive and a maintenance burden.

**How it works internally:** A reusable pipeline function accepts the differing values as parameters:
```groovy
// vars/nodeServicePipeline.groovy (part of the Shared Library, detailed fully in Part 14)
def call(Map config) {
    pipeline {
        agent any
        environment {
            IMAGE_NAME = config.imageName
            PORT       = config.port
        }
        stages {
            stage('Build & Test') { steps { buildNode() } }
            stage('Docker Build')  { steps { dockerBuild(config.imageName) } }
            stage('Deploy')        { steps { deploy(config.imageName, config.port) } }
        }
    }
}
```
Each service's actual `Jenkinsfile` then shrinks to just a few lines:
```groovy
@Library('my-shared-library') _
nodeServicePipeline(imageName: 'node-order-service', port: '4003')
```

**Where it fits:** This is the end-state Part 14 builds toward — turning four (soon to be N, as more microservices are added) near-duplicate pipelines into one shared definition plus four thin, per-service configuration files.

---

### 7. Parameterized Pipelines

*(Recap and extension of Part 9, topic 20.)* **What it is:** Beyond simple build-time choices (staging vs. production), parameterization is what makes topic 6's reusable pipeline pattern possible in the first place — every value that differs between applications (`imageName`, `port`, `databaseName`) is passed as a parameter into shared logic, rather than hardcoded.

**Real-world example applied to this documentation:** A single "Deploy Any Service" Jenkins job could accept `SERVICE_NAME` (choice: auth/user/product/order) and `IMAGE_TAG` (a string, e.g. a specific commit SHA) as build parameters, letting an operator manually redeploy any specific service to any specific previously-built version — directly useful for the manual rollback scenario described in Part 12.

---

### 8. Environment-Specific Pipelines

**What it is:** Pipeline logic (or entire separate pipeline configurations) that behaves differently depending on the target environment (Development, Staging, Production — Part 1, topic 30), rather than one pipeline that only ever knows about one environment.

**Why it exists / problem it solves:** Deploying to Staging should typically be fully automatic on every merge to `main` (fast feedback), while deploying the *same* build to Production often requires the manual approval gate from Continuous Delivery (Part 1, topic 7) — a single pipeline needs to express both behaviors for the same application.

**How it works internally:**
```groovy
stage('Deploy to Staging') {
    steps { deployTo('staging') }
}
stage('Approve Production Release') {
    steps { input message: 'Deploy this build to PRODUCTION?', ok: 'Deploy' }
}
stage('Deploy to Production') {
    steps { deployTo('production') }
}
```
The `input` step literally pauses pipeline execution — visible in the Jenkins UI as a build waiting on a human click — directly implementing the manual gate from Part 2, Stage 12.

**React/Node.js example:** `node-order-service`'s full pipeline (extending Part 12) would deploy to a `staging` set of containers/ports automatically, run Newman/Postman API tests against staging, then pause for approval before repeating the "Stop Old Container → Start New Container → Health Check" sequence against the real production container.

---

### 9. Parallel Builds

**What it is:** Running independent stages (or independent jobs) **simultaneously** rather than sequentially, using Jenkins' `parallel { }` block — directly reducing total pipeline wall-clock time.

**Why it exists / problem it solves:** In Part 11/12's pipelines, Lint and Unit Tests are actually independent of each other (neither depends on the other's output) — running them sequentially wastes time; running them in parallel, on multiple executors (Part 9, topic 6), finishes both in the time of whichever one takes longer, not the sum of both.

**How it works internally:**
```groovy
stage('Validate') {
    parallel {
        stage('Lint') {
            steps { sh 'npm run lint' }
        }
        stage('Unit Tests') {
            steps { sh 'npm test -- --coverage' }
        }
    }
}
```
Jenkins schedules both stages onto separate executors (if available) simultaneously; the `Validate` stage as a whole only completes once **both** parallel branches finish, and fails if **either** one fails.

**Real-world example:** A large monorepo pipeline (topic 3) might run all seven applications' independent test suites in parallel across a fleet of agents, converting what would be a 35-minute sequential pipeline (5 minutes × 7 apps) into roughly 5-8 minutes total, limited only by available executor capacity.

**Where it fits:** A direct, practical optimization applicable to every Jenkinsfile built so far in this documentation (Parts 11-12) — Lint and Unit Tests in both `react-portal` and `node-order-service`'s pipelines are genuinely independent and are good candidates for this pattern.

---

### 10. Dependency Pipelines

**What it is:** A pipeline (job) that is deliberately triggered by, or waits for, the successful completion of a *different* job — expressing a real dependency relationship between two applications' pipelines (as opposed to topic 1's normal case, where all seven jobs are otherwise fully independent).

**Why it exists / problem it solves:** In this documentation's architecture (Part 8), `node-order-service` calls `node-user-service` at runtime — if a breaking API change is introduced in `node-user-service`, ideally `node-order-service`'s integration tests should run *against the newly-built* `node-user-service` image before either is deployed, to catch the incompatibility before it reaches production.

**How it works internally:** Jenkins' `build job:` step triggers another job and can wait for/inspect its result:
```groovy
stage('Trigger Downstream Integration Test') {
    steps {
        build job: 'node-order-service-integration-test',
              parameters: [string(name: 'USER_SERVICE_IMAGE', value: "${FULL_IMAGE}")],
              wait: true
    }
}
```

**Real-world example:** A "platform" or "shared-library" repository's own CI might trigger a downstream "smoke test every dependent service" job upon a successful build, catching breaking changes to shared code before they're merged into consuming services' pipelines.

**Where it fits:** An advanced pattern, not required at this documentation's current scale (Part 8 explicitly noted synchronous HTTP calls are simple enough not to need heavier coordination yet) — introduced here so the concept is understood before it becomes necessary as the architecture grows.

---

### 11. Build Matrices

**What it is:** A single pipeline definition that automatically runs the same set of stages multiple times, once for each combination of a defined set of variables (e.g., multiple Node.js versions, multiple operating systems) — using Jenkins Declarative Pipeline's `matrix { }` block.

**Why it exists / problem it solves:** Verifying that `node-order-service` genuinely works correctly on **both** Node.js 18 and Node.js 20 (e.g., during a planned runtime upgrade) would otherwise require manually duplicating the entire pipeline definition for each version.

**How it works internally:**
```groovy
pipeline {
    agent none
    stages {
        stage('Test Across Node Versions') {
            matrix {
                axes {
                    axis {
                        name 'NODE_VERSION'
                        values '18', '20'
                    }
                }
                stages {
                    stage('Test') {
                        agent { docker { image "node:${NODE_VERSION}-alpine" } }
                        steps {
                            sh 'npm ci && npm test'
                        }
                    }
                }
            }
        }
    }
}
```
Jenkins automatically expands this into two genuinely separate, parallel-capable sub-pipelines (`NODE_VERSION=18` and `NODE_VERSION=20`), each reported individually in the build result.

**Real-world example:** Open-source JavaScript libraries commonly test against a matrix of Node.js versions (`16.x`, `18.x`, `20.x`, `22.x`) and operating systems (`ubuntu-latest`, `windows-latest`, `macos-latest`) simultaneously, to guarantee broad compatibility before every release.

**Where it fits:** Not currently needed for this documentation's applications (which target one fixed Node.js 20 runtime throughout), but directly relevant if/when a Node.js version upgrade needs to be validated safely across all four backend services before committing to it.

---

### 12. Artifact Management (Across Multiple Applications)

*(Extends Part 9, topic 21 to the multi-application scale.)* **What it is:** Coordinating where and how each of the seven applications' build artifacts (coverage reports, compiled bundles, Docker images) are stored so they remain organized, discoverable, and don't collide with each other.

**How it works internally:** Because each application has its own Jenkins job (topic 1), Jenkins already namespaces artifacts naturally under `$JENKINS_HOME/jobs/<job-name>/builds/<number>/archive/` — there is no cross-application collision risk by construction. The one place that *does* need explicit namespacing is the shared local Docker registry (Part 12) — solved simply by each application having a distinct image name (`node-order-service`, `react-portal`, etc.), so `localhost:5000/node-order-service:a1b2c3d` and `localhost:5000/react-portal:a1b2c3d` never collide even though they might coincidentally share the same commit-SHA-derived tag on an unrelated day.

**Real-world example:** A shared local registry hosting all seven applications' images, browsable via the registry's catalog API:
```bash
curl http://localhost:5000/v2/_catalog
# {"repositories":["react-portal","react-admin","react-dashboard","node-auth-service","node-user-service","node-product-service","node-order-service"]}
```

---

## Recommended Jenkins Job/Folder Structure

Jenkins supports **Folders** (via the CloudBees Folders plugin, included in the "suggested plugins" set from Part 10) to organize related jobs visually and for access-control scoping:

```text
Jenkins Dashboard
├── frontend/                          (Folder)
│   ├── react-portal                   (Multibranch Pipeline)
│   ├── react-admin                    (Multibranch Pipeline)
│   └── react-dashboard                (Multibranch Pipeline)
├── backend/                            (Folder)
│   ├── node-auth-service              (Multibranch Pipeline)
│   ├── node-user-service              (Multibranch Pipeline)
│   ├── node-product-service           (Multibranch Pipeline)
│   └── node-order-service             (Multibranch Pipeline)
└── shared/                             (Folder)
    └── jenkins-shared-library-tests    (verifies the Shared Library from Part 14 itself)
```

**Why Multibranch Pipeline specifically (not a plain Pipeline job):** A Multibranch Pipeline job automatically discovers **every branch** in a repository that contains a `Jenkinsfile`, creating/removing a corresponding sub-job automatically as branches are created/deleted — meaning a developer's `fix/order-discount-calc` branch (Part 3, topic 14) automatically gets its own CI run the moment it's pushed, with zero manual Jenkins configuration required per branch. This is the job type actually configured in Part 10, step 16, and used throughout Parts 11-12.

**Access control benefit:** Folders can be scoped with role-based permissions (`Manage Jenkins → Manage and Assign Roles`, via the Role-based Authorization Strategy plugin) so, for example, the frontend team has admin rights over the `frontend/` folder's jobs without being able to modify `backend/` jobs — directly supporting the "least privilege" principle covered fully in Part 15.

---

```text
COMPLETED:
Part 13 — Jenkins CI/CD for Multiple Applications

NEXT:
Part 14 — Jenkins Shared Libraries
```

Say **CONTINUE** to generate Part 14.
