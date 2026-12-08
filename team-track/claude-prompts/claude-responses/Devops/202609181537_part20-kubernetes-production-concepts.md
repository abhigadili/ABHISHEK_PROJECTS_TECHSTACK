# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 20 — KUBERNETES PRODUCTION CONCEPTS

Parts 17-19 got a real stack running and deploying automatically on a single-node-per-role local cluster. Everything in that setup assumed one trusted user, one namespace, no malicious neighbors, unlimited capacity, and no compliance requirement to encrypt traffic. None of that holds in production. This part covers the concepts that turn "a working cluster" into "a cluster safe to run other people's traffic on" — several of which extend concepts Part 17 already introduced (Namespaces, Ingress, Secrets, ConfigMaps, resource limits, HPA, persistent storage, StatefulSets get a production-angle deepening here, not a repeat), and several of which are entirely new (RBAC, Service Accounts, TLS, cluster autoscaling, Pod Disruption Budgets, affinity, taints/tolerations, network policies, Kustomize).

---

### 1. Namespaces in Production — Quotas, Not Just Isolation

Part 17, Section 19 covered Namespaces as a naming/RBAC boundary. In production, a namespace also becomes a **capacity** boundary via `ResourceQuota` and `LimitRange` — without these, one misbehaving team's namespace can still consume an entire cluster's CPU/memory even though it's "isolated" by name.

```yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: devops-demo-quota
  namespace: devops-demo
spec:
  hard:
    requests.cpu: "4"
    requests.memory: 4Gi
    limits.cpu: "8"
    limits.memory: 8Gi
    pods: "20"
---
apiVersion: v1
kind: LimitRange
metadata:
  name: devops-demo-limits
  namespace: devops-demo
spec:
  limits:
    - type: Container
      default:
        cpu: "500m"
        memory: 512Mi
      defaultRequest:
        cpu: "250m"
        memory: 256Mi
```

**What it does:** `ResourceQuota` caps the *sum* of requests/limits and object counts across the whole `devops-demo` namespace — a new Deployment that would push total requested CPU past `4` is rejected outright by `kube-apiserver` at `kubectl apply` time, not silently allowed and left to the scheduler to sort out. `LimitRange` supplies default `resources.requests`/`limits` for any container in the namespace that doesn't specify its own — closing the gap where a developer forgets Part 17 Section 28/29's fields entirely and an un-bounded container is scheduled by accident.

**Where it fits:** This is the namespace-level enforcement mechanism behind Part 33's multi-team/multi-environment namespace strategy — without quotas, "each team gets its own namespace" is organizational convention only, not an actual technical guarantee.

---

### 2. RBAC — Role-Based Access Control

**What it is:** The authorization system that decides which authenticated users, groups, or Service Accounts (Section 3) are allowed to perform which actions (`get`, `list`, `create`, `delete`, ...) on which resource types, in which namespaces.

**Why it exists / problem it solves:** `kube-apiserver` (Part 17, Section 7) authenticates *who you are* but says nothing about *what you're allowed to do* — without RBAC, anyone who can authenticate to the cluster at all could `kubectl delete` anything, anywhere, including production Secrets and Deployments outside their own team's namespace.

**How it works internally:** Four object types cooperate. A `Role` defines a set of permitted verbs on specific resource types, scoped to one namespace. A `RoleBinding` grants that Role to specific users/groups/ServiceAccounts, also scoped to that namespace. `ClusterRole`/`ClusterRoleBinding` are the cluster-scoped equivalents (needed for cluster-scoped resources like Nodes, or to grant the same permissions across every namespace at once). `kube-apiserver` checks every incoming request against all bindings that apply to the caller before doing anything else.

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: deployer
  namespace: devops-demo
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "patch", "update"]
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: jenkins-deployer-binding
  namespace: devops-demo
subjects:
  - kind: ServiceAccount
    name: jenkins-deployer
    namespace: devops-demo
roleRef:
  kind: Role
  name: deployer
  apiGroup: rbac.authorization.k8s.io
