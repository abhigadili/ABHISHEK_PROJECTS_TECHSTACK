# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 22 — AZURE DEVOPS

Parts 1–21 built the entire pipeline **locally**: Git → local Jenkins (`:8080`) → Docker build → local registry (`localhost:5000`) → Kind cluster (`devops-local`, namespace `devops-demo`) → ingress-nginx → Helm (`charts/app/`). Every one of those local pieces has a direct, named Azure equivalent. This part does not rebuild the pipeline from scratch — it walks the *same* five applications (`react-portal`, `react-admin`, `react-dashboard`, `node-auth-service`, `node-user-service`, `node-product-service`, `node-order-service`) through the Azure service that replaces each local component, one at a time, so the mapping stays explicit instead of hand-wavy. Part 23 then takes this part's Azure Pipelines concept and writes the exact `azure-pipelines.yml` that replaces Part 13's Jenkinsfiles line by line.

**Local → Azure component map (keep this table open while reading the rest of this part):**

| Local component (Parts 1–21) | Azure replacement | Covered in |
|---|---|---|
| Git repository (local / GitHub) | Azure Repos | Section B |
| Jenkins (`localhost:8080`) | Azure Pipelines | Section C (concept) / Part 23 (full YAML) |
| Jenkins shared library artifacts, npm private packages | Azure Artifacts | Section D |
| Local registry `localhost:5000` | Azure Container Registry (ACR) | Section E |
| Kind cluster `devops-local` / namespace `devops-demo` | Azure Kubernetes Service (AKS) | Section F |
| (not used locally — new option) | Azure App Service (containers) | Section G |
| Ubuntu machine running Jenkins/Docker (Parts 4, 10) | Azure VM | Section H |
| `.env` files, Kubernetes `Secret` objects (Part 18 §7, Part 20 §5) | Azure Key Vault | Section I |
| `kubectl logs`, `kubectl top`, Prometheus/Grafana (Part 27, next) | Azure Monitor, Application Insights, Log Analytics | Section J |
| Local filesystem build artifacts | Azure Storage | Section K |
| Docker bridge network, Kind port mappings (Part 18 §2) | Azure Virtual Network, Subnets, NSGs | Section L |
| Kubernetes `Service type: LoadBalancer` (Part 17 §11) | Azure Load Balancer | Section M |
| ingress-nginx (Part 18 §8) | Azure Application Gateway (AGIC) or ingress-nginx on AKS | Section N |

---

## SECTION A — WHAT IS AZURE DEVOPS (AND HOW IT DIFFERS FROM "AZURE")

### 1. Azure DevOps — the Suite

**What it is:** Azure DevOps is Microsoft's **software delivery platform** — a suite of five integrated services, sold and administered together, independent of which cloud you eventually deploy to:

```text
Azure DevOps (organization: dev.azure.com/<your-org>)
├── Azure Boards       — work items, sprints, Kanban (project management — not used by this guide)
├── Azure Repos        — private Git hosting (replaces GitHub/local Git remote)
├── Azure Pipelines    — CI/CD engine (replaces Jenkins)
├── Azure Artifacts    — private package feeds (npm, NuGet, Maven, Python, universal)
└── Azure Test Plans   — manual/exploratory test tracking (not used by this guide)
```

