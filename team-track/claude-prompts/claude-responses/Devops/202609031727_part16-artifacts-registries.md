# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 16 — ARTIFACTS AND CONTAINER REGISTRIES

```text
Source
 ↓
Build
 ↓
Artifact
 ↓
Registry
 ↓
Deployment
```

This part consolidates and deepens the artifact/registry concepts touched throughout Parts 2, 5, 9, and 12-14 into one complete reference.

---

### 1. Build Artifacts

**What it is:** Any file produced by a build process that is preserved beyond the ephemeral build workspace (Part 9, topic 22) — test reports, coverage HTML, compiled bundles, SBOMs (Part 15, topic 21), and, most importantly for this documentation, Docker images.

**Why it exists / problem it solves:** A build's workspace is disposable and reused/cleaned between runs (Part 9, topic 22) — anything worth keeping (evidence a test passed, the actual thing to deploy) must be explicitly captured ("archived") to a location that outlives the workspace.

**How it works internally:** Jenkins' `archiveArtifacts` step (used throughout Parts 11, 14, 15) copies specified files into `$JENKINS_HOME/jobs/<job>/builds/<number>/archive/`, permanently associated with that specific build number — distinct from a registry (topic 4 below), which stores artifacts meant to be *consumed by other systems*, not just retained for human/audit inspection.

**Real-world example:** A build's JUnit XML report and HTML coverage report (Part 11) are build artifacts in this narrower sense — useful for a human reviewing why a build failed, but never `docker pull`ed or deployed by anything.

---

### 2. npm Artifacts

**What it is:** Specifically, a versioned, published npm package — relevant when this documentation's applications share code via a published internal package (Part 3, topic 24's multi-repo trade-off) rather than a monorepo's direct imports.

**How it works internally:** `npm publish` uploads a package (per its `package.json` `name`/`version`) to a registry (the public npm registry, or a private one like GitHub Packages/Azure Artifacts/Verdaccio) — consumers then `npm install @my-company/shared-types@2.1.0`, pinned to an exact published version via `package-lock.json`.

**Real-world example:** If this documentation's four Node.js services needed to share a common `OrderStatus` TypeScript enum without a monorepo, it would be published as `@my-company/shared-types`, versioned independently (Part 3, topic 21), and each service would declare an explicit dependency on the exact version it was tested against.

---

### 3. Docker Images (as Artifacts)

*(Full technical depth already covered in Part 5, topics 8, 13-14, 26-28.)* In the specific context of "artifacts," the key point is that a Docker image is this documentation's **primary deployable artifact** — everything upstream (source, `npm ci`, `npm run build`) exists to produce it, and everything downstream (Kubernetes, cloud deployment) exists to consume it. Unlike a build artifact (topic 1), an image is specifically designed to be pulled and executed by another system, not merely archived for human reference.

---

### 4. Docker Hub

*(Recap of Part 5, topic 11.)* Serving here as the baseline/default registry example — public, free for public images, but **not** where this documentation pushes its own private application images (`localhost:5000`, and later ACR/ECR, are used instead) — reserved for pulling official base images (`node:20-alpine`, `nginx:1.27-alpine`, `postgres:16-alpine`) throughout every Dockerfile in this documentation.

---

### 5. Azure Container Registry (ACR)

**What it is:** Microsoft Azure's managed, private Docker registry service — fully covered operationally in Part 22, introduced here as one of the three registry options this documentation's images can live in.