```

`rules` in the `Role` is a strict allow-list — no verb or resource not explicitly listed is permitted; there is no implicit access. This specific `Role` deliberately cannot delete Deployments, read Secrets, or touch any resource outside `devops-demo` — it grants exactly what Part 19's Jenkins pipeline needs (`kubectl set image`, `kubectl rollout status`) and nothing more.

**Real-world example:** A read-only "observability" team gets a `ClusterRole` with only `get`/`list``/watch` verbs across all namespaces (bound via `ClusterRoleBinding`) so dashboards work everywhere, while their `RoleBinding`-based deploy access is deliberately absent — they can see everything, change nothing.

**React/Node.js example:** Section 3's `jenkins-deployer` ServiceAccount, bound to the `deployer` Role above, is the production-correct replacement for Part 19's Jenkins pipeline using a broad, admin-level kubeconfig — the pipeline can still deploy `react-portal` and `node-order-service`, but a compromised Jenkins credential can no longer read Secrets or touch other namespaces.

**Where it fits:** RBAC is the direct, mandatory extension of Part 15's "least privilege" and "service accounts" principles into the Kubernetes API layer specifically.

---

### 3. Service Accounts

**What it is:** An identity that a *Pod* (or an external client acting on the cluster's behalf, like Jenkins) authenticates to `kube-apiserver` as — distinct from a human user identity.

**Why it exists / problem it solves:** Pods routinely need to call `kube-apiserver` themselves (a controller watching resources, a CI tool deploying) — Service Accounts give them a first-class, individually-revocable identity to do that with, rather than embedding a human's personal credentials into automation.

**How it works internally:** Every namespace has a `default` Service Account automatically; Pods that don't specify one use it. A Pod's assigned Service Account's token is automatically mounted into the Pod's filesystem (or, for external use like Jenkins, generated as a standalone kubeconfig-compatible token) and presented on every API call the Pod/client makes — `kube-apiserver` checks that token's identity against RBAC bindings (Section 2) exactly like any other subject.

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: jenkins-deployer
  namespace: devops-demo
```

**Real-world example:** A monitoring agent (Part 27) running as a DaemonSet uses its own Service Account, bound via `ClusterRoleBinding` to read-only permissions on Pod/Node metrics cluster-wide — a completely separate, narrowly-scoped identity from any human operator's.

**React/Node.js example:** Replacing Part 19's admin kubeconfig credential with a token for the `jenkins-deployer` Service Account above means Section 1's Jenkinsfile's `withKubeConfig` block uses a credential that can only ever do what the `deployer` Role allows — a direct, concrete security improvement over Part 19's initial (deliberately simplified, for learning) setup.

**Where it fits:** Service Accounts are the *subject* half of every RBAC binding that grants access to anything automated — Jenkins, monitoring agents, and (in Part 26) service-to-service authentication all use this mechanism.

---

### 4. Ingress + TLS

Part 17, Section 20 and Part 18, Section 14 built a working, HTTP-only Ingress. Production traffic must be encrypted — TLS termination is the production-required extension.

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
  tls:
    - hosts:
        - portal.example.com   # placeholder domain
      secretName: main-ingress-tls
  rules:
    - host: portal.example.com   # placeholder domain
      http:
        paths:
          - path: /()(.*)
            pathType: ImplementationSpecific
            backend:
              service:
                name: react-portal
                port:
                  number: 80
