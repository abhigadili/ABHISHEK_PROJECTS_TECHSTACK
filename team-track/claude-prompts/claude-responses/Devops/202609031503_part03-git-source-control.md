# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 3 — GIT AND SOURCE CONTROL

This part teaches Git specifically from a **DevOps perspective**: not just "how to use Git commands," but how repository structure, branching, and history directly determine how safely and quickly a CI/CD pipeline can operate.

---

### 1. Git Basics

**What it is:** Git is a **distributed version control system** — every developer's local clone is a complete copy of the entire project history, not just a checkout of the latest version.

**Why it exists / problem it solves:** Centralized version control systems (like the older SVN) required a constant connection to a central server and made that server a single point of failure. Git lets developers commit, branch, and view full history completely offline, syncing with others only when needed (`push`/`pull`).

**How it works internally:** Git stores data as a **content-addressable graph of objects** in `.git/objects/`:
- **Blob** — the content of a file
- **Tree** — a directory listing (mapping names to blobs/trees)
- **Commit** — a pointer to one tree, plus parent commit(s), author, and message
- Every object is identified by the **SHA-1/SHA-256 hash of its content** — this is why a commit ID (`a1b2c3d...`) is deterministic and tamper-evident: changing anything changes the hash.

**Real-world example:** The Linux kernel itself — the reason Git was created by Linus Torvalds — has hundreds of thousands of commits and thousands of contributors, all working from full local clones with no single point of failure.

**React/Node.js example:** Cloning `node-order-service` gives a developer the *entire* commit history of that service, going back to its first commit, fully browsable and searchable offline (`git log`, `git blame`), even on a plane with no internet.

**Where it fits in the lifecycle:** Git is the very first automated/tooled stage after "Local Development" in the Part 2 lifecycle — every subsequent stage (CI, Docker Build, Deployment) is triggered by, and traces back to, a specific Git commit.

---

### 2. Revert & Cherry-Pick

**What it is:** `git revert` creates a **new commit** that undoes the changes of a previous commit (without rewriting history). `git cherry-pick` takes a specific commit from one branch and re-applies it onto another branch.