**Why it exists / problem it solves:** Part 9 explained that Jenkins itself must be installed, patched, and kept available on a machine you own (Part 10's Ubuntu box). Azure DevOps removes that operational burden — the CI/CD engine (Azure Pipelines), the Git host (Azure Repos), and the package registry (Azure Artifacts) are all managed SaaS: no server to patch, no disk to fill up, no Jenkins process to restart after a crash.

**How it works internally:** Each Azure DevOps service is independently addressable and independently usable — you can use Azure Repos with Jenkins as the CI engine, or GitHub with Azure Pipelines as the CI engine. This guide uses Azure Repos + Azure Pipelines + Azure Artifacts together because that is the most common combination in real organizations already using Azure DevOps.

**Real-world example:** A company migrating off self-hosted Jenkins typically moves in this exact order — Git host first (lowest risk, Part 22 §B), then CI/CD engine (highest payoff, Part 23), then package feeds last (Section D) — because each migration is independently reversible.

**React/Node.js example:** All seven applications (`react-portal`, `react-admin`, `react-dashboard`, `node-auth-service`, `node-user-service`, `node-product-service`, `node-order-service`) move into **one** Azure DevOps **Organization** (`dev.azure.com/<your-org>`) and **one Project** (`devops-demo`, matching the Kubernetes namespace name from Part 18 for consistency), each app as its own **Repo** inside that project.

**Where it fits in the lifecycle:** Azure DevOps as a whole sits at the same lifecycle stage as "Git + Jenkins" combined (Part 2) — it is the source-control-and-automation layer, not the runtime. The application still runs on Kubernetes (Section F) exactly as in Parts 17–21; only *how the image gets there* changes.

### 2. Azure DevOps vs "Azure" (the Cloud Platform) — a Critical Distinction

**What it is:** Azure DevOps (`dev.azure.com`) and Azure (`portal.azure.com`) are **two separate products** with separate billing, separate login context switches, and separate CLIs, that are commonly confused because of the shared "Azure" name.

**Why the distinction matters:** Azure Pipelines (Azure DevOps) is what *builds and pushes* the Docker image. Azure Container Registry and AKS (plain Azure) are what *store the image and run the container*. A pipeline defined in Azure DevOps authenticates *into* Azure (the cloud) using a **Service Connection** (an Azure Active Directory / Entra ID service principal) to be allowed to push to ACR or deploy to AKS — the two products talk to each other over an explicit, permissioned bridge, they are not the same account automatically.

**How it works internally:**

```text
dev.azure.com/<org>/devops-demo          portal.azure.com
┌─────────────────────────┐              ┌──────────────────────────┐
│ Azure Repos              │              │ Resource Group            │
│ Azure Pipelines ─────────┼─ Service ────┼→ Azure Container Registry │
│ Azure Artifacts          │  Connection  │  Azure Kubernetes Service │
└─────────────────────────┘  (Entra ID    │  Azure Key Vault          │
                              service      │  Azure Monitor            │
                              principal)   └──────────────────────────┘
```

**Real-world example:** It is entirely normal for the person administering the Azure DevOps organization (setting up pipelines, repo permissions) to be a different person from the one administering the Azure subscription (creating resource groups, granting RBAC) — the Service Connection is the formal handoff between those two roles.

**React/Node.js example:** Section C's pipeline will define exactly one Service Connection, `azure-subscription-connection`, used by every one of the seven apps' pipelines to reach ACR (Section E) and AKS (Section F) — one connection, reused, not one per app.

**Where it fits:** Every command in Sections E–N of this part is run against **plain Azure** (via `az`, the Azure CLI, or the Azure Portal) to provision the target infrastructure; Section C and Part 23 configure **Azure DevOps** to reach that infrastructure.

### 3. Azure CLI — Setup

**What it is:** `az`, the command-line tool used throughout this part to create every Azure resource, mirroring how `kubectl`/`docker`/`helm` were used for the local stack.

```bash
# Install (Ubuntu — same machine used for local Jenkins in Part 10)
curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash

# Verify
az version

# Log in (opens a browser device-code flow)
az login

# Set the subscription this guide's resources will be created in
az account set --subscription "<SUBSCRIPTION_ID>"

# Create one resource group holding every resource this part creates
az group create --name devops-demo-rg --location eastus
```

**Explain every important line:** `az login` authenticates the CLI as your Azure Active Directory (Entra ID) identity — the same identity type used for the Service Connection in Section A.2. `az account set` is required whenever the login has access to more than one subscription (a common real-world case — dev/staging/prod are frequently separate subscriptions, Part 33). `az group create` creates a **Resource Group** — Azure's unit of lifecycle grouping; every resource in Sections E–N is created inside `devops-demo-rg` so the entire environment can be torn down with one command (`az group delete --name devops-demo-rg --yes`) — the cloud equivalent of `kind delete cluster` from Part 18.

**Placeholders used throughout this part:** `<SUBSCRIPTION_ID>`, `<TENANT_ID>`, and any resource name containing a global-uniqueness requirement (ACR name, Storage account name) are marked explicitly per Rule 25 — never invented as real-looking values.

---

## SECTION B — AZURE REPOS

**What it is:** Azure Repos is Azure DevOps's private Git hosting — functionally the same Git you already know from Part 3, just hosted by Microsoft instead of on `localhost` or GitHub.

**Why it exists / problem it solves:** Part 3 assumed a Git remote already existed without specifying where. Azure Repos is one concrete, production answer for teams already standardized on Azure DevOps for Pipelines/Boards — keeping code, pipelines, and work items inside one product avoids a second vendor and a second set of access-control rules.

**How it works internally:** Azure Repos is plain Git over HTTPS/SSH — no proprietary protocol. Every `git` command from Part 3 (`clone`, `push`, `pull`, `fetch`, branches, `.gitignore`) works completely unchanged; only the remote URL differs.

```bash
# Create the repo (one per application, matching Part 8's seven apps)
az repos create --project devops-demo --name react-portal
az repos create --project devops-demo --name node-auth-service
# ... repeat for react-admin, react-dashboard, node-user-service,
#     node-product-service, node-order-service

# Point the existing local repo (created in Part 3) at Azure Repos
cd ~/projects/react-portal
git remote add azure https://dev.azure.com/<org>/devops-demo/_git/react-portal
git push azure main
```

**Explain every important line:** `az repos create` provisions an empty Git repository inside the `devops-demo` Azure DevOps project — the direct analogue of `git init --bare` on a server, but managed. `git remote add azure ...` adds a **second** remote alongside any existing `origin`, so the migration is additive and reversible — nothing about the local repo's history, branches, or Part 3 workflow changes. `git push azure main` is the only new command; everything else (feature branches, PRs, commit conventions from Part 3) is identical.

**Branch protection (the Azure Repos equivalent of Part 3's manual discipline):**

```bash
az repos policy required-reviewer create \
  --project devops-demo --repository-id react-portal \
  --branch main --required-reviewer-ids "<reviewer-email>" \
  --blocking true --enabled true

az repos policy build create \
  --project devops-demo --repository-id react-portal \
  --branch main --build-definition-id <pipeline-id> \
  --blocking true --enabled true
```

**Explain every important line:** The `required-reviewer` policy blocks a merge to `main` until a named reviewer approves — enforcing code review as policy rather than convention. The `build` policy blocks a merge until the Azure Pipeline (Section C / Part 23) reports success — the direct cloud equivalent of a Jenkins-gated PR, and the mechanism that guarantees `main` is never merged with a failing build.

**Real-world example:** A team with 40 microservices creates 40 Azure Repos inside one project (or several projects grouped by domain) so that per-repo branch policies and per-repo pipeline triggers stay independent while sharing one Azure Boards backlog.

**React/Node.js example:** All seven of this guide's repos get the identical two policies above — required reviewer and required passing build — keeping `main` on every repo deployable at all times, matching the "trunk-based, always-deployable `main`" convention established in Part 3.

**Where it fits in the lifecycle:** Azure Repos replaces only the **source control** box in Part 2's lifecycle diagram. Nothing about *when* a developer commits, branches, or opens a PR changes.

**Local-only vs production-ready:** Azure Repos itself is production-ready as shown. The two `az repos policy` commands above are the minimum production baseline — a real team typically adds a build-validation policy per environment (Part 33) and a minimum-reviewer-count of 2 for `main`.

---

## SECTION C — AZURE PIPELINES (CONCEPT — FULL YAML IN PART 23)

**What it is:** Azure Pipelines is Azure DevOps's CI/CD engine — the direct replacement for the Jenkins installation from Parts 9–14. It executes a pipeline defined as YAML (`azure-pipelines.yml`, checked into the repo — Part 23) on **agents**, either Microsoft-hosted (ephemeral VMs Microsoft manages) or self-hosted (a VM/container you register yourself).

**Why it exists / problem it solves:** Part 10 required installing Jenkins on an Ubuntu machine you provision, patch, and keep running (single point of failure unless clustered). Microsoft-hosted agents remove that machine entirely — each pipeline run gets a fresh, disposable VM image with common tools (Node.js, Docker, `kubectl`, `helm`) preinstalled, torn down after the run.

**How it works internally:**

```text
git push (Azure Repos, Section B)
        ↓
Azure Pipelines trigger fires (webhook-equivalent, built in — no Jenkins
webhook plugin/config from Part 11 §3 needed)
        ↓
Pipeline run queued → Microsoft-hosted agent allocated (or self-hosted
agent polls and picks up the job — same pull model as Part 10's Jenkins
agent-to-controller connection)
        ↓
Stages execute in order (Build → Test → Docker → Push → Deploy → Verify —
identical stage names to Part 23's pipeline, mirroring Part 12's Jenkinsfile)
        ↓
Service Connection (Section A.2) authenticates each stage that touches
Azure (ACR push, AKS deploy) — replaces the Jenkins credentials store
from Part 15
```

**Microsoft-hosted vs self-hosted agents — decision table:**

| | Microsoft-hosted | Self-hosted |
|---|---|---|
| Direct local-guide equivalent | New concept (no local equivalent) | Part 10's Jenkins agent/controller on Ubuntu |
| Setup | None — selected by `pool: vmImage` in YAML | Install the Azure Pipelines agent on a VM (Section H) or container yourself |
| Cost model | Free tier: 1 parallel job, 1,800 min/month (public repos: unlimited) | Free — you already pay for the VM |
| Custom software / internal network access | Not possible — fixed image | Full control — required if the pipeline must reach a private/on-prem resource |
| Used by this guide for | `react-portal` and all Node.js services (Section E–F only need Docker + `kubectl` + `helm`, all preinstalled) | Not required for this guide's scope |

**Real-world example:** A team whose build needs a licensed proprietary compiler unavailable on Microsoft's hosted image registers a self-hosted agent on an Azure VM (Section H) with that compiler preinstalled — otherwise, Microsoft-hosted is the default recommendation for exactly the reason Part 10 required manual Jenkins setup in the first place: less to own.

**React/Node.js example:** Part 23's `azure-pipelines.yml` sets `pool: vmImage: 'ubuntu-latest'` — the Microsoft-hosted Ubuntu image already contains Node.js (versions selectable via `UseNode@2` task), Docker, and the Azure CLI, covering every tool Part 12's local Jenkinsfile needed.

**Where it fits in the lifecycle:** Azure Pipelines replaces the **entire CI engine box** from Part 2 — Build, Test, Docker Build, and (in Section F) Deploy all execute here, exactly as they did inside Jenkins in Parts 11–14. The *stage order and purpose are unchanged*; only the execution engine and its YAML syntax change (Part 23 does the line-by-line Jenkinsfile → YAML conversion).

**Common errors / troubleshooting (concept-level — full list in Part 23):**

| Symptom | Cause | Fix |
|---|---|---|
| Pipeline never triggers after `git push` | Trigger paths/branches misconfigured, or CI trigger disabled on the pipeline's settings | Check `trigger:` block in YAML (Part 23) and the pipeline's "Triggers" tab in the Azure DevOps UI |
| `##[error]` on any `az` / `docker` step calling into Azure | Service Connection not authorized for this pipeline, or expired | Re-authorize the connection under Project Settings → Service Connections |
| Job stuck "Queued" indefinitely on Microsoft-hosted pool | Free-tier parallel-job quota exhausted (common on brand-new organizations until Microsoft grants the free grant, which can take a support request) | Request the free-tier grant, or switch to a self-hosted agent (Section H) temporarily |

**Local-only vs production-ready:** Microsoft-hosted agents are production-ready as-is for this guide's workloads. Self-hosted agents require the same OS-hardening discipline as Part 15 applied to Jenkins itself if used in production.

---

## SECTION D — AZURE ARTIFACTS

**What it is:** Azure Artifacts is a private package registry supporting npm, NuGet, Maven, Python, and generic "Universal Packages" feeds — the direct cloud equivalent of Part 14's Jenkins Shared Library concept generalized to *any* reusable package, not just Groovy pipeline code.

**Why it exists / problem it solves:** Part 14 solved reuse of *pipeline logic* across Jenkinsfiles via a Shared Library. It did not address reuse of *application code* — e.g., a shared TypeScript types package (`@devops-demo/api-types`) used by both `react-portal` and `node-auth-service`. Publishing that package to the public npm registry would leak internal API shapes; Azure Artifacts hosts it privately instead.

**How it works internally:**

```bash
# Create an npm feed (once)
az artifacts universal publish --organization https://dev.azure.com/<org> \
  --feed devops-demo-npm --scope project --project devops-demo \
  --name api-types --version 1.0.0 --path ./packages/api-types

# Each app's .npmrc points npm install at the private feed for the
# @devops-demo scope, falling back to public npm for everything else
```

```ini
# .npmrc (checked into each of the seven repos)
@devops-demo:registry=https://pkgs.dev.azure.com/<org>/devops-demo/_packaging/devops-demo-npm/npm/registry/
always-auth=true
```

**Explain every important line:** The `@devops-demo:registry=` scoping means `npm install @devops-demo/api-types` resolves against Azure Artifacts, while `npm install react` still resolves against the public npm registry — both work from the same `npm install` command in each app's Dockerfile (Part 6/7) without any Dockerfile change, only this `.npmrc` addition. `always-auth=true` forces every request (not just publish) to carry the auth token, required because the feed is private.

**Real-world example:** A platform team publishes an internal `@devops-demo/ui-components` React component library and an `@devops-demo/logger` Node.js logging wrapper to this feed — every one of the seven apps installs both via ordinary `npm install`, with version bumps flowing through Azure Artifacts exactly like any public npm dependency bump.

**React/Node.js example:** `react-portal`, `react-admin`, and `react-dashboard` share one `@devops-demo/ui-components` package; `node-auth-service`, `node-user-service`, `node-product-service`, and `node-order-service` share one `@devops-demo/api-types` package generated from a common OpenAPI spec — both published to this one feed.

**Where it fits in the lifecycle:** Azure Artifacts sits *before* the Build stage — `npm install` (Build stage, Section C) resolves both apps' shared packages from here, the same lifecycle position as any `package.json` dependency.

**Local-only vs production-ready:** This is a genuinely optional part of the migration — a team with no shared internal packages can skip Azure Artifacts entirely and keep using public npm, exactly as Parts 1–21 did.

---

## SECTION E — AZURE CONTAINER REGISTRY (ACR)

**What it is:** ACR is a managed, private Docker registry — the direct, one-to-one cloud replacement for Part 16's `localhost:5000` local registry.

**Why it exists / problem it solves:** `localhost:5000` (Part 16) only works because Jenkins, Docker, and Kind all run on the *same* machine. The moment CI runs on a Microsoft-hosted agent (Section C) — a different, ephemeral machine every run — `localhost:5000` no longer resolves to anything. ACR is reachable over the public internet (with access control), solving exactly this problem.

**How it works internally:**

```bash
# Create the registry (name must be globally unique across all of Azure)
az acr create --resource-group devops-demo-rg \
  --name <UNIQUE_ACR_NAME> --sku Standard

# Authenticate Docker to it (same 'docker login' concept as Part 16 §3,
# different registry hostname)
az acr login --name <UNIQUE_ACR_NAME>

# Tag and push — identical docker commands to Part 16, only the registry
# hostname changes
docker build -t <UNIQUE_ACR_NAME>.azurecr.io/react-portal:$(git rev-parse --short HEAD) .
docker push <UNIQUE_ACR_NAME>.azurecr.io/react-portal:$(git rev-parse --short HEAD)
```

**Explain every important line:** `--sku Standard` selects ACR's mid-tier (Basic/Standard/Premium — Premium adds geo-replication and is only needed for multi-region production, Part 26). The image tag format `<registry>.azurecr.io/<app-name>:<short-sha>` is *identical in structure* to Part 16's `localhost:5000/react-portal:<short-sha>` convention — only the registry hostname segment changes, so every downstream reference (Helm `values-*.yaml` `image.repository`, Part 21 §17) needs exactly one line changed per environment.

**Image mapping table (keep tags consistent across the whole guide):**

| Local (Part 16) | Azure (this section) |
|---|---|
| `localhost:5000/react-portal:<sha>` | `<acr-name>.azurecr.io/react-portal:<sha>` |
| `localhost:5000/node-auth-service:<sha>` | `<acr-name>.azurecr.io/node-auth-service:<sha>` |

**Granting AKS pull access (the step with no local equivalent — Kind's local registry needed no auth, Part 18 §6):**

```bash
az aks update --resource-group devops-demo-rg --name devops-demo-aks \
  --attach-acr <UNIQUE_ACR_NAME>
```

**Explain this line:** `--attach-acr` grants the AKS cluster's managed identity the `AcrPull` role on the registry — the cloud equivalent of Part 18 §6's containerd `hosts.toml` mirror trick, but implemented as IAM role assignment instead of a network-level registry mirror.

**Real-world example:** `az acr login` under the hood retrieves a short-lived OAuth token and calls `docker login` with it — this is why CI pipelines (Section C) use a **Service Connection**, not a long-lived password, to authenticate: the token Azure Pipelines' `Docker@2` task obtains is scoped and expires automatically.

**Common errors / troubleshooting:**

| Symptom | Cause | Fix |
|---|---|---|
| `unauthorized: authentication required` on `docker push` | `az acr login` token expired (tokens are short-lived) or wrong ACR name | Re-run `az acr login --name <name>` |
| `ImagePullBackOff` in AKS after a successful push | `--attach-acr` never run, or run against the wrong ACR | Verify with `az aks show --name devops-demo-aks --query "identityProfile"` and re-run `az aks update --attach-acr` |
| ACR name creation fails with "name already in use" | ACR names are globally unique across *all* Azure customers, not just your subscription | Pick a more specific name (e.g., include a random suffix) |

**Local-only vs production-ready:** ACR as configured here is production-ready. Premium SKU + geo-replication (not covered — out of this guide's local-to-cloud scope) is the production upgrade for multi-region deployments (Part 26).

---

## SECTION F — AZURE KUBERNETES SERVICE (AKS)

**What it is:** AKS is Azure's managed Kubernetes control plane — the direct cloud replacement for Part 18's Kind cluster (`devops-local`).

**Why it exists / problem it solves:** Kind (Part 18) runs Kubernetes *nodes as Docker containers on your laptop* — explicitly a local-learning tool (Part 18 §1 said so directly). It has no real worker capacity, no persistent public IP, and dies when your laptop shuts down. AKS provisions a real, managed control plane (patched and upgraded by Microsoft) plus real VM-backed worker nodes with genuine compute capacity.

**How it works internally:**

```bash
# Create the cluster — 2 worker nodes, roughly mirroring Kind's
# "1 control-plane + 2 workers" shape from Part 18 (AKS's control plane
# is fully managed and not user-visible/billed as a node)
az aks create --resource-group devops-demo-rg --name devops-demo-aks \
  --node-count 2 --node-vm-size Standard_DS2_v2 \
  --network-plugin azure --generate-ssh-keys \
  --enable-managed-identity

# Fetch kubeconfig — replaces Part 18's automatic `kind create cluster`
# context switch
az aks get-credentials --resource-group devops-demo-rg --name devops-demo-aks

# Verify — identical kubectl commands to every prior Kubernetes part
kubectl get nodes
kubectl create namespace devops-demo
```

**Explain every important line:** `--node-count 2` and `--node-vm-size Standard_DS2_v2` size the worker pool — the direct AKS equivalent of Kind's `extraPortMappings`/multi-node `kind-config.yaml` from Part 18 §2, except these are real Azure VMs, individually billed. `--network-plugin azure` (vs. the default `kubenet`) gives each Pod a routable Azure VNet IP directly — required later for Application Gateway Ingress Controller (Section N) to route to Pods without an extra NAT hop. `--enable-managed-identity` is what Section E's `--attach-acr` and Section I's Key Vault CSI driver both depend on — it gives the cluster its own Azure identity instead of requiring a stored service-principal secret. `az aks get-credentials` writes AKS's connection details into `~/.kube/config`, adding a new context alongside Kind's — `kubectl config get-contexts` shows both, and `kubectl config use-context` switches between your local Kind cluster and AKS exactly as it would between any two clusters.

**Deploying to AKS — reusing Part 21's Helm chart unchanged:**

```bash
helm upgrade --install react-portal ./charts/app \
  -f charts/app/values-react-portal.yaml \
  --set image.repository=<acr-name>.azurecr.io/react-portal \
  --set image.tag=<short-sha> \
  -n devops-demo --create-namespace --atomic --timeout 120s
```

**Explain this line:** This is the **exact same Helm command** from Part 21 §21's Jenkinsfile — `charts/app/` and `values-react-portal.yaml` are unchanged, the namespace name `devops-demo` is unchanged. The only new override is `image.repository`, pointing at ACR (Section E) instead of `localhost:5000` — proof that Part 21's chart-per-app-values design (rather than hardcoding the registry into the template) was the correct call, since moving clouds required editing zero template files.

**Ingress on AKS:** ingress-nginx (Part 18 §8) installs on AKS completely unchanged via the same Helm command from Part 18 — AKS additionally offers Application Gateway Ingress Controller as an Azure-native alternative, covered in Section N, so a team can choose either without changing any application-level Ingress YAML (only the `ingressClassName` value differs).

**Real-world example:** A production AKS cluster typically enables **cluster autoscaler** (`--enable-cluster-autoscaler --min-count 2 --max-count 5`) so node count grows with Pod scheduling pressure — Kind has no equivalent, since your laptop's total CPU/RAM is a hard local ceiling Part 18 never needed to work around.

**Common errors / troubleshooting:**

| Symptom | Cause | Fix |
|---|---|---|
| `kubectl get nodes` returns nothing / wrong cluster | Active context still `kind-devops-local` | `kubectl config use-context devops-demo-aks` |
| Pods `Pending` indefinitely | Node pool undersized for requested `resources.requests` (Part 20 §3) | `kubectl describe pod <name>` → check `Events`; scale node pool or lower requests |
| `az aks create` fails with quota error | Subscription's regional vCPU quota exhausted (common on new/free subscriptions) | Request a quota increase, or pick a smaller `--node-vm-size` |

**Local-only vs production-ready:** Kind is explicitly local-only (Part 18 §1). Everything in this section — cluster, managed identity, ACR attach — is production-ready; the cluster autoscaler and multi-zone node pools mentioned above are the additional production hardening covered further in Part 26.

---

## SECTION G — AZURE APP SERVICE (ALTERNATIVE TO AKS)

**What it is:** Azure App Service is a fully managed PaaS for running a **single container** (or a plain Node.js app with no container at all) without owning any Kubernetes concepts — no Deployments, Pods, Services, or Ingress.

**Why it exists / problem it solves:** AKS (Section F) is the right tool when you already have Part 17–21's Kubernetes knowledge and need multiple coordinated services, autoscaling, and Helm-managed releases. Many real teams have exactly one or two simple services and find full Kubernetes to be more operational surface than the workload justifies — App Service exists for exactly that case.

**How it works internally:**

```bash
az appservice plan create --resource-group devops-demo-rg \
  --name devops-demo-plan --is-linux --sku B1

az webapp create --resource-group devops-demo-rg \
  --plan devops-demo-plan --name devops-demo-react-portal \
  --deployment-container-image-name <acr-name>.azurecr.io/react-portal:<short-sha>

az webapp config appsettings set --resource-group devops-demo-rg \
  --name devops-demo-react-portal \
  --settings WEBSITES_PORT=80
```

**Explain every important line:** `az appservice plan create` provisions the underlying compute tier (`B1` = Basic — one small VM instance; production would use at minimum `P1v3`, Premium tier, for autoscaling and staging slots). `az webapp create --deployment-container-image-name` points App Service directly at the ACR image built in Section E — App Service pulls and runs that one container, with no Deployment/ReplicaSet/Pod concepts underneath it to manage. `WEBSITES_PORT` tells App Service which container port to route traffic to — the App Service equivalent of a Kubernetes Service's `targetPort` (Part 17 §9).

**Decision table — when to use App Service instead of AKS:**

| Criterion | AKS (Section F) | App Service (this section) |
|---|---|---|
| Number of coordinated services | Many (this guide's 7 apps, one Ingress routing all) | Best for 1 service per App Service instance |
| Need Helm/multi-environment values (Part 21) | Yes | No — App Service has its own, simpler config/slots model |
| Team already knows Kubernetes | Leverages Parts 17–21 directly | Kubernetes knowledge not required at all |
| Autoscaling granularity | Per-Pod, fine-grained (Part 20 §8) | Per-instance, coarser |
| This guide's primary path | ✅ (Sections F, all remaining parts) | Documented here as the alternative, not used further |

**Real-world example:** A team running one internal admin dashboard container with no other services often chooses App Service specifically to avoid paying for and operating an AKS control plane's worth of complexity for a single container.

**React/Node.js example:** `react-dashboard` (low-traffic, internal-only) is a realistic App Service candidate even in an org that runs its customer-facing `react-portal` and all four `node-*` services on AKS — App Service and AKS coexist in the same subscription without conflict, since both simply pull from the same ACR (Section E).

**Where it fits:** App Service is a Deployment-stage *alternative* to Section F, not an additional stage — a given application runs on exactly one of the two, never both.

**Local-only vs production-ready:** Production-ready as shown; `B1` SKU is a cost-minimized tier for demonstration — production traffic would use `P1v3` or higher with `--number-of-workers` > 1 for redundancy.

---

## SECTION H — AZURE VM

**What it is:** An Azure Virtual Machine — plain infrastructure-as-a-service (IaaS), the direct cloud equivalent of the Ubuntu machine Part 4 and Part 10 assumed you already had.

**Why it exists / problem it solves:** Sections C, F, and G all avoid needing a VM you manage directly. An Azure VM becomes necessary specifically when something requires a machine you fully control — a self-hosted Azure Pipelines agent (Section C's alternative) needing custom software, or a lift-and-shift of the exact local Jenkins setup from Part 10 without adopting Azure Pipelines at all.

**How it works internally:**

```bash
az vm create --resource-group devops-demo-rg --name devops-demo-jenkins-vm \
  --image Ubuntu2204 --size Standard_B2s \
  --admin-username azureuser --generate-ssh-keys

az vm open-port --resource-group devops-demo-rg \
  --name devops-demo-jenkins-vm --port 8080
```

**Explain every important line:** `--image Ubuntu2204` provisions the same Ubuntu 22.04 base Part 4 assumed for every local command in this guide — every command from Parts 4–16 (`apt install`, Docker install, Jenkins install) works completely unchanged after SSH-ing into this VM. `az vm open-port --port 8080` opens the Network Security Group (Section L) rule allowing inbound traffic to Jenkins's default port — without it, the VM firewall blocks the exact port Part 10 relied on being open locally.

**Real-world example:** A team not ready to migrate off Jenkins but wanting cloud-hosted infrastructure runs **Part 10's Jenkins setup unchanged, verbatim**, on this VM instead of a laptop — no Jenkinsfile, plugin, or pipeline change required, only the machine moved.

**React/Node.js example:** This is exactly the migration path a team takes if it wants to keep Parts 9–16's Jenkins pipelines exactly as built, while gaining ACR (Section E) and AKS (Section F) as the cloud-hosted registry/runtime — Jenkins-on-Azure-VM deploying to AKS is a completely valid, common production architecture, distinct from this guide's primary Azure Pipelines path (Section C, Part 23).

**Where it fits:** An Azure VM is infrastructure, not a pipeline stage — it is *where* Section C's self-hosted-agent alternative, or a lifted-and-shifted Jenkins controller, would run.

**Local-only vs production-ready:** `Standard_B2s` is a cost-minimized size for demonstration; production Jenkins controllers typically use `Standard_D4s_v5` or larger plus a managed disk sized for build artifact retention, and should sit behind Azure Load Balancer/Application Gateway (Sections M–N) rather than exposing port 8080 directly to the internet as shown above (the `open-port` command here is for local learning/testing reachability only — Rule 29).

---

## SECTION I — AZURE KEY VAULT

**What it is:** Azure Key Vault is a managed secrets store — the cloud replacement for the `.env` files (Part 6 §4, Part 7 §4) and Kubernetes `Secret` objects (Part 18 §7) used locally.

**Why it exists / problem it solves:** Part 20 §5 already flagged that raw Kubernetes `Secret` objects are only base64-encoded, not encrypted-at-rest by default, and that production systems should source secret *values* from an external system. Key Vault is that external system for Azure deployments — secrets are encrypted at rest with Microsoft-managed (or customer-managed) keys, access-logged, and independently rotatable without a new container image or Helm release.

**How it works internally:**

```bash
az keyvault create --resource-group devops-demo-rg \
  --name devops-demo-kv --location eastus

az keyvault secret set --vault-name devops-demo-kv \
  --name node-auth-service-db-password --value "<PLACEHOLDER_VALUE>"
```

**Connecting Key Vault to AKS — the Secrets Store CSI Driver:**

```bash
az aks enable-addons --resource-group devops-demo-rg \
  --name devops-demo-aks --addons azure-keyvault-secrets-provider
```

```yaml
# secretproviderclass.yaml — mounts Key Vault secrets as files inside the Pod,
# and optionally syncs them into a native Kubernetes Secret Part 18's
# volumeMounts (Part 18 §7) already know how to consume
apiVersion: secrets-store.csi.x-k8s.io/v1
kind: SecretProviderClass
metadata:
  name: node-auth-service-secrets
  namespace: devops-demo
spec:
  provider: azure
  parameters:
    usePodIdentity: "false"
    useVMManagedIdentity: "true"
    userAssignedIdentityID: "<AKS_KUBELET_IDENTITY_CLIENT_ID>"
    keyvaultName: devops-demo-kv
    objects: |
      array:
        - |
          objectName: node-auth-service-db-password
          objectType: secret
    tenantId: "<TENANT_ID>"
  secretObjects:
    - secretName: node-auth-service-db-secret
      type: Opaque
      data:
        - objectName: node-auth-service-db-password
          key: DB_PASSWORD
```

**Explain every important line:** `az aks enable-addons --addons azure-keyvault-secrets-provider` installs the CSI driver as a DaemonSet on every AKS node — no Helm chart or manual YAML needed for the driver itself, only for each app's `SecretProviderClass`. `useVMManagedIdentity: "true"` + `userAssignedIdentityID` authenticates the CSI driver as the AKS node pool's own managed identity (Section F's `--enable-managed-identity`) — no stored client secret anywhere in cluster or repo, matching Rule 26 (never invent/store credentials). `secretObjects` is what makes this compatible with zero changes to Part 18 §7's Pod spec — the CSI driver creates a native Kubernetes `Secret` named `node-auth-service-db-secret` from the Key Vault value, and the Deployment's existing `envFrom: secretRef:` (Part 18 §7) consumes it exactly as before.

**Real-world example:** Rotating a database password becomes `az keyvault secret set` followed by a Pod restart (to remount the CSI volume) — no new Docker image build, no `git push`, no CI/CD run — a meaningfully faster and lower-risk rotation path than baking secrets into `Secret` manifests checked into Git (explicitly the anti-pattern Part 18 §7 and Part 20 §5 warned against).

**Where it fits:** Key Vault sits *outside* the Section C pipeline entirely — it is consulted at Pod-startup time by the CSI driver, not at build or push time, keeping secret values completely out of both the pipeline logs and the Docker image layers.

**Common errors / troubleshooting:**

| Symptom | Cause | Fix |
|---|---|---|
| Pod stuck `ContainerCreating`, event shows CSI mount failure | `userAssignedIdentityID` wrong, or identity lacks Key Vault "Get" permission | `az keyvault set-policy --name devops-demo-kv --object-id <identity-object-id> --secret-permissions get` |
| Secret value not updating after `az keyvault secret set` | CSI driver only reads at mount time (Pod start), not continuously | Restart the Pod (`kubectl rollout restart deployment/node-auth-service`), or configure the CSI driver's auto-rotation poll interval |

**Local-only vs production-ready:** This entire section is the production-ready replacement for Part 18 §7's plain-YAML `Secret` approach, which that same section already flagged as local-learning-only.

---

## SECTION J — AZURE MONITOR, APPLICATION INSIGHTS, AND LOG ANALYTICS

**What it is:** Three layered observability services — Azure Monitor (the umbrella platform and metrics/alerting engine), Log Analytics (the log storage and query backend, using the Kusto Query Language / KQL), and Application Insights (application-level distributed tracing/APM, built on top of the other two) — together the Azure-native replacement for the `kubectl logs`/`kubectl top` manual inspection used through Parts 17–21.

**Why it exists / problem it solves:** `kubectl logs <pod>` (used throughout this guide) only shows *one Pod's* logs, only while that Pod still exists, and requires you to already know which Pod to look at. The moment `react-portal` or `node-order-service` scales to 5 replicas (Part 20 §8) or a Pod is evicted and replaced, manual `kubectl logs` inspection stops being a workable debugging strategy — this is exactly the gap Part 27 (Observability) addresses generically, and this section is its Azure-specific implementation.

**How it works internally:**

```bash
# Log Analytics workspace — the storage/query backend
az monitor log-analytics workspace create \
  --resource-group devops-demo-rg --workspace-name devops-demo-logs

# Enable Container Insights on AKS — ships every container's stdout/stderr
# (the exact same stream 'kubectl logs' reads) into Log Analytics automatically
az aks enable-addons --resource-group devops-demo-rg \
  --name devops-demo-aks --addons monitoring \
  --workspace-resource-id "<LOG_ANALYTICS_WORKSPACE_RESOURCE_ID>"
```

```kql
// Query in Log Analytics — every Pod's stderr for node-auth-service,
// across every replica, past 1 hour (impossible with plain kubectl logs
// once there is more than one replica)
ContainerLogV2
| where PodNamespace == "devops-demo"
| where ContainerName == "node-auth-service"
| where LogSource == "stderr"
| where TimeGenerated > ago(1h)
| order by TimeGenerated desc
```

**Explain every important line:** `az aks enable-addons --addons monitoring` installs the Container Insights agent (an OMS/AMA DaemonSet) on every node — it tails every container's log stream cluster-wide, the same underlying data `kubectl logs` reads, but persisted and centrally queryable instead of ephemeral and per-Pod. The KQL query above answers "what did every replica of `node-auth-service` log in the last hour" in one query — the concrete problem statement this section opened with.

**Application Insights — request-level tracing:**

```bash
az monitor app-insights component create \
  --resource-group devops-demo-rg --app devops-demo-insights \
  --location eastus --workspace "<LOG_ANALYTICS_WORKSPACE_RESOURCE_ID>"
```

```js
// node-auth-service — minimal instrumentation (first lines of the entry file)
const appInsights = require("applicationinsights");
appInsights.setup("<INSTRUMENTATION_CONNECTION_STRING>").start();
```

**Explain every important line:** `applicationinsights.setup(...).start()` auto-instruments the Express app (or equivalent) — every incoming HTTP request, outgoing HTTP call (e.g., `node-auth-service` calling `node-user-service`), and unhandled exception is captured with timing, automatically, with no per-route code change. This is the mechanism that answers "which downstream service call made `node-order-service`'s `/checkout` endpoint slow" — a question `kubectl logs` alone cannot answer because it has no concept of a request crossing service boundaries.

**Real-world example:** Application Insights' **Application Map** feature auto-draws the live call graph between `react-portal` → `node-auth-service` → `node-user-service` → `node-order-service` purely from the traced requests — a real-time version of the architecture diagrams this guide has hand-drawn in ASCII throughout.

**Where it fits:** These three services sit alongside every stage from Section F onward, continuously, not at any single pipeline stage — they observe the running application, not the build/deploy process (CI/CD pipeline observability itself is covered separately in Part 28).

**Local-only vs production-ready:** Production-ready as shown. A cost-conscious production setup typically adds a **daily data cap** (`az monitor log-analytics workspace update --daily-quota-gb`) and a **retention policy** (default 30 days, extendable), neither of which matters for local Part 17–21 learning where logs were ephemeral by design.

---

## SECTION K — AZURE STORAGE

**What it is:** Azure Storage — specifically **Blob Storage** for this guide's purposes — is object storage for files, the cloud equivalent of a local filesystem directory used to hold build output or static assets.

**Why it exists / problem it solves:** Part 6's React build produces static files (`dist/`) served by an Nginx container. That pattern works, but for a high-traffic `react-portal`, serving static assets directly from Blob Storage + a CDN in front of it (not covered further here — out of scope) offloads that traffic from the application Pods entirely, and is also the standard place to persist CI build artifacts and database backups.

**How it works internally:**

```bash
az storage account create --resource-group devops-demo-rg \
  --name <UNIQUE_STORAGE_ACCOUNT_NAME> --sku Standard_LRS

az storage container create --account-name <UNIQUE_STORAGE_ACCOUNT_NAME> \
  --name react-portal-static

az storage blob upload-batch --account-name <UNIQUE_STORAGE_ACCOUNT_NAME> \
  --destination react-portal-static --source ./react-portal/dist
```

**Explain every important line:** `--sku Standard_LRS` (Locally Redundant Storage — 3 copies within one datacenter) is the cost-minimized redundancy tier; production static-asset hosting typically uses `Standard_GRS` or `Standard_ZRS` for cross-datacenter/cross-zone redundancy. `az storage blob upload-batch` uploads the exact `dist/` folder Part 6's multi-stage Dockerfile build stage already produces — this is an *alternative* to Part 6's approach of baking `dist/` into an Nginx container image, not a required change.

**Real-world example:** Azure Pipelines (Section C) build artifacts (test reports, coverage output, build logs) are commonly retained in a Storage container with a lifecycle policy auto-deleting anything older than 90 days — separate from, and in addition to, the Docker image itself which ACR (Section E) already retains.

**Where it fits:** Optional — this guide's primary path continues to serve React apps via the Nginx-container pattern from Part 6 inside AKS (Section F); Storage is documented here as the standard alternative/supplement a team scaling beyond this guide's demo traffic would reach for.

**Local-only vs production-ready:** Production-ready as shown; adding Azure CDN in front of the Storage container (not covered) is the further production step for global low-latency static asset delivery.

---

## SECTION L — AZURE NETWORKING (VNET, SUBNETS, NSGs)

**What it is:** Azure Virtual Network (VNet) is Azure's software-defined private network — the cloud equivalent of the Docker bridge network Kind's nodes ran on locally (Part 18 §2), and Network Security Groups (NSGs) are its firewall rule layer — the cloud equivalent of the `az vm open-port` rule from Section H.

**Why it exists / problem it solves:** Part 18 §2 explained Kind nodes communicate over one Docker bridge network with no access control between them — fine for a single-machine learning environment. AKS nodes (Section F), the VM (Section H), and Application Gateway (Section N) all need addresses on a *real, routable, access-controlled* network the moment more than one Azure resource must talk to another privately.

**How it works internally:**

```bash
az network vnet create --resource-group devops-demo-rg \
  --name devops-demo-vnet --address-prefix 10.0.0.0/16 \
  --subnet-name aks-subnet --subnet-prefix 10.0.1.0/24

az network vnet subnet create --resource-group devops-demo-rg \
  --vnet-name devops-demo-vnet --name appgw-subnet \
  --address-prefix 10.0.2.0/24

az network nsg create --resource-group devops-demo-rg --name devops-demo-nsg

az network nsg rule create --resource-group devops-demo-rg \
  --nsg-name devops-demo-nsg --name allow-https \
  --priority 100 --access Allow --protocol Tcp \
  --destination-port-ranges 443
```

**Explain every important line:** `--address-prefix 10.0.0.0/16` defines the private IP range for the whole environment; the two subnets (`aks-subnet` for Section F's cluster, `appgw-subnet` for Section N's Application Gateway) partition that range so each resource type gets an isolated slice — a security and routing best practice, not a hard technical requirement at this scale. The NSG `allow-https` rule with `priority 100` is an *allow-list* rule — NSGs deny all inbound traffic by default, so every port that must be reachable (443 here; 8080 in Section H) needs an explicit rule, the inverse default of Kind's fully-open bridge network.

**Real-world example:** Using `--network-plugin azure` when creating AKS (Section F) is *because of* this VNet integration — it is what lets NSG rules and Application Gateway (Section N) route directly to individual Pod IPs rather than only to node-level NodePorts.

**Where it fits:** Networking is foundational infrastructure underneath every other section in this part — Sections F, G, H, M, and N all attach to this VNet, the same way every local part implicitly relied on Docker's bridge network without a dedicated section discussing it until now.

**Local-only vs production-ready:** Production-ready as shown; a real production VNet additionally uses **Azure Firewall** or NSG **Application Security Groups** for finer-grained rules than shown here, out of this guide's scope.

---

## SECTION M — AZURE LOAD BALANCER

**What it is:** Azure Load Balancer is a Layer 4 (TCP/UDP) load balancer — the resource AKS automatically provisions whenever a Kubernetes `Service` of `type: LoadBalancer` (Part 17 §11) is created.

**Why it exists / problem it solves:** Part 17 §11 introduced `type: LoadBalancer` as "gets a real external IP in a real cloud" and explicitly deferred the explanation to this part. Locally, Kind (Part 18) cannot provision a real cloud load balancer, so Part 18 used `extraPortMappings` + ingress-nginx as a workaround instead. On AKS, that workaround is unnecessary — `type: LoadBalancer` works exactly as originally described.

**How it works internally:**

```yaml
# What ingress-nginx's own Helm install (Part 18 §8) creates automatically
# on AKS — no manual az command needed; shown here to make the mechanism explicit
apiVersion: v1
kind: Service
metadata:
  name: ingress-nginx-controller
  namespace: ingress-nginx
spec:
  type: LoadBalancer
  ports:
    - port: 80
      targetPort: 80
    - port: 443
      targetPort: 443
```

```text
kubectl get svc -n ingress-nginx ingress-nginx-controller
# EXTERNAL-IP column populates within ~1-2 minutes with a real, public,
# routable Azure IP — this is Azure Load Balancer, provisioned automatically
```

**Explain every important line:** The moment this `Service` (created automatically by the same `helm install ingress-nginx` command from Part 18 §8, run unchanged against the AKS cluster) is applied, AKS's cloud-controller-manager detects `type: LoadBalancer` and calls the Azure API to provision a real Azure Load Balancer, attaches it to `aks-subnet` (Section L), and assigns it a public IP — this is the exact mechanism Part 17 §11 promised and Part 18 §1 explained Kind could not provide.

**Real-world example:** This is why the local-vs-cloud Ingress setup requires *zero* YAML changes — Part 18's `Ingress` objects route to the ingress-nginx `Service`, and only *what backs that Service* (Kind's port-mapping workaround vs. a real Azure Load Balancer) differs between the two environments.

**Where it fits:** Azure Load Balancer sits directly in front of the ingress-nginx controller Pods (Part 18 §8), which in turn route to each app's own `ClusterIP` Service (Part 17 §9) based on the `Ingress` host/path rules — the same three-layer routing chain (external LB → Ingress controller → app Service) as Part 18, now with a real cloud LB as the outermost layer instead of Kind's port mapping.

**Local-only vs production-ready:** Production-ready — no local-only caveat applies here; this *is* the production mechanism Part 18's Kind setup was always approximating.

---

## SECTION N — AZURE APPLICATION GATEWAY

**What it is:** Azure Application Gateway is a Layer 7 (HTTP/HTTPS-aware) load balancer and reverse proxy with an optional built-in Web Application Firewall (WAF) — an Azure-native alternative to ingress-nginx (Part 18 §8) for the same Ingress-controller role, integrated into AKS via the **Application Gateway Ingress Controller (AGIC)** add-on.

**Why it exists / problem it solves:** Section M's Azure Load Balancer operates at Layer 4 — it does not read HTTP headers, paths, or hostnames, which is exactly why Part 18 §8 layered ingress-nginx (Layer 7) on top of it. Application Gateway replaces *that* Layer 7 layer with an Azure-managed one instead of self-run ingress-nginx Pods, additionally gaining WAF (OWASP Core Rule Set protection against SQL injection, XSS, etc. — directly relevant to Rule 27's security-implications requirement) as a managed feature.

**How it works internally:**

```bash
az network application-gateway create \
  --resource-group devops-demo-rg --name devops-demo-appgw \
  --sku WAF_v2 --capacity 2 \
  --vnet-name devops-demo-vnet --subnet appgw-subnet \
  --public-ip-address devops-demo-appgw-ip

az aks enable-addons --resource-group devops-demo-rg \
  --name devops-demo-aks --addons ingress-appgw \
  --appgw-id "<APPLICATION_GATEWAY_RESOURCE_ID>"
```

```yaml
# Ingress object — identical structure/fields to Part 18 §8's ingress-nginx
# Ingress, only ingressClassName differs
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: react-portal-ingress
  namespace: devops-demo
spec:
  ingressClassName: azure-application-gateway
  rules:
    - host: portal.devops-demo.example
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: react-portal
                port:
                  number: 80
```

**Explain every important line:** `--sku WAF_v2` (vs. plain `Standard_v2`) is what enables the Web Application Firewall — a real-world security decision, not a naming detail: `Standard_v2` is routing-only, `WAF_v2` additionally inspects and can block malicious request patterns before they ever reach `react-portal`'s Pods. `az aks enable-addons --addons ingress-appgw` installs AGIC, a controller Pod inside the cluster that watches `Ingress` objects (identically to how ingress-nginx's controller does) and configures the *external* Application Gateway resource to match — the only line that changed from Part 18's `Ingress` YAML is `ingressClassName: azure-application-gateway` instead of `nginx`.

**ingress-nginx vs Application Gateway — decision table:**

| | ingress-nginx (Part 18, still works on AKS) | Application Gateway + AGIC (this section) |
|---|---|---|
| Runs as | Pods inside the cluster | Managed Azure resource outside the cluster + a small in-cluster controller |
| WAF | Not built in (would need a separate tool) | Built in via `WAF_v2` SKU |
| Cost model | Free (just compute for the Pods, already counted in Section F node cost) | Separate hourly Application Gateway charge |
| Portability (e.g., moving off Azure later) | Fully portable — same YAML on any Kubernetes cluster | Azure-specific — `ingressClassName` and AGIC would need to change |
| This guide's recommendation | Good default — keeps parity with Part 18, portable | Choose when WAF/compliance is a hard requirement |

**Real-world example:** A team in a regulated industry (handling payment data via `node-order-service`, say) frequently mandates a WAF in front of any public endpoint — Application Gateway is the direct way to satisfy that requirement on AKS without adopting a third-party WAF product.

**Where it fits:** Same position in the routing chain as Section M/Part 18 §8 describe — external entry point → Ingress-controller layer → per-app `Service` → Pods; Application Gateway is a drop-in alternative to ingress-nginx at the "Ingress-controller layer," not an additional layer.

**Local-only vs production-ready:** Production-ready as shown; this section's decision table itself *is* the production guidance — both options are valid production choices, the decision hinges on the WAF/compliance requirement, not on maturity.

---

## SECTION O — COMPLETE AZURE ARCHITECTURE (THIS PART, ASSEMBLED)

```text
                              Developer
                                 │
                                 ▼
                          Azure Repos (Section B)
                        dev.azure.com/<org>/devops-demo
                                 │  git push → trigger
                                 ▼
                       Azure Pipelines (Section C / Part 23)
                    Microsoft-hosted agent (ubuntu-latest)
                                 │
                 ┌───────────────┼────────────────┐
                 ▼               ▼                ▼
              Build           Test            Azure Artifacts
        (npm ci, tsc,     (jest/mocha)         (Section D —
         next build)                          shared packages)
                 │               │
                 └───────┬───────┘
                         ▼
                  Docker Build (Section C stage)
                         │
                         ▼
          Azure Container Registry (Section E)
          <acr-name>.azurecr.io/react-portal:<sha>
                         │
                         ▼
          Azure Kubernetes Service (Section F)
          namespace: devops-demo
          Deployed via: helm upgrade --install (Part 21 chart, unchanged)
                         │
          ┌──────────────┼──────────────────────────┐
          ▼              ▼                           ▼
   react-portal    node-auth-service     node-user-service / -product- / -order-
   react-admin                                  (Service, ClusterIP — Part 17 §9)
   react-dashboard
          │
          ▼
  ingress-nginx (Part 18 §8, unchanged)  OR  Application Gateway + AGIC (Section N)
          │
          ▼
  Azure Load Balancer (Section M — auto-provisioned)
          │
          ▼
      Public IP → End user

  Cross-cutting, always-on:
  ├── Azure Key Vault (Section I) ── secrets, via Secrets Store CSI driver
  ├── Azure Monitor + Log Analytics + Application Insights (Section J)
  ├── Azure VNet + Subnets + NSGs (Section L) ── underlies F, H, N
  └── Azure VM (Section H) ── only if self-hosted agents or lifted Jenkins are used
```

**This is exactly the architecture the spec for this part requested** (`Developer → Azure Repos → Azure Pipelines → Build/Test → Docker Build → Azure Container Registry → AKS → Application`), expanded with the supporting services (Key Vault, Monitor, networking) every one of those boxes actually depends on to run in production.

---

## SECTION P — END-TO-END WALKTHROUGH: MIGRATING `react-portal` + `node-auth-service`

This section chains every command from Sections A–I into one ordered sequence, so the whole migration can be executed top-to-bottom for the two applications used as the running example throughout this guide.

```bash
# 1. Foundation (Section A.3, Section L)
az login
az account set --subscription "<SUBSCRIPTION_ID>"
az group create --name devops-demo-rg --location eastus
az network vnet create --resource-group devops-demo-rg --name devops-demo-vnet \
  --address-prefix 10.0.0.0/16 --subnet-name aks-subnet --subnet-prefix 10.0.1.0/24

# 2. Registry (Section E)
az acr create --resource-group devops-demo-rg --name <UNIQUE_ACR_NAME> --sku Standard

# 3. Cluster (Section F)
az aks create --resource-group devops-demo-rg --name devops-demo-aks \
  --node-count 2 --node-vm-size Standard_DS2_v2 --network-plugin azure \
  --generate-ssh-keys --enable-managed-identity
az aks update --resource-group devops-demo-rg --name devops-demo-aks --attach-acr <UNIQUE_ACR_NAME>
az aks get-credentials --resource-group devops-demo-rg --name devops-demo-aks
kubectl create namespace devops-demo

# 4. Secrets (Section I)
az keyvault create --resource-group devops-demo-rg --name devops-demo-kv --location eastus
az keyvault secret set --vault-name devops-demo-kv \
  --name node-auth-service-db-password --value "<PLACEHOLDER_VALUE>"
az aks enable-addons --resource-group devops-demo-rg --name devops-demo-aks \
  --addons azure-keyvault-secrets-provider
kubectl apply -f secretproviderclass.yaml -n devops-demo

# 5. Ingress (Section M — installs the Load Balancer automatically)
helm install ingress-nginx ingress-nginx/ingress-nginx -n ingress-nginx --create-namespace

# 6. Build and push both images (Section E — run once per app; Azure Pipelines,
#    Part 23, automates this on every push)
az acr login --name <UNIQUE_ACR_NAME>
docker build -t <UNIQUE_ACR_NAME>.azurecr.io/react-portal:$(git -C react-portal rev-parse --short HEAD) react-portal/
docker push <UNIQUE_ACR_NAME>.azurecr.io/react-portal:$(git -C react-portal rev-parse --short HEAD)
docker build -t <UNIQUE_ACR_NAME>.azurecr.io/node-auth-service:$(git -C node-auth-service rev-parse --short HEAD) node-auth-service/
docker push <UNIQUE_ACR_NAME>.azurecr.io/node-auth-service:$(git -C node-auth-service rev-parse --short HEAD)

# 7. Deploy both via Part 21's unchanged Helm chart (Section F)
helm upgrade --install react-portal ./charts/app -f charts/app/values-react-portal.yaml \
  --set image.repository=<UNIQUE_ACR_NAME>.azurecr.io/react-portal \
  --set image.tag=$(git -C react-portal rev-parse --short HEAD) \
  -n devops-demo --create-namespace --atomic --timeout 120s

helm upgrade --install node-auth-service ./charts/app -f charts/app/values-node-auth-service.yaml \
  --set image.repository=<UNIQUE_ACR_NAME>.azurecr.io/node-auth-service \
  --set image.tag=$(git -C node-auth-service rev-parse --short HEAD) \
  -n devops-demo --atomic --timeout 120s

# 8. Verify (same commands as every prior Kubernetes part)
kubectl get pods -n devops-demo
kubectl get ingress -n devops-demo
kubectl get svc -n ingress-nginx ingress-nginx-controller
```

**Expected output (step 8, abbreviated):**

```text
NAME                                READY   STATUS    RESTARTS
react-portal-7d8f9c6b5-x2z9k        1/1     Running   0
node-auth-service-6b7d4f8c9-p4m2q   1/1     Running   0

NAME                    EXTERNAL-IP     PORT(S)
ingress-nginx-controller  <public-ip>   80:xxxxx/TCP,443:xxxxx/TCP
```

**Troubleshooting this walkthrough specifically:** if step 8 shows `ImagePullBackOff`, re-check step 3's `--attach-acr` ran against the *same* ACR name used in step 6; if `EXTERNAL-IP` stays `<pending>` for more than ~5 minutes, check `az network public-ip list --resource-group devops-demo-rg` — Azure Load Balancer public IP allocation occasionally needs a subscription-level quota (same class of issue as Section F's node quota error).

---

## Local vs Production-Ready in This Part

| Piece | Local-learning specific | Production-ready as-is |
|---|---|---|
| Azure Repos + branch policies (Section B) | | ✅ |
| Microsoft-hosted Pipelines agents (Section C) | | ✅ for this guide's workload size |
| ACR Standard SKU (Section E) | | ✅ (Premium only needed for geo-replication, Part 26) |
| AKS with managed identity + ACR attach (Section F) | | ✅ — autoscaler/multi-zone are further hardening, Part 26 |
| App Service `B1` plan (Section G) | ✅ (demo-sized) | Upgrade to `P1v3`+ for real traffic |
| `az vm open-port 8080` exposing Jenkins directly (Section H) | ✅ — for local reachability testing only | Put behind Load Balancer/App Gateway instead |
| Key Vault + CSI driver (Section I) | | ✅ — this *is* the production fix for Part 18 §7's local-only `Secret` approach |
| Monitor/Log Analytics/App Insights (Section J) | | ✅ — add a daily quota + retention policy for cost control |
| Storage `Standard_LRS` (Section K) | ✅ (cost-minimized) | Use `GRS`/`ZRS` for real redundancy |
| VNet/NSG as shown (Section L) | | ✅ — Azure Firewall is further hardening, out of scope here |
| Load Balancer (Section M) | | ✅ — fully automatic, no local-only caveat |
| Application Gateway + WAF (Section N) | | ✅ — required specifically when compliance/WAF is mandated |

---

```text
COMPLETED:
Part 22 — Azure DevOps

NEXT:
Part 23 — Azure Pipelines
```

Say **CONTINUE** to generate Part 23.