```

**What it does:** `tls.secretName` points at a Kubernetes Secret of type `kubernetes.io/tls` (containing a certificate and private key); the Ingress Controller (Part 18, Section 7) uses it to terminate HTTPS at the cluster edge, so traffic between the ingress-nginx Pod and the user's browser is encrypted, while traffic from ingress-nginx to `react-portal`'s Service stays plain HTTP internally (a normal, accepted pattern — the cluster network itself is the trust boundary).

**How the certificate is actually obtained in production, without inventing one here:** Manually creating and rotating TLS certificates does not scale — the standard tool is **cert-manager**, a cluster add-on that automatically requests and renews certificates from an ACME provider (most commonly Let's Encrypt) by watching for a `Certificate` object and populating the `secretName` Secret itself. This documentation does not fabricate a certificate or a real domain (rule 26/25) — `portal.example.com` above is an explicit placeholder for whatever real, owned domain a deployment actually uses, and cert-manager's own `Certificate`/`ClusterIssuer` objects are the recommended mechanism to populate `main-ingress-tls` for real.

**Where it fits:** TLS at the Ingress is the last piece connecting Part 15's "CI/CD Security" (secrets, never committing credentials) to actual encrypted user traffic — a Secret, exactly as taught in Part 17 Section 18, just holding a certificate/key pair instead of application credentials.

---

### 5. Secrets and ConfigMaps in Production

Part 17 Sections 17-18 covered the mechanics. Production adds two concerns plain in-cluster Secrets don't solve on their own:

**Secrets are only as safe as `etcd`'s own encryption.** As Part 17, Section 18 noted, Secret values are base64-*encoded*, not encrypted, unless the cluster's `etcd` is separately configured with encryption-at-rest. Confirming this is enabled is a cluster-operator responsibility, not something a Secret manifest itself can guarantee.

**Secrets committed to Git (even encoded) are still a leak.** The production pattern is to never let a real Secret's plaintext touch Git at all — either an **External Secrets Operator** (which syncs values live from Vault/Azure Key Vault/AWS Secrets Manager, all introduced in Part 15, directly into a Kubernetes Secret object, so the Secret's *source of truth* lives outside the cluster and outside Git entirely) or **Sealed Secrets** (which lets an *encrypted* version of a Secret be safely committed to Git, decryptable only by a controller running inside the target cluster). Either approach replaces this documentation's Part 18 pattern of applying a hand-created `secret.yaml` — appropriate for local learning, not for a real repository.

**Where it fits:** This directly extends Part 15's secret-management guidance into where the actual Kubernetes Secret object's *content* comes from in a real deployment, rather than a file sitting in a Git repo.

---

### 6. Resource Requests/Limits — Production Defaults

Part 17 Sections 28-29 explained the mechanics. In production, Section 1's `LimitRange` is what prevents the single most common real incident class in this area: a container with no request/limit set at all, either starving its neighbors of guaranteed capacity or growing unbounded until OOM-killed (Part 28 covers troubleshooting that failure directly). Setting accurate requests/limits is not a one-time task — production teams typically tune them from real observed usage (via the metrics pipeline in Part 27), not guessed values, and revisit them after major traffic or code changes.

---

### 7. Autoscaling — HPA Recap and Cluster Autoscaling

Part 17, Section 27 covered the Horizontal Pod Autoscaler — scaling *Pod replica count* within existing node capacity. Production clusters add a second, complementary layer: the **Cluster Autoscaler**, which scales the *number of worker nodes themselves*.

**Why both are needed together:** If the HPA decides `node-order-service` needs 10 replicas but the current nodes only have capacity for 6 (Part 17, Section 9's scheduler constraint), the remaining 4 Pods sit `Pending` forever unless something adds more nodes. The Cluster Autoscaler watches for exactly this — Pods that can't be scheduled due to insufficient node resources — and requests new nodes from the underlying cloud provider (an AKS node pool, an EKS managed node group) to fit them; it also removes underutilized nodes when Pods no longer need them, closing the loop the HPA's scale-down leaves open.

**Real-world example:** A Black Friday traffic spike triggers the HPA to request 10 replicas of a checkout service; the Cluster Autoscaler notices the resulting `Pending` Pods, adds 3 new worker nodes within a couple of minutes, and the scheduler then places the waiting Pods onto them — no human intervention across either layer.

**Local vs production (rule 29):** Kind (Part 18) has a fixed, manually-defined set of node containers and no cloud provider to request more nodes from — the Cluster Autoscaler is not meaningfully demonstrable locally; it is a cloud-managed-cluster concept covered concretely in Parts 22/24.

---

### 8. Pod Disruption Budgets (PDB)

**What it is:** A guardrail that limits how many of a workload's Pods can be *voluntarily* taken down at once — during node maintenance, cluster upgrades, or Cluster Autoscaler scale-down (Section 7) — regardless of how many the operation performing the disruption would otherwise remove.

**Why it exists / problem it solves:** Without one, a node drain (Part 4/28) or a scale-down event could legally remove *all* replicas of a service simultaneously if they happen to all sit on the node(s) being emptied — technically "the Deployment will just reschedule them," but with a real availability gap in between. A PDB makes the cluster refuse to let that happen.

```yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: node-order-service-pdb
  namespace: devops-demo
spec:
  minAvailable: 1
  selector:
    matchLabels:
      app: node-order-service
