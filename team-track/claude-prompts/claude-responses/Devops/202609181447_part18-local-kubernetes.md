# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 18 — LOCAL KUBERNETES

Part 17 taught every Kubernetes concept in the abstract. This part builds a real, running local cluster on the same Ubuntu machine that already has Docker (Part 5/10) and a local registry at `localhost:5000` (Part 12), and deploys a real four-tier stack onto it: `react-portal` → Nginx (Ingress) → `node-order-service` → PostgreSQL. Every manifest here is the literal thing `kubectl apply` will accept — no placeholders except where a value is genuinely environment-specific (marked explicitly, per documentation rule 25).

---

### 1. Choosing a Local Kubernetes Tool

**What's being compared:** Four ways to run a real Kubernetes API server and control plane on a single local machine for development/learning.

| Tool | How it runs | Strengths | Weaknesses |
|---|---|---|---|
| **Minikube** | One (or more) VMs, or a Docker container, running a full single/multi-node cluster | Very mature, many built-in addons (dashboard, metrics-server, ingress) via `minikube addons enable` | Slower startup; VM driver adds another virtualization layer on top of Docker if not using its Docker driver |
| **Kind** ("Kubernetes IN Docker") | Every "node" (control plane and workers) is itself a Docker container | Fast startup (seconds), lightweight, runs directly on the Docker Engine already installed in Part 5/10, easy to script multi-node clusters in CI | Fewer built-in addons than Minikube; ingress/registry integration requires a few extra manual steps (Sections 6-7 below) |
| **Docker Desktop Kubernetes** | A single-node cluster bundled inside Docker Desktop | Zero extra install if already using Docker Desktop; toggled with one checkbox | Docker Desktop is a Mac/Windows product — not applicable to this documentation's Ubuntu/Linux baseline (Part 4) |
| **k3s** | A real, lightweight standalone Kubernetes distribution (not "Kubernetes-in-something") — installs directly onto the host as a systemd service | Genuinely production-capable (used on real edge/IoT/small servers, not just for learning); very low resource footprint | Installs *directly* onto the host OS as a system service rather than in an isolated container — less convenient to fully tear down and recreate for iterative learning than Kind |

**Decision for this documentation: Kind.** Ubuntu is the assumed OS throughout (Part 4), Docker is already installed (Part 5/10), and Kind's "nodes are containers" model reuses that existing Docker Engine directly with no additional virtualization layer and near-instant cluster creation/teardown — ideal for repeatedly recreating a learning cluster. Everything in this part is written for Kind specifically; the YAML manifests in Sections 10-15 are plain Kubernetes and would apply unchanged to Minikube, k3s, or any real cluster (including AKS/EKS in Parts 22/24).

---

### 2. Prerequisites

Confirm these are already true from earlier parts before continuing:

```bash
docker --version        # from Part 5/10 — Kind runs its "nodes" as Docker containers
docker ps                # confirms the Docker daemon is actually running
```

Expected output (versions will vary by when Part 5 was completed, but the commands must succeed, not error):

```text
Docker version 26.x.x, build xxxxxxx
CONTAINER ID   IMAGE   COMMAND   ...
```

If `docker ps` fails with `permission denied`, revisit Part 10's step of adding your user to the `docker` group (`sudo usermod -aG docker $USER`, then re-login).

---

### 3. Installing kubectl