**Why it exists / problem it solves:** A self-hosted registry (like this documentation's local `localhost:5000`) requires you to manage its uptime, storage, backups, and TLS certificates yourself — ACR (and ECR, topic 6) offload all of that operational burden to the cloud provider, while adding native integration with the rest of that cloud's IAM (Part 15, topic 14) and Kubernetes service (AKS/EKS).

**How it works internally:** Functionally implements the same Docker Distribution API as any other registry (Part 5, topic 10) — `docker push myregistry.azurecr.io/node-order-service:2.4.1` works identically in shape to pushing to `localhost:5000`, differing only in the hostname and the authentication (`az acr login`, backed by Azure AD, instead of no-auth locally).

---

### 6. Amazon ECR (Elastic Container Registry)

**What it is:** AWS's equivalent managed registry service, covered operationally in Part 24 — same Docker Distribution API, authenticated via AWS IAM (`aws ecr get-login-password`) instead of Azure AD.

**Key differentiator worth noting:** Both ACR and ECR support **image scanning integrated directly into the registry itself** (a managed alternative to running Trivy as a separate Jenkins stage, Part 15 topic 20) — for production cloud deployments, many teams rely on this built-in registry-level scanning as a second, defense-in-depth layer alongside (not instead of) the CI-pipeline-level scan.

---

### 7. Private Registries

**What it is:** The general category encompassing this documentation's local `localhost:5000` registry (Part 12), plus ACR and ECR — any registry requiring authentication and not publicly world-readable, as opposed to Docker Hub's public repositories.

**Why every application image in this documentation is private:** Application source code and its packaged runtime represent real intellectual property and, more importantly, its Docker image often reveals significant information useful to an attacker (dependency versions, internal file structure, sometimes even accidentally-included configuration) — there is essentially never a good reason for a company's actual application images to be publicly pullable, unlike genuinely open-source projects' images.

**Local vs. cloud private registry trade-off:**
| | Local (`localhost:5000`) | Cloud (ACR/ECR) |
|---|---|---|
| Setup effort | Minimal (one `docker run`) | Requires cloud account/config |
| Availability | Only while your machine/registry container is up | Highly available, managed |
| Suitable for | Local learning, single-machine demos | Real production deployments |
| Used in this documentation | Parts 6-19 (local-first, per documentation rule 14) | Parts 22-24 (cloud parts) |

---

### 8. Image Tags

*(Recap of Part 5, topic 26.)* Worth re-emphasizing here in the artifact-management context: a tag is a **mutable pointer**, not the artifact itself — the immutable artifact is the underlying content digest (`sha256:abc123...`). This distinction matters enormously for the "`latest` problems" discussed in topic 11 below.

```bash
docker inspect --format='{{index .RepoDigests 0}}' node-order-service:2.4.1
# localhost:5000/node-order-service@sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b85
```
This digest is what should be used for a genuinely bulletproof reference to "exactly this build, guaranteed unchanged" — even more precise than a commit-SHA tag, since (in theory, though this documentation's convention never actually does this) a tag *could* be re-pushed to point at different content, while a digest mathematically cannot.

---

### 9. Semantic Versioning (Applied to Images)

*(Recap of Part 3, topic 21, applied specifically to Docker image tags here.)* This documentation's convention, established in Part 2, Stage 13 and reinforced in Part 5, topic 27: every CI build gets a commit-SHA tag (always, unconditionally); a SemVer tag is added **only** at actual release time (Part 3, topic 22), once a specific commit is deliberately promoted to a version number:

```bash
# Every merge to main (Part 2, Stage 6):
localhost:5000/node-order-service:a1b2c3d

# Only at release time (Part 3, topic 22):
localhost:5000/node-order-service:2.4.1
```
Both tags point at the identical image digest — SemVer tags are a human/release-process convenience layered on top of the always-present, always-reliable commit-SHA tag.

---

### 10. SHA-Based Tags

**What it is:** Using the Git commit SHA (or a shortened 7-character form, as used throughout every Jenkinsfile in Parts 11-14) directly as (part of) the Docker image tag.

**Why this is this documentation's primary/default tagging strategy:** It requires **zero additional process** — every single CI build automatically gets a perfectly unique, traceable tag, with no separate "who decides the version number" step needed. It directly answers "what code is in this exact image" with certainty — `git show a1b2c3d` shows exactly the source that produced it.

**Where it's used throughout this documentation:** Every `IMAGE_TAG = "${env.GIT_COMMIT.take(7)}"` line, starting in Part 11, through every Shared Library function in Part 14, and every Kubernetes deployment command in Part 19.

---

### 11. The `latest` Problems

**What it is:** The specific, well-known set of dangers created by using the `latest` tag as anything more than a passive, human-convenience alias.

**Problem 1 — non-determinism:** `latest` is a **moving target** — `docker pull node-order-service:latest` run today and the same command run tomorrow can silently return completely different image content, since "latest" just means "whatever was most recently pushed with that tag," not any specific version.

**Problem 2 — no automatic pull on `docker run`:** If an image tagged `latest` already exists locally (from a previous pull), `docker run node-order-service:latest` will **not** automatically re-pull a newer `latest` that's since been pushed to the registry — leading to the confusing, common bug of "I pushed a fix, but the deployed container is still running the old broken code," simply because the deployment target already had a locally-cached (now-stale) copy tagged `latest`.

**Problem 3 — breaks reliable rollback:** Part 12's `kubectl rollout undo` equivalent (and the manual Docker rollback procedure shown there) depends on being able to unambiguously reference "the previous version" — if every deployment only ever used `latest`, there would be no way to distinguish "the version currently running" from "the version that was running before it," since both were, at different times, tagged identically.

**This documentation's explicit rule (established from Part 2, Stage 13 onward):** `latest` is pushed alongside every real tag purely as a human convenience for manual `docker pull node-order-service:latest` during local inspection/debugging — **every actual deployment command, in every Jenkinsfile, in every Kubernetes manifest, throughout this entire documentation, references an explicit commit-SHA or SemVer tag, never `latest`.** This is a direct, load-bearing application of documentation rule 25 (mark environment-dependent placeholders explicitly) and rule 28 (prefer production-like approaches).

---

## The Complete Artifact Flow, Revisited

```text
Source (Git commit a1b2c3d)
 ↓
Build (npm ci && npm run build → dist/)
 ↓
Artifact (Docker image, built from dist/)
 ↓
Registry (localhost:5000/node-order-service:a1b2c3d — pushed only after Part 11/12's verify-before-push health check passes)
 ↓
Deployment (docker pull + docker run, referencing the EXACT SAME tag a1b2c3d — never latest)
```

Every arrow in this diagram corresponds to a specific, already-built mechanism from earlier parts: Source→Build is `npm run build` (Part 6/7); Build→Artifact is `docker build` (Part 5); Artifact→Registry is `docker push` (Part 12); Registry→Deployment is `docker pull` + `docker run` (Part 12) or, from Part 19 onward, `kubectl set image`.

---

```text
COMPLETED:
Part 16 — Artifacts and Container Registries

NEXT:
Part 17 — Kubernetes from Zero
```

Say **CONTINUE** to generate Part 17.