```

**How it works internally:** Any *voluntary* eviction (node drain, cluster-autoscaler scale-down) must ask the API server first; if performing it would drop the number of matching, available Pods below `minAvailable` (or above `maxUnavailable`, the alternative field), the eviction is rejected and the operation retries later or targets a different node instead. This has no effect on *involuntary* disruption — a node crashing outright is not something a PDB can prevent.

**React/Node.js example:** `node-order-service-pdb` guarantees at least 1 of its 2 replicas (Part 18's `deployment.yaml`) stays available during any planned node maintenance — the second replica can still be drained and rescheduled, just not both at once.

**Where it fits:** PDBs are what make Section 7's Cluster Autoscaler and routine node maintenance safe to run against a live production workload without a human manually checking replica placement first.

---

### 9. Affinity and Anti-Affinity

**What it is:** Rules that influence *which* node the scheduler (Part 17, Section 9) places a Pod on, based on labels on nodes (node affinity) or on other Pods already running (Pod affinity/anti-affinity) — beyond what plain resource-fit scheduling considers.

**Why it exists / problem it solves:** Plain resource-based scheduling doesn't know that "all 2 replicas of `node-order-service` landing on the same physical node" defeats the purpose of having 2 replicas at all (one node failure takes down both). Anti-affinity expresses that requirement explicitly.

```yaml
affinity:
  podAntiAffinity:
    preferredDuringSchedulingIgnoredDuringExecution:
      - weight: 100
        podAffinityTerm:
          labelSelector:
            matchLabels:
              app: node-order-service
          topologyKey: kubernetes.io/hostname
```

**How it works internally:** `preferredDuringSchedulingIgnoredDuringExecution` is a *soft* preference — the scheduler tries to spread matching Pods across different nodes (grouped by `topologyKey: kubernetes.io/hostname`, i.e., distinct physical/virtual nodes) but will still schedule a Pod even if it can't satisfy this, rather than leaving it permanently `Pending`. The `required...` variant (not shown) is a hard constraint that *would* leave the Pod `Pending` rather than violate it — appropriate only when you're certain enough capacity exists to satisfy it.

**Real-world example:** Combined with `topologyKey: topology.kubernetes.io/zone` instead of `hostname`, the same pattern spreads replicas across cloud availability zones, so a whole-zone outage doesn't take down every replica of a service at once.

**Where it fits:** This is the concrete mechanism that makes Section 8's PDB *effective* — a PDB guarantees "at least 1 stays up during planned disruption," but only anti-affinity prevents an *unplanned* single-node failure from taking down 2-out-of-2 replicas that were, by chance, co-located.

---

### 10. Taints and Tolerations

**What it is:** The inverse of affinity — a way for a *node* to repel Pods by default, only allowing Pods that explicitly "tolerate" that taint to be scheduled onto it.

**Why it exists / problem it solves:** Some nodes should only run specific workloads (GPU nodes reserved for ML jobs, nodes reserved for a particular team) — without taints, any Pod could land there and consume that reserved capacity for something else.

**How it works internally:** A taint is applied to a node (`kubectl taint nodes node1 dedicated=ml:NoSchedule`) and by default repels every Pod from scheduling there. A Pod adds a matching `toleration` in its spec to be allowed onto that node anyway — tolerating a taint does not *force* scheduling there (that's what affinity, Section 9, is for); it only removes the repulsion.

```yaml
tolerations:
  - key: "dedicated"
    operator: "Equal"
    value: "ml"
    effect: "NoSchedule"
```

**Real-world example:** Kind's own control-plane node (Part 18, Section 5) carries a built-in taint that repels ordinary application Pods by default — exactly why the cluster's worker nodes, not the control-plane node, run `react-portal`/`node-order-service` in practice, without this documentation ever needing to configure that taint manually.

**Where it fits:** Taints/tolerations and affinity/anti-affinity (Section 9) are frequently combined: a taint *reserves* a node for a category of workload; affinity then *prefers* that category's Pods actually land there.

---

### 11. Network Policies

**What it is:** Firewall rules for Pod-to-Pod traffic *inside* the cluster — by default, every Pod can reach every other Pod across the entire cluster regardless of namespace, and a NetworkPolicy is what restricts that.

**Why it exists / problem it solves:** Namespace isolation (Section 1) governs *API access* (who can `kubectl` what) but says nothing about *network* access — without a NetworkPolicy, a compromised Pod in one namespace can still make a direct network connection to any Pod anywhere else in the cluster, including databases in unrelated namespaces.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: postgres-allow-node-order-service-only
  namespace: devops-demo
spec:
  podSelector:
    matchLabels:
      app: postgres
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: node-order-service
      ports:
        - protocol: TCP
          port: 5432
```