**Why it exists / problem it solves:** In a shared, already-pushed history, you cannot safely delete/rewrite a commit that others may have already pulled (that would require a force-push and could corrupt teammates' local repos). `revert` safely undoes a bad change while preserving history. `cherry-pick` solves "I need this one specific fix on another branch, without merging everything else."

**How it works internally:**
```bash
# Revert: computes the inverse diff of the target commit and commits it
git revert a1b2c3d
# → creates a NEW commit "Revert 'fix: ...'" that undoes a1b2c3d's changes

# Cherry-pick: takes commit a1b2c3d's diff and replays it on the current branch
git checkout release/v2.3
git cherry-pick a1b2c3d
```

**Real-world example:** A hotfix committed to `main` also needs to go into an already-cut `release/v2.3` branch (which is being used for a slower QA cycle) — `cherry-pick` applies just that one commit to the release branch without merging all of `main`'s other in-progress work.

**React/Node.js example:** A commit fixing a null-pointer crash in `node-payment-service`'s `main` branch is cherry-picked into `hotfix/v3.1.2` so it can be released to production immediately, without waiting for other in-progress features on `main`.

**Where it fits in the lifecycle:** Used during "Release Management" (Part 1, topic 23) and hotfix handling — a targeted alternative to a full merge when only one specific change needs to travel between branches.

---

### 3. Repository

**What it is:** A repository ("repo") is the complete, versioned collection of a project's files and their entire history, stored in a hidden `.git` directory.

**Why it exists / problem it solves:** It's the fundamental unit of "a project" in Git — everything (branches, tags, commit history, configuration) lives inside one repository's `.git` folder.

**How it works internally:** `git init` creates the `.git/` directory containing `objects/` (all blobs/trees/commits), `refs/` (branch and tag pointers), and `HEAD` (pointer to the currently checked-out branch/commit).

**Real-world example:** `github.com/facebook/react` is a single repository containing React's entire multi-year commit history — cloning it (`git clone`) downloads that entire history to your machine.

**React/Node.js example:** `github.com/my-company/node-order-service` is its own independent repository, separate from `react-portal`'s repository — each has its own `.git` history, branches, and tags (this documentation uses a **multi-repo** structure, explained later in this part).

**Where it fits in the lifecycle:** The repository is what a Jenkins job's SCM configuration (Part 10) points at — one Jenkins job typically maps to one Git repository.

---

### 4. Working Tree

**What it is:** The working tree (working directory) is the actual set of files on disk that you see and edit — the checked-out version of whatever commit/branch is currently active.

**Why it exists / problem it solves:** It's the "editable" layer that sits on top of Git's internal, immutable commit history — you never edit history directly, you edit the working tree and then commit a new snapshot of it.

**How it works internally:** `git status` compares three things: the working tree, the staging area (index), and the last commit (`HEAD`) — reporting exactly what's changed, staged, or untracked between them.

**Real-world example:** Editing `App.tsx` in VS Code changes a file in your working tree; until you `git add` and `git commit`, Git's actual history is completely unaffected.

**React/Node.js example:** After running `npm run dev` on `react-portal` and manually testing a UI fix, the modified `src/components/CartSummary.tsx` file exists only in the working tree until committed.

**Where it fits in the lifecycle:** This is Stage 2 ("Local Development") of the Part 2 lifecycle, before anything is captured by Git proper.

---

### 5. Staging (The Index)

**What it is:** The staging area (also called "the index") is an intermediate holding area between the working tree and a commit — you explicitly choose which changes to include in the next commit.

**Why it exists / problem it solves:** Without staging, every commit would have to include *all* current changes. Staging lets you build a commit that contains exactly the logically-related changes you want (e.g., only the bug fix, not an unrelated debug `console.log` you also happen to have in your working tree).

**How it works internally:**
```bash
git add src/services/pricing.ts     # stage only this file
git status                          # shows it as "Changes to be committed"
git commit -m "fix: correct discount calc"   # commits ONLY staged changes
```
`git diff` shows working-tree-vs-staged differences; `git diff --staged` shows staged-vs-last-commit differences.

**Real-world example:** A developer fixes a bug and also accidentally leaves a debug print statement — `git add -p` (patch mode) lets them stage only the bug fix hunk, leaving the debug line unstaged and out of the commit.

**React/Node.js example:** While fixing `pricing.ts`, the developer also updated a local `.env` file for testing — `git add src/services/pricing.ts` stages only the real fix, leaving `.env` (which should never be committed anyway, per `.gitignore`) untouched.

**Where it fits in the lifecycle:** Occurs entirely within Stage 2/3 (Local Development/Git) of Part 2, before anything is pushed or visible to CI.

---

### 6. Commit

**What it is:** A commit is an immutable, permanent snapshot of the entire repository at a point in time, with a message, author, timestamp, and pointer(s) to its parent commit(s).

**Why it exists / problem it solves:** Commits are the atomic unit of history — they let you see exactly what changed, when, why (via the message), and by whom, and let you jump back to any prior state at will.

**How it works internally:** A commit object stores the SHA of a **tree** object (the full directory snapshot) and the SHA of its **parent commit** — this chain of parent pointers is what forms the project's history graph (a DAG — directed acyclic graph, since merges can have two parents).

**Real-world example:** `git log --oneline` on any mature open-source project shows thousands of these snapshot pointers chained together, each traceable back to the very first commit.

**React/Node.js example:**
```bash
git commit -m "fix(order-service): correct discount calculation for percentage-based coupons"
```
This becomes commit `a1b2c3d` — the exact identifier that flows through the entire rest of the Part 2 lifecycle (CI build, Docker tag, deployment record).

**Where it fits in the lifecycle:** The commit SHA is the traceability thread connecting every later stage — the Docker image tag, the Jenkins build number's associated commit, and the Kubernetes deployment's running version can all be traced back to this one identifier.

---

### 7. Branch

**What it is:** A branch is simply a movable, named pointer to a specific commit — "the tip of a line of development."

**Why it exists / problem it solves:** Branches let multiple people work on different features/fixes simultaneously without interfering with each other's in-progress work or with the stable `main` line.

**How it works internally:** A branch is literally just a 41-byte text file in `.git/refs/heads/<branch-name>` containing a commit SHA. Creating a branch (`git branch` / `git checkout -b`) is therefore near-instant — it doesn't copy any files, it just writes a new pointer.

**Real-world example:** GitHub shows a repo's branch count and lets you view any branch's file tree — each is just a different pointer into the same underlying commit graph.

**React/Node.js example:**
```bash
git checkout -b fix/order-discount-calc
```
creates `refs/heads/fix/order-discount-calc` pointing at the current commit; subsequent commits move that pointer forward, while `main` remains untouched.

**Where it fits in the lifecycle:** Feature/fix branches are where Stage 2-4 (Local Development → Git → Pull Request) of Part 2 take place, isolated from the `main` branch that CI/CD trusts for deployment.

---

### 8. Merge

**What it is:** Merging combines the changes from one branch into another, creating a new commit that has **two parent commits** (unless it's a "fast-forward" merge with no divergent history).

**Why it exists / problem it solves:** After developing a feature on its own branch, merge is how that work is integrated back into the shared `main` line, bringing both histories together.

**How it works internally:**
```text
main:     A---B---C
                    \
feature:             D---E

After `git merge feature` on main:

main:     A---B---C-------F   (F is a new "merge commit" with parents C and E)
                    \     /
feature:             D---E
```
Git performs a **three-way merge**: it finds the common ancestor (C), then combines the changes made in `main` (C→C) and `feature` (C→D→E) — if the same lines were changed differently in both, a **conflict** results, requiring manual resolution.

**Real-world example:** GitHub's "Merge pull request" button performs exactly this operation, and shows "This branch has conflicts that must be resolved" when a three-way merge can't be done automatically.

**React/Node.js example:** Merging `fix/order-discount-calc` into `main` after PR approval brings the pricing fix into the branch that Jenkins' CI/CD pipeline (Part 2, Stage 6+) actually watches and deploys from.

**Where it fits in the lifecycle:** This is the technical mechanism behind Stage 5 ("Code Review" → merge) transitioning into Stage 6 ("CI Pipeline") in Part 2 — merging to `main` is frequently what triggers the next full pipeline run.

---

### 9. Rebase

**What it is:** Rebasing takes the commits from one branch and **replays them on top of** a different base commit, producing a linear history instead of a merge commit.

**Why it exists / problem it solves:** Merge commits create a "bumpy," hard-to-read history with many parallel/converging lines. Rebase produces a clean, linear history — useful for keeping a feature branch up to date with `main` without a merge commit cluttering the log.

**How it works internally:**
```text
main:     A---B---C---D
                    \
feature:             E---F   (branched from B)

After `git rebase main` (while on feature):

main:     A---B---C---D
                        \
feature:                 E'---F'   (E and F are REPLAYED as new commits E', F' on top of D)
```
Crucially, rebase **rewrites commit history** — `E` and `F` become entirely new commits (`E'`, `F'`) with new SHAs, because their parent changed.

**Real-world example:** Many open-source projects (including the Linux kernel) require contributors to rebase their feature branch onto the latest `main` before merging, to keep history linear and bisectable.

**React/Node.js example:**
```bash
git checkout fix/order-discount-calc
git rebase main   # replay the fix commit on top of latest main
git push --force-with-lease origin fix/order-discount-calc
```

**⚠️ Critical rule:** **Never rebase a branch that others have already pulled/based work on** — since it rewrites SHAs, it breaks anyone else's history built on the old commits. Only rebase your own private, not-yet-shared (or exclusively-yours) feature branches. Always use `--force-with-lease` (never plain `--force`) when pushing a rebased branch, since it refuses to overwrite work you haven't seen.

**Where it fits in the lifecycle:** An alternative to Merge for integrating `main`'s latest changes into a feature branch before opening/updating a Pull Request (Part 2, Stage 3-4).

---

### 10. Tags

**What it is:** A tag is a named pointer to a specific commit, intended to be **permanent and unmoving** — unlike a branch, which is expected to move forward with new commits.

**Why it exists / problem it solves:** Branches change constantly; you need a stable, unambiguous way to mark "this exact commit is what we released as version 2.4.0" that will never silently move.

**How it works internally:** An **annotated tag** (recommended over a lightweight tag) is stored as its own Git object with a message, tagger, and date, pointing at a commit:
```bash
git tag -a v2.4.0 -m "Release 2.4.0: discount calculation fix"
git push origin v2.4.0
```

**Real-world example:** Every GitHub "Release" is built on top of a Git tag — `github.com/nodejs/node/releases/tag/v20.11.0` is exactly this mechanism.

**React/Node.js example:** After the discount-fix PR merges and passes CI/CD, the team tags the resulting commit `v2.4.1` on `node-order-service` — this tag is what's referenced in the changelog and can be checked out later to reproduce the exact release build.

**Where it fits in the lifecycle:** Tags are central to Release Management (Part 1, topic 23) — they're the human-readable, permanent anchor connecting a Git commit to a specific released version.

---

### 11. Remote

**What it is:** A remote is a named reference to another copy of the repository, typically hosted on a server (GitHub) — `origin` is the conventional name for the primary remote.

**Why it exists / problem it solves:** Since Git is distributed, "remote" is how a purely local, offline system connects to shared, collaborative infrastructure — pushing local commits somewhere others (and CI systems) can see them.

**How it works internally:** `.git/config` stores the remote's URL; `git fetch` downloads new objects/refs from the remote without touching your working tree; `git pull` is `fetch` + `merge` (or `rebase`, if configured) in one step; `git push` uploads your local commits to the remote.

**Real-world example:**
```bash
git remote -v
# origin  git@github.com:my-company/node-order-service.git (fetch)
# origin  git@github.com:my-company/node-order-service.git (push)
```

**React/Node.js example:** `git push origin fix/order-discount-calc` sends the local branch to GitHub — this is the exact action that makes the Jenkins webhook (Part 2, Stage 6) fire.

**Where it fits in the lifecycle:** The remote is the shared server (GitHub) that both humans (Pull Requests) and machines (Jenkins webhooks) observe — it's the literal handoff point from "local" to "team/automation."

---

### 12. Pull Request

*(Covered in depth in Part 2, Stage 4.)* From the Git-mechanics perspective specifically: a Pull Request is not a native Git concept at all — it's a feature layered on top of Git by the hosting platform (GitHub/GitLab), comparing two branches (or a fork and a branch) and providing a UI for review, discussion, and a controlled merge.

**How it works internally:** GitHub computes the diff between the PR branch and its target (`main`) using standard Git merge-base logic, and the "Merge" button ultimately runs an ordinary `git merge` (or squash/rebase, per repository settings) on the server side.

**React/Node.js example:** PR `#248` in `node-order-service` compares `fix/order-discount-calc` against `main`, and its "Squash and merge" option (a common repository setting) combines all of the branch's commits into a single, clean commit on `main` — keeping `main`'s history free of many small "wip" commits.

---

### 13. Branch Protection

**What it is:** Repository-level rules enforced by the Git hosting platform that restrict what can happen to specific branches (typically `main`) — e.g., no direct pushes, required approvals, required passing status checks.

**Why it exists / problem it solves:** Without protection, anyone with write access could push directly to `main`, bypassing code review and CI entirely — a single accidental `git push origin main --force` could destroy the branch's history. Branch protection makes the Pull Request + CI process **mandatory**, not just a convention people might forget to follow.

**How it works internally:** Configured in GitHub under `Settings → Branches → Branch protection rules`, enforced server-side — any `git push` attempt that violates the rule is rejected by GitHub's server before it ever reaches the branch.

**Real-world example:** A typical rule set: "Require a pull request before merging," "Require 1 approval," "Require status checks to pass" (Jenkins CI), "Require branches to be up to date before merging," "Do not allow force pushes," "Do not allow deletions."

**React/Node.js example:** `main` on `node-order-service` is configured so that a developer literally **cannot** `git push origin main` directly — GitHub rejects it with `remote: error: GH006: Protected branch update failed`, forcing all changes through the reviewed, CI-validated Pull Request flow.

**Where it fits in the lifecycle:** This is the technical enforcement mechanism guaranteeing that Stage 5-6 (Code Review, CI Pipeline) of Part 2 can never be skipped before code reaches `main`.

---

### 14. Feature Branches

**What it is:** Short-lived branches created off `main` (or `develop`) for a single feature or fix, merged back and then deleted.

**Why it exists / problem it solves:** Isolates in-progress, potentially-broken work from the stable shared branch, while still allowing that work to be pushed, backed up, and reviewed before it's "done."

**How it works internally:** Simple branch-off, commit, PR, merge, delete lifecycle: `git checkout -b feature/xyz` → commits → PR → merge → `git branch -d feature/xyz`.

**React/Node.js example:** `feature/add-order-export-csv` on `node-order-service`, alive for 3 days, merged into `main` via PR #251, then deleted — its purpose was singular and now fulfilled.

**Where it fits in the lifecycle:** The standard unit of work for Stage 2-5 of the Part 2 lifecycle in a trunk-based or GitFlow model alike.

---

### 15. Develop Branch

**What it is:** In GitFlow (see topic 18), `develop` is a long-lived branch representing the current, integrated "next release" state — sitting between short-lived feature branches and the stable `main`.

**Why it exists / problem it solves:** Gives a place to integrate multiple finished features before they're bundled into an official release, without letting half-finished work touch the always-deployable `main`.

**How it works internally:** Feature branches merge into `develop` first; `develop` is then periodically merged (via a release branch) into `main` when ready to ship.

**React/Node.js example:** `develop` on `node-order-service` might contain three merged features awaiting the next release, while `main` still reflects the last shipped, production-running version.

**Where it fits:** Only relevant to the GitFlow model — **not used** in trunk-based development (see topic 19), which this documentation's later CI/CD parts assume as the default, simpler model.

---

### 16. Main/Master

**What it is:** The primary, canonical branch of a repository — conventionally named `main` today (older repositories/tooling may still use `master`); represents the current, deployable (or already-deployed) state of the code.

**Why it exists / problem it solves:** Every repository needs one unambiguous "source of truth" branch that CI/CD pipelines, deployments, and new clones default to.

**How it works internally:** `main` is just a branch like any other technically — its special status comes entirely from **convention and branch protection configuration** (topic 13), not from any Git-internal distinction.

**React/Node.js example:** Jenkins' Multibranch Pipeline job for `node-order-service` (Part 10-11) is configured to auto-deploy only from `main` — any other branch only runs CI (build/test), never triggers a deployment.

**Where it fits in the lifecycle:** `main` is what the CD Pipeline (Part 2, Stage 15) trusts as deployable — this is precisely why branch protection on it matters so much.

---

### 17. Release Branches

**What it is:** A short-lived branch cut from `develop` (or `main`) specifically to stabilize a release — only bug fixes are allowed on it, no new features.

**Why it exists / problem it solves:** Lets a team keep stabilizing/testing a specific release candidate (fixing last-minute bugs found in QA) while development of the *next* release continues unblocked on `develop`/`main`.

**How it works internally:**
```bash
git checkout -b release/v2.4.0 develop
# only bugfix commits go here during QA stabilization
# once ready:
git checkout main && git merge release/v2.4.0 && git tag v2.4.0
git checkout develop && git merge release/v2.4.0
git branch -d release/v2.4.0
```

**React/Node.js example:** `release/v2.4.0` is cut when `react-portal` and its backing services are feature-complete for the release; QA tests against this branch's builds for a week while new features continue landing on `develop` unaffected.

**Where it fits:** Part of the GitFlow model — an explicit stabilization stage inserted before Stage 6+ of the Part 2 lifecycle actually deploys to production.

---

### 18. Hotfix Branches

**What it is:** A branch cut directly from `main` (bypassing `develop`) to fix a critical production bug immediately, then merged back into both `main` and `develop`.

**Why it exists / problem it solves:** A critical production bug can't wait for the next full release cycle through `develop` — hotfix branches allow an emergency, minimal, fast-tracked fix straight to production.

**How it works internally:**
```bash
git checkout -b hotfix/v2.4.1 main
# apply the critical fix
git checkout main && git merge hotfix/v2.4.1 && git tag v2.4.1
git checkout develop && git merge hotfix/v2.4.1
git branch -d hotfix/v2.4.1
```

**React/Node.js example:** A payment-calculation bug discovered in production on `node-order-service` (already at `v2.4.0`) is fixed on `hotfix/v2.4.1`, tagged, and deployed within the hour — merged back into `develop` afterward so the fix isn't lost when the next regular release ships.

**Where it fits:** An expedited, parallel path through the Part 2 lifecycle, skipping normal release cadence for genuinely urgent production issues.

---

### 19. GitFlow

**What it is:** A formal branching model combining `main`, `develop`, feature branches, release branches, and hotfix branches (topics 14-18) into one prescribed workflow.

**Why it exists / problem it solves:** Provides clear, well-defined rules for teams doing **scheduled, versioned releases** (e.g., releasing v2.4, v2.5, v2.6 on a calendar cadence) with a real QA/stabilization phase.

**How it works internally (full diagram):**
```text
main:      ----A--------------------F(v2.4.0)-----------H(v2.4.1 hotfix)
                                    /                    /
release:                 D----E---/                    /
                         /                              /
develop:  ----B----C---/-------G-----------------------/
              /        (release merged back)
feature: ----/
```

**Real-world example:** Historically common for desktop software and mobile apps with slower, versioned release cadences (e.g., app store releases every few weeks) where a dedicated stabilization window makes sense.

**React/Node.js example:** A team shipping `react-portal` as a boxed enterprise on-prem product (not continuously deployed SaaS) with quarterly versioned releases would use GitFlow's release branches for a multi-week QA cycle before each release.

**Where it fits:** GitFlow maps naturally onto **Continuous Delivery** (Part 1, topic 7) with longer release cycles — it does not fit well with Continuous Deployment, which favors the simpler model below.

---

### 20. Trunk-Based Development

**What it is:** A model where all developers commit small, frequent changes directly (or via very short-lived feature branches lasting hours, not weeks) into a single shared branch (`main`/"trunk").

**Why it exists / problem it solves:** GitFlow's long-lived branches cause large, painful merges and slow down continuous deployment. Trunk-based development keeps integration continuous and conflicts small, enabling true Continuous Deployment (Part 1, topic 8) — you cannot deploy multiple times a day if branches live for weeks before merging.

**How it works internally:**
```text
main: ----A---B---C---D---E---F---G----   (every commit potentially deployable)
              \  /       \ /
          (feature branches live HOURS, not weeks, merged immediately when done)
```
Incomplete features are hidden behind **Feature Flags** (Part 1, topic 29) rather than kept on a separate branch — this is the key technique that makes trunk-based development compatible with unfinished work.

**Real-world example:** Google's internal monorepo famously operates on a single trunk with virtually all engineers committing directly to it multiple times a day, relying heavily on feature flags and extensive automated testing.

**React/Node.js example:** This documentation's Jenkins pipelines (Parts 9-14) are designed around trunk-based development — every merge to `main` on `node-order-service` triggers an immediate CI/CD run, with no `develop`/`release` branch layer to manage.

**Where it fits in the lifecycle:** This is the branching model **assumed throughout the rest of this documentation** — simpler, and the natural fit for the Continuous Delivery/Deployment pipelines built in later parts.

---

### 21. Semantic Versioning

**What it is:** A versioning convention, `MAJOR.MINOR.PATCH` (e.g. `2.4.1`), where each number's increment carries a specific meaning about the nature of the change.

**Why it exists / problem it solves:** Without a convention, version numbers are meaningless noise. Semantic Versioning (SemVer) lets consumers of a package/service instantly understand the risk of upgrading, purely from the version number.

**How it works internally:**
- **MAJOR** (`2.x.x → 3.0.0`): breaking/incompatible API changes
- **MINOR** (`2.4.x → 2.5.0`): new, backward-compatible functionality
- **PATCH** (`2.4.1 → 2.4.2`): backward-compatible bug fixes only

**Real-world example:** npm's own dependency resolution relies entirely on SemVer — a `package.json` dependency of `^4.17.0` tells npm "any 4.x.x version is safe to auto-upgrade to, but never jump to 5.0.0 automatically" because a major bump signals breaking changes.

**React/Node.js example:** `node-order-service` moving from `v2.4.0` to `v2.4.1` (the hotfix from topic 18) signals to the team and any consuming services "this is a safe, non-breaking bug fix" — whereas `v2.4.0 → v3.0.0` would signal "check the changelog before deploying; the API contract may have changed."

**Where it fits in the lifecycle:** Directly feeds Release Management (Part 1, topic 23) and Docker image tagging conventions (Part 16).

---

### 22. Git Tags for Releases

*(Extends topic 10 with the release-specific workflow.)* In practice, a release is the combination of: merging a release/hotfix branch into `main`, creating an annotated SemVer tag on the resulting commit, and pushing that tag — which in a mature pipeline **automatically triggers** a release-specific CI/CD job (building and pushing a Docker image tagged to match, e.g. `node-order-service:2.4.1`, not just the commit SHA).

**React/Node.js example:**
```bash
git tag -a v2.4.1 -m "Hotfix: payment calculation rounding error"
git push origin v2.4.1
# → Jenkins Multibranch Pipeline detects the new tag automatically
# → builds and pushes localhost:5000/node-order-service:2.4.1
```

---

### 23. Commit Conventions

**What it is:** A standardized format for commit messages — most commonly **Conventional Commits**: `<type>(<scope>): <description>`, e.g. `fix(order-service): correct discount calculation`.

**Why it exists / problem it solves:** Free-form commit messages ("fixed stuff", "wip", "asdf") make history unreadable and prevent automation. A consistent format lets tooling automatically generate changelogs and even determine the next SemVer version.

**How it works internally:** Common types: `feat` (new feature → MINOR bump), `fix` (bug fix → PATCH bump), `docs`, `refactor`, `test`, `chore`, `BREAKING CHANGE:` in the footer (→ MAJOR bump). Tools like `semantic-release` or `standard-version` parse these prefixes across all commits since the last tag to automatically compute the next version number and generate `CHANGELOG.md`.

**Real-world example:** Angular's own repository popularized this convention; tools like `commitlint` are run as a Git hook (or CI step) to reject any commit message that doesn't follow the format.

**React/Node.js example:** The commit from topic 6, `fix(order-service): correct discount calculation for percentage-based coupons`, is exactly this convention — a `semantic-release` setup on `node-order-service` would automatically compute this as a PATCH bump (`2.4.0 → 2.4.1`) and generate the changelog entry without a human manually deciding the version number.

**Where it fits in the lifecycle:** An input to automated Release Management and Docker image tagging — removes a manual, error-prone decision ("what version number should this be?") from the release process entirely.

---

## Realistic Repository Structure

This documentation uses the following seven repositories throughout every later part — memorize these names, as they recur unchanged in Parts 6-30:

```text
my-company/
├── react-portal/              (React + Vite + TypeScript — customer-facing app)
├── react-admin/               (React + Vite + TypeScript — internal admin tool)
├── react-dashboard/           (React + Vite + TypeScript — analytics dashboard)
├── node-auth-service/         (Node.js + Express + TypeScript — authentication API)
├── node-user-service/         (Node.js + Express + TypeScript — user profile API)
├── node-product-service/      (Node.js + Express + TypeScript — product catalog API)
└── node-order-service/        (Node.js + Express + TypeScript — order/checkout API)
```

Each repository is structured internally like:
```text
node-order-service/
├── src/
│   ├── controllers/
│   ├── services/
│   ├── routes/
│   └── index.ts
├── test/
├── Dockerfile
├── .dockerignore
├── docker-compose.yml
├── Jenkinsfile
├── package.json
├── package-lock.json
├── tsconfig.json
├── .eslintrc.json
└── .gitignore
```

---

### 24. Repository Organization: Monorepo vs Multi-Repo

**What it is:** A **monorepo** stores all (or many) related projects/services in a **single** Git repository. A **multi-repo** (as used above) gives each project/service its **own** independent Git repository.

**Why this decision matters:** It fundamentally shapes how CI/CD pipelines, versioning, dependency management, and code ownership all work — it is one of the most consequential structural decisions a DevOps team makes.

#### Monorepo

**How it works internally:**
```text
my-company-monorepo/
├── apps/
│   ├── react-portal/
│   ├── react-admin/
│   └── react-dashboard/
├── services/
│   ├── node-auth-service/
│   ├── node-user-service/
│   ├── node-product-service/
│   └── node-order-service/
├── packages/
│   └── shared-types/          (shared TypeScript interfaces used by all apps/services)
└── package.json                (workspaces: ["apps/*", "services/*", "packages/*"])
```
Uses npm/yarn/pnpm **workspaces** so all projects share one `node_modules` and can directly import each other (e.g. `node-order-service` importing a shared `OrderStatus` enum from `packages/shared-types` with no publish step).

**Advantages:**
- Atomic cross-service changes (one PR can update a shared type AND every service using it, tested together).
- Easy code sharing without publishing internal npm packages.
- Single source of truth for versions/tooling config (one ESLint config, one CI system).

**Disadvantages:**
- CI must be smart about only building/testing what actually changed (via tools like Nx, Turborepo, or Bazel) — otherwise every commit rebuilds everything, which doesn't scale.
- A single repository can become very large, slowing clones/checkouts.
- Coarser access control — harder to restrict who can see/change a specific service's code.

**CI/CD implications:** Requires "affected" detection (e.g. `nx affected:build`) so a change to `react-admin` alone doesn't trigger rebuilding/redeploying `node-auth-service`. One Jenkins pipeline typically handles the whole repo, with internal logic to determine which apps changed.

#### Multi-Repo

**How it works internally:** Exactly the seven independent repositories shown above — no shared `node_modules`, no direct cross-repo imports; shared code (like common TypeScript types) must be published as a versioned private npm package that each service explicitly depends on via `package.json`.

**Advantages:**
- Each service has independent versioning, release cadence, and CI pipeline — a `node-order-service` deploy is completely decoupled from a `react-admin` deploy.
- Clear ownership boundaries — a team owns exactly one repo.
- Simpler, faster CI per repo (nothing to "detect" — the whole (small) repo is always in scope).

**Disadvantages:**
- Sharing code requires publishing/versioning an internal package (extra process overhead).
- Cross-service changes require coordinating multiple PRs across multiple repos, which can drift out of sync.
- More repositories to manage (webhooks, branch protection, secrets — configured N times instead of once).

**CI/CD implications:** Each repo gets its own dedicated Jenkins job/pipeline (Part 13 covers exactly this: "One Jenkins job per application"), triggered independently — this is simpler to reason about and is the model used throughout this documentation.

**When to use each:**
| Scenario | Recommendation |
|---|---|
| Small team (<15 engineers), tightly coupled services | Monorepo |
| Large org, many independent teams, independent release cadences | Multi-repo |
| Heavy code sharing between frontend/backend | Monorepo (or a well-maintained shared package registry) |
| Strict access control needed per service | Multi-repo |
| This documentation's examples | **Multi-repo** (simpler to teach and matches Part 13's "one Jenkins job per app" model) |

---

```text
COMPLETED:
Part 3 — Git and Source Control

NEXT:
Part 4 — Linux for DevOps
```

Say **CONTINUE** to generate Part 4.