**What it does:** Installs the Kubernetes CLI — the client every subsequent command in this part (and Part 19's CD pipeline) uses to talk to `kube-apiserver` (Part 17, Section 7).

```bash
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl
kubectl version --client
```

**Why it is required:** Nothing in this part or Part 19 works without `kubectl` — it is the tool that sends every `apply`, `get`, `rollout`, and `scale` request to the cluster.

**Expected output:**

```text
Client Version: v1.3x.x
Kustomize Version: v5.x.x
```

**What can go wrong / troubleshooting:** `curl` returning an empty file usually means a network/proxy issue reaching `dl.k8s.io` — verify with `curl -I https://dl.k8s.io` first. `kubectl: command not found` after install means `/usr/local/bin` isn't on `PATH` (Part 4) — check with `echo $PATH`.

---

### 4. Installing Kind

```bash
curl -Lo ./kind https://kind.sigs.k8s.io/dl/v0.23.0/kind-linux-amd64
chmod +x ./kind
sudo mv ./kind /usr/local/bin/kind
kind version
```

**What it does:** Installs the Kind binary, which knows how to turn a set of Docker containers into a working multi-node-looking Kubernetes cluster (each "node" is one container running the full Kubernetes control-plane/kubelet stack inside it).

**Expected output:**

```text
kind v0.23.0 go1.22.x linux/amd64
```

**What can go wrong:** A `permission denied` on `chmod`/`mv` means it wasn't run with `sudo` — Kind's binary needs to land in a root-owned, `PATH`-accessible directory just like `kubectl`.

---

### 5. Creating the Local Cluster

Rather than a bare `kind create cluster`, we use an explicit config file so the cluster is created with the extra port mappings the Ingress Controller (Section 7) needs, and named consistently for reuse across every future part.

`kind-config.yaml`:

```yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: devops-local
nodes:
  - role: control-plane
    kubeadmConfigPatches:
      - |
        kind: InitConfiguration
        nodeRegistration:
          kubeletExtraArgs:
            node-labels: "ingress-ready=true"
    extraPortMappings:
      - containerPort: 80
        hostPort: 80
        protocol: TCP
      - containerPort: 443
        hostPort: 443
        protocol: TCP
  - role: worker
  - role: worker
```

Line-by-line: `name: devops-local` is this cluster's name, referenced by every `kubectl` context from here on. `role: control-plane` / `role: worker` create 1 control-plane container + 2 worker containers — matching the 3-box architecture diagram from Part 17, Section 3, just running as containers instead of separate physical machines. `node-labels: ingress-ready=true` marks the control-plane node so the Ingress Controller's own manifest (Section 7) knows it's allowed to schedule there. `extraPortMappings` forwards the *host* machine's ports 80/443 into the control-plane container's ports 80/443 — this is what lets `curl http://localhost` on the Ubuntu host actually reach the Ingress Controller running inside the Kind-managed containers.

```bash
kind create cluster --config kind-config.yaml
kubectl cluster-info --context kind-devops-local
kubectl get nodes
```

**Expected output:**

```text
Creating cluster "devops-local" ...
 ✓ Ensuring node image (kindest/node:v1.3x.x) 🖼
 ✓ Preparing nodes 📦 📦 📦
 ✓ Writing configuration 📜
 ✓ Starting control-plane 🕹️
 ✓ Installing CNI 🔌
 ✓ Installing StorageClass 💾
 ✓ Joining worker nodes 🚜
Set kubectl context to "kind-devops-local"

NAME                          STATUS   ROLES           AGE   VERSION
devops-local-control-plane    Ready    control-plane   45s   v1.3x.x
devops-local-worker           Ready    <none>          30s   v1.3x.x
devops-local-worker2          Ready    <none>          30s   v1.3x.x
```

`kubectl get nodes` returning 3 `Ready` nodes is the direct, concrete proof of Part 17's architecture diagram — `kind create cluster` just stood up exactly that shape.

**What can go wrong / troubleshooting:** `ERROR: failed to create cluster: node(s) already exist for a cluster with the name "devops-local"` means a previous cluster with this name wasn't deleted — run `kind delete cluster --name devops-local` first. Ports `80`/`443` "already in use" means another local process (e.g., a system Nginx/Apache) is bound to them — stop that process or change the `hostPort` values.

---

### 6. Connecting Kind to the Local Docker Registry

**Why this is required:** Part 12's `localhost:5000` registry is reachable from the Ubuntu host, but Kind's nodes are themselves containers with their own network namespace — a plain `localhost:5000` reference *inside* a Kind node does not automatically resolve to the host's registry. This step wires the two together so `kubectl` manifests can reference `localhost:5000/node-order-service:<tag>` and have it actually resolve inside the cluster.

```bash
# 1. Create the registry container on the same Docker network Kind uses, if not already running from Part 12
docker run -d --restart=always -p 5000:5000 --name registry registry:2 || true
docker network connect kind registry 2>/dev/null || true

# 2. Tell every Kind node's containerd to treat "localhost:5000" as reachable at the registry container's name
for node in $(kind get nodes --name devops-local); do
  docker exec "$node" mkdir -p /etc/containerd/certs.d/localhost:5000
  cat <<EOF | docker exec -i "$node" tee /etc/containerd/certs.d/localhost:5000/hosts.toml
[host."http://registry:5000"]
EOF
done
```

**What it does:** `docker network connect kind registry` puts the existing `registry` container from Part 12 onto Kind's own Docker network (named `kind` by default), making it reachable by the hostname `registry` from any Kind node. The `hosts.toml` file, written into every node's containerd configuration, tells that node "whenever something asks for `localhost:5000/...`, actually fetch it from `http://registry:5000`" — resolving the mismatch between the tag name used in manifests (`localhost:5000/...`, matching Part 16's tagging convention exactly) and the real reachable address inside the cluster (`registry:5000`).

**Real-world note (rule 29 — local-only vs production-ready):** This registry-mirroring trick is a **local-learning-only workaround**. In Azure (Part 22) and AWS (Part 24), the cluster nodes authenticate directly against Azure Container Registry / Amazon ECR using IAM roles or service principals — there is no equivalent "network connect a container" step in a managed cloud cluster.

**Verifying it works:**

```bash
docker exec devops-local-control-plane crictl pull localhost:5000/node-order-service:a1b2c3d
```

A successful pull (no error) confirms the registry mirror is wired correctly before relying on it inside a Deployment.

---

### 7. Installing an Ingress Controller

Kind does not ship an Ingress Controller by default — an Ingress object (Part 17, Section 20) does nothing without one running. The `ingress-nginx` project publishes a deploy manifest specifically tuned for Kind (it targets the `ingress-ready=true` node label set in Section 5's config):

```bash
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/kind/deploy.yaml
kubectl wait --namespace ingress-nginx \
  --for=condition=ready pod \
  --selector=app.kubernetes.io/component=controller \
  --timeout=120s
```

**What it does:** Installs the actual NGINX Ingress Controller (a Deployment + Service + RBAC rules, all bundled in this one manifest) into a new `ingress-nginx` namespace, configured to bind to the host ports forwarded in Section 5's `extraPortMappings`.

**Expected output:**

```text
namespace/ingress-nginx created
...
pod/ingress-nginx-controller-xxxxxxx condition met
```

**What can go wrong:** If `kubectl wait` times out, run `kubectl get pods -n ingress-nginx` and `kubectl describe pod <pod-name> -n ingress-nginx` — the most common local cause is the pod stuck `Pending` because no node has the `ingress-ready=true` label (verify Section 5's `kind-config.yaml` was actually used to create the cluster, not a bare `kind create cluster`).

---

### 8. The Deployment Target Architecture

```text
                     Ubuntu host: http://localhost/  and  http://localhost/api
                                         │
                                         ↓
                          ┌───────────────────────────┐
                          │   Ingress (main-ingress)   │
                          │  ingress-nginx controller  │
                          └──────────────┬─────────────┘
                     path: /             │           path: /api
                          ↓              │              ↓
              ┌────────────────────┐     │    ┌───────────────────────────┐
              │ Service: react-    │     │    │ Service: node-order-      │
              │ portal (ClusterIP) │     │    │ service (ClusterIP)       │
              └──────────┬──────────┘    │    └─────────────┬─────────────┘
                         ↓                                    ↓
              ┌────────────────────┐               ┌───────────────────────────┐
              │ Deployment:        │               │ Deployment:               │
              │ react-portal       │               │ node-order-service       │
              │ (2 replicas)       │               │ (2 replicas)              │
              └────────────────────┘               └─────────────┬─────────────┘
                                                                   ↓
                                                    ┌───────────────────────────┐
                                                    │ Service: postgres          │
                                                    │ (ClusterIP, headless)      │
                                                    └─────────────┬─────────────┘
                                                                   ↓
                                                    ┌───────────────────────────┐
                                                    │ StatefulSet: postgres      │
                                                    │ + PersistentVolumeClaim    │
                                                    └───────────────────────────┘
```

All of this runs inside one Namespace, `devops-demo`, created next.

---

### 9. namespace.yaml

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: devops-demo
  labels:
    environment: local
```

**Explanation:** `kind: Namespace` creates the isolation boundary from Part 17, Section 19. Every other manifest in this part sets `metadata.namespace: devops-demo` (or is applied with `kubectl apply -n devops-demo`) so all six objects (Deployments, Services, ConfigMap, Secret, Ingress) are scoped together, separate from `ingress-nginx` (Section 7) and `kube-system`. The `environment: local` label is informational only here — Part 33 gives labels like this real operational meaning (e.g., driving resource quotas or network policy per environment).

```bash
kubectl apply -f k8s/namespace.yaml
```

---

### 10. configmap.yaml

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: node-order-service-config
  namespace: devops-demo
data:
  LOG_LEVEL: "info"
  PORT: "4000"
  DATABASE_HOST: "postgres"
  DATABASE_PORT: "5432"
  DATABASE_NAME: "orders_db"
```

**Explanation:** Non-sensitive runtime configuration for `node-order-service`, exactly as introduced in Part 17, Section 17. `DATABASE_HOST: "postgres"` works because of Kubernetes' internal DNS (Part 17, Section 16) — `postgres` resolves to the `postgres` Service defined in Section 13, regardless of which node or Pod IP the actual database Pod currently has. Nothing in this file is sensitive, which is exactly the line that separates it from the Secret in Section 11.

---

### 11. secret.yaml

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: node-order-service-secrets
  namespace: devops-demo
type: Opaque
data:
  DATABASE_USER: <base64-encoded-placeholder>
  DATABASE_PASSWORD: <base64-encoded-placeholder>
```

**Explanation:** Structurally identical to the ConfigMap, but for the two values that must never be committed to Git in real form (Part 15). Per documentation rule 26, both values above are explicit placeholders — in a real environment these are generated locally for learning with:

```bash
kubectl create secret generic node-order-service-secrets \
  --namespace=devops-demo \
  --from-literal=DATABASE_USER=orders_app \
  --from-literal=DATABASE_PASSWORD='<choose-your-own-local-password>' \
  --dry-run=client -o yaml > k8s/secret.yaml
```

This command base64-encodes the values automatically and writes real, working YAML — it is the recommended way to produce `secret.yaml` locally rather than hand-computing base64 strings. Note again (Part 17, Section 18): base64 is *encoding*, not encryption — this file must never be committed to a real Git repository even at this "local learning" stage; it exists here only to be applied directly with `kubectl apply -f`, not pushed anywhere.

---

### 12. deployment.yaml

One file, three workload objects (`react-portal`, `node-order-service`, and the `postgres` StatefulSet), separated by `---` — a standard way to keep a small, related set of manifests in one file.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: react-portal
  namespace: devops-demo
  labels:
    app: react-portal
spec:
  replicas: 2
  selector:
    matchLabels:
      app: react-portal
  template:
    metadata:
      labels:
        app: react-portal
    spec:
      containers:
        - name: react-portal
          image: localhost:5000/react-portal:a1b2c3d   # placeholder tag — set by CI/CD, Part 19
          ports:
            - containerPort: 80
          resources:
            requests:
              cpu: "100m"
              memory: "128Mi"
            limits:
              cpu: "250m"
              memory: "256Mi"
          readinessProbe:
            httpGet:
              path: /
              port: 80
            initialDelaySeconds: 5
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /
              port: 80
            initialDelaySeconds: 10
            periodSeconds: 10
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: node-order-service
  namespace: devops-demo
  labels:
    app: node-order-service
spec:
  replicas: 2
  selector:
    matchLabels:
      app: node-order-service
  template:
    metadata:
      labels:
        app: node-order-service
    spec:
      containers:
        - name: node-order-service
          image: localhost:5000/node-order-service:a1b2c3d   # placeholder tag — set by CI/CD, Part 19
          ports:
            - containerPort: 4000
          envFrom:
            - configMapRef:
                name: node-order-service-config
            - secretRef:
                name: node-order-service-secrets
          resources:
            requests:
              cpu: "250m"
              memory: "256Mi"
            limits:
              cpu: "500m"
              memory: "512Mi"
          readinessProbe:
            httpGet:
              path: /health
              port: 4000
            initialDelaySeconds: 5
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /health
              port: 4000
            initialDelaySeconds: 10
            periodSeconds: 10
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
  namespace: devops-demo
spec:
  serviceName: postgres
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
        - name: postgres
          image: postgres:16
          ports:
            - containerPort: 5432
          env:
            - name: POSTGRES_USER
              valueFrom:
                secretKeyRef:
                  name: node-order-service-secrets
                  key: DATABASE_USER
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: node-order-service-secrets
                  key: DATABASE_PASSWORD
            - name: POSTGRES_DB
              value: orders_db
          volumeMounts:
            - name: postgres-data
              mountPath: /var/lib/postgresql/data
              subPath: pgdata
  volumeClaimTemplates:
    - metadata:
        name: postgres-data
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 1Gi
```

**Explanation of the parts that differ from Part 17's generic examples:**

- `envFrom.configMapRef` / `secretRef` on `node-order-service` inject **every** key from both objects as environment variables in one line each, rather than listing each key individually — appropriate here since every key in both objects is meant to be consumed as an env var.
- `image: postgres:16` for the database Pod is the official upstream Postgres image, pulled directly from Docker Hub (Part 5) — not something this documentation builds; only the application images (`react-portal`, `node-order-service`) go through Part 16's registry.
- The Postgres container's `POSTGRES_USER`/`POSTGRES_PASSWORD` are read from the *same* Secret `node-order-service-config`/`secrets` that `node-order-service` uses, via `secretKeyRef` (one specific key, not the whole object) — guaranteeing the application and the database always agree on credentials without duplicating them.
- `volumeClaimTemplates` is what makes this a StatefulSet rather than a Deployment (Part 17, Section 23) — it causes a dedicated PersistentVolumeClaim named `postgres-data-postgres-0` to be created and permanently bound to Pod `postgres-0` specifically, so `subPath: pgdata` data survives Pod recreation.
- `subPath: pgdata` mounts a *subdirectory* of the volume rather than its root — a common Postgres-on-Kubernetes practice that avoids permission issues with certain volume types' top-level directories.

```bash
kubectl apply -f k8s/deployment.yaml
```

---

### 13. service.yaml

```yaml
apiVersion: v1
kind: Service
metadata:
  name: react-portal
  namespace: devops-demo
spec:
  selector:
    app: react-portal
  ports:
    - port: 80
      targetPort: 80
  type: ClusterIP
---
apiVersion: v1
kind: Service
metadata:
  name: node-order-service
  namespace: devops-demo
spec:
  selector:
    app: node-order-service
  ports:
    - port: 4000
      targetPort: 4000
  type: ClusterIP
---
apiVersion: v1
kind: Service
metadata:
  name: postgres
  namespace: devops-demo
spec:
  selector:
    app: postgres
  ports:
    - port: 5432
      targetPort: 5432
  clusterIP: None
```

**Explanation:** The first two are standard `ClusterIP` Services (Part 17, Section 16) — internal-only, load-balancing across each Deployment's 2 replicas. The `postgres` Service sets `clusterIP: None`, making it a **headless Service** — appropriate specifically because it fronts a StatefulSet: instead of one virtual IP load-balancing across replicas (which would be meaningless for a single-instance stateful Pod, and actively wrong for a multi-replica database cluster where clients need to reach a *specific* replica), a headless Service's DNS resolves directly to the individual Pod IP(s) behind it (`postgres-0.postgres.devops-demo.svc.cluster.local`). At `replicas: 1` this distinction is mostly about correctness/future-proofing — it becomes essential the moment `postgres` is ever scaled beyond one replica.

```bash
kubectl apply -f k8s/service.yaml
```

---

### 14. ingress.yaml

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: main-ingress
  namespace: devops-demo
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /$2
spec:
  ingressClassName: nginx
  rules:
    - http:
        paths:
          - path: /()(.*)
            pathType: ImplementationSpecific
            backend:
              service:
                name: react-portal
                port:
                  number: 80
          - path: /api(/|$)(.*)
            pathType: ImplementationSpecific
            backend:
              service:
                name: node-order-service
                port:
                  number: 4000
```

**Explanation:** `ingressClassName: nginx` explicitly tells this Ingress to be handled by the `ingress-nginx` controller installed in Section 7 (a cluster could have more than one Ingress Controller installed, so this is not implicit). The regex-based `path`/`rewrite-target` pair is an `ingress-nginx`-specific pattern: a request to `/api/orders` matches `/api(/|$)(.*)`, capturing `orders` as group 2, and `rewrite-target: /$2` rewrites the request to `/orders` before forwarding it to `node-order-service` — so the backend service never has to know about the `/api` prefix at all. No `host` field is set (unlike Part 17's generic example), which means this Ingress matches on path alone for any hostname — appropriate for local access via plain `http://localhost/`.

```bash
kubectl apply -f k8s/ingress.yaml
```

---

### 15. Applying Everything in Order

Kubernetes generally tolerates objects being applied out of order (a Deployment referencing a not-yet-created ConfigMap will simply fail to start its Pods until the ConfigMap appears, then recover on its own) — but applying in dependency order avoids that transient failure window entirely:

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/secret.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
kubectl apply -f k8s/ingress.yaml
```

Or, since every file already sets `metadata.namespace: devops-demo` explicitly, all six can be applied in one command against a directory:

```bash
kubectl apply -f k8s/
```

---

### 16. Verifying the Deployment

```bash
kubectl get all -n devops-demo
```

**Expected output (abridged):**

```text
NAME                                      READY   STATUS    RESTARTS   AGE
pod/react-portal-7d9f8c9b7b-abc12         1/1     Running   0          40s
pod/react-portal-7d9f8c9b7b-def34         1/1     Running   0          40s
pod/node-order-service-6b8f7d5c4d-ghi56   1/1     Running   0          40s
pod/node-order-service-6b8f7d5c4d-jkl78   1/1     Running   0          40s
pod/postgres-0                            1/1     Running   0          40s

NAME                         TYPE        CLUSTER-IP     PORT(S)
service/react-portal         ClusterIP   10.96.x.x      80/TCP
service/node-order-service   ClusterIP   10.96.x.x      4000/TCP
service/postgres              ClusterIP   None           5432/TCP

NAME                                 READY   UP-TO-DATE   AVAILABLE
deployment.apps/react-portal         2/2     2            2
deployment.apps/node-order-service   2/2     2            2

NAME                     READY   AGE
statefulset.apps/postgres   1/1   40s
```

Every Pod showing `1/1 Running` means its readiness probe (Part 17, Section 31) is passing — not merely that the container process started.

**Testing end-to-end through the Ingress:**

```bash
curl -i http://localhost/
curl -i http://localhost/api/health
```

Both should return HTTP `200`, having traveled the full path: host port 80 (Section 5's `extraPortMappings`) → `ingress-nginx` controller (Section 7) → the `main-ingress` rules (Section 14) → the `react-portal` or `node-order-service` Service (Section 13) → a healthy Pod (Section 12).

**What can go wrong / troubleshooting (previewing Part 28 in context):**

- `ImagePullBackOff` on `react-portal`/`node-order-service` pods — almost always means Section 6's registry-mirror setup wasn't completed, or the referenced tag was never actually pushed to `localhost:5000` in Part 12/16. Check with `kubectl describe pod <pod-name> -n devops-demo` and look at the `Events` section.
- `CrashLoopBackOff` on `postgres-0` — check `kubectl logs postgres-0 -n devops-demo`; the most common local cause is `POSTGRES_PASSWORD` being empty because the Secret wasn't created correctly (Section 11) before the StatefulSet was applied.
- `curl: (7) Failed to connect to localhost port 80` — confirms the Kind cluster's `extraPortMappings` (Section 5) either weren't in the config used at cluster-creation time, or the `ingress-nginx` controller Pod isn't `Running` yet (`kubectl get pods -n ingress-nginx`).

---

### 17. Loading Locally-Built Images Without a Registry (Alternative for Fast Iteration)

Section 6 wires up the full registry path, matching how images arrive in Part 19's real CI/CD pipeline. For quick manual iteration while writing application code, Kind also supports skipping the registry entirely:

```bash
docker build -t node-order-service:dev-local ./node-order-service
kind load docker-image node-order-service:dev-local --name devops-local
```

**What it does:** Copies an image directly from the host Docker daemon's image cache straight into every Kind node's containerd image store — no registry involved at all. A Deployment referencing `image: node-order-service:dev-local` with `imagePullPolicy: IfNotPresent` will then use this locally-loaded image without attempting any network pull.

**Where this fits (rule 29):** `kind load docker-image` is **local-learning/fast-iteration only** — it has no equivalent in a real CI/CD pipeline (Part 19) or in Azure/AWS (Parts 22/24), where images must always come from a real registry that every environment can independently authenticate against. Use Section 6's registry path for anything meant to resemble the real pipeline; use this section only for rapid manual testing of a Dockerfile change.

---

### 18. Tearing Down the Cluster

```bash
kind delete cluster --name devops-local
```

**What it does:** Removes every container Kind created for this cluster (control-plane + both workers) and their associated Docker networking — a clean, complete reset. Because Sections 9-14's manifests are plain files on disk, recreating the exact same environment is just Sections 5-16 run again in order — nothing about the *application* configuration was lost, only the cluster itself.

---

## Local vs Production-Ready — What Carries Forward

| This part's setup | Local-learning only | Carries to production unchanged |
|---|---|---|
| Kind cluster itself | ✅ (real clusters: AKS/EKS/on-prem) | |
| Section 6 registry network-connect trick | ✅ (real clusters use IAM/service-principal auth to ACR/ECR) | |
| `kind load docker-image` (Section 17) | ✅ | |
| `namespace.yaml`, `configmap.yaml`, `secret.yaml`, `deployment.yaml`, `service.yaml`, `ingress.yaml` | | ✅ — identical YAML works against any real cluster |
| Resource requests/limits, probes | | ✅ |

This distinction is the direct answer to documentation rule 29: everything in the right-hand column is exactly what Part 22 (Azure) and Part 24 (AWS) reuse without modification; everything in the left-hand column is Kind-specific plumbing that real managed clusters replace with their own mechanisms.

---

```text
COMPLETED:
Part 18 — Local Kubernetes

NEXT:
Part 19 — Kubernetes CI/CD
```

Say **CONTINUE** to generate Part 19.