**How it works internally:** Once *any* NetworkPolicy selects a Pod for a given direction (`Ingress`/`Egress`), that Pod's traffic in that direction becomes **default-deny** except for what's explicitly allowed — this policy means only Pods labeled `app: node-order-service` can reach `postgres` on port 5432; `react-portal`, despite being in the same namespace, cannot. Enforcement requires the cluster's CNI (container networking plugin) to actually support NetworkPolicy — not every CNI does; Kind's default CNI has limited support, which is why this is frequently demonstrated on a real cluster (Part 22/24) rather than locally.

**Real-world example:** A compromised, internet-facing `react-portal` Pod that has no legitimate reason to ever talk to `postgres` directly is blocked from doing so at the network layer, even if the application code were somehow tricked into trying — a real defense-in-depth layer, not just a code-review concern.

**Where it fits:** NetworkPolicies are the network-layer equivalent of RBAC's API-layer access control (Section 2) — together they answer both "who can change what" and "what can talk to what."

---

### 12. Persistent Storage and Stateful Applications — Production Considerations

Part 17 Sections 21-23 covered PersistentVolumes, PersistentVolumeClaims, and StatefulSets mechanically; Part 18 Section 12 deployed a real one (`postgres`). Production adds: **StorageClass selection** (cloud disks vary in performance/cost tier — e.g., Azure's Premium SSD vs Standard HDD tiers, AWS's `gp3` vs `io2` EBS volume types — chosen via a PVC's `storageClassName` field, not left to whatever the cluster's default happens to be); **backup**, which a PersistentVolume alone does not provide (Part 34's CronJob-based backup pattern, or a cloud-native volume-snapshot mechanism, is required in addition); and **StatefulSet replica count**, where a real production database is rarely `replicas: 1` as in Part 18's learning setup — a genuinely available Postgres deployment uses either a multi-replica StatefulSet with application-level replication (e.g., via a Postgres operator) or, more commonly in practice, a managed cloud database service (Azure Database for PostgreSQL, Amazon RDS) instead of self-hosting it in Kubernetes at all.

---

### 13. Helm and Kustomize — Preview

Both tools solve the same underlying production problem this part has been building toward: the same YAML shape (Deployment, Service, Ingress) needs slightly different values per environment (Part 33) — different replica counts, different image tags, different resource limits for `dev` vs `staging` vs `production` — without maintaining entirely separate, drifting copies of every manifest.

**Helm** templates manifests with a values file (`values.yaml`) supplying the environment-specific numbers — Part 21 covers it in full depth, including converting this exact `react-portal`/`node-auth-service`/`node-user-service` stack into a chart.

**Kustomize** takes the opposite approach: it starts from one real, complete "base" set of plain YAML manifests (exactly the files Part 18 already wrote) and layers small, explicit "overlay" patches per environment on top — no templating language at all, just structural patches (`kubectl apply -k` runs it built directly into `kubectl`, no separate tool install required). A minimal example, patching only the replica count for a `staging` overlay on top of Part 18's `deployment.yaml`:

```yaml
# k8s/base/kustomization.yaml
resources:
  - deployment.yaml
  - service.yaml
  - ingress.yaml
---
# k8s/overlays/staging/kustomization.yaml
resources:
  - ../../base
patches:
  - target:
      kind: Deployment
      name: node-order-service
    patch: |-
      - op: replace
        path: /spec/replicas
        value: 1
```

**This documentation's direction:** Part 21 goes deep on Helm specifically (matching the original spec's explicit chart-creation requirement); Kustomize is introduced here as the credible, template-free alternative worth knowing exists — Part 33 revisits the choice between them when formalizing multi-environment promotion.

---

```text
COMPLETED:
Part 20 — Kubernetes Production Concepts

NEXT:
Part 21 — Helm
```

Say **CONTINUE** to generate Part 21.
