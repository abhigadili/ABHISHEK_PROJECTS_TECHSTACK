# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 19 — KUBERNETES CI/CD

Part 18 built a real local cluster and deployed `react-portal` and `node-order-service` onto it by hand, with `kubectl apply`. This part replaces "by hand" with a Jenkins pipeline that does the same deployment automatically, every time code is pushed — extending Part 12's local CI/CD pipeline (which stopped at `docker run`) one step further, to `kubectl`. The pipeline below builds on the react-portal Jenkinsfile from Part 11/12; the same stages apply unchanged to `node-order-service` (Part 13/14 already established that pattern via shared libraries).

```text
Git
 ↓
Jenkins
 ↓
Test
 ↓
Build
 ↓
Docker Image
 ↓
Container Registry
 ↓
kubectl
 ↓
Kubernetes Deployment
 ↓
Rolling Update
 ↓
Health Check
```

---

### 1. Prerequisites — Jenkins Must Be Able to Reach the Kind Cluster

Jenkins (Part 10) and the Kind cluster (Part 18) are both running on the same Ubuntu machine in this documentation's local setup, but Jenkins runs as its own OS user (`jenkins`) and does **not** automatically have access to the `kubectl` configuration your interactive shell user has.

**Step 1 — install `kubectl` where Jenkins can reach it** (already done in Part 18, Section 3, if Jenkins runs on the same host as your shell):

```bash
which kubectl   # confirm it's on a PATH Jenkins's shell steps will also see, e.g. /usr/local/bin/kubectl
```

**Step 2 — get the Kind cluster's kubeconfig as a standalone file** (Kind writes cluster access directly into `~/.kube/config` by default; Jenkins needs its own copy, not a dependency on your personal home directory):

```bash
kind get kubeconfig --name devops-local > /tmp/devops-local-kubeconfig.yaml
```

**Step 3 — store it as a Jenkins credential**, rather than a raw file path (this is the same "never commit secrets, use the credential store" principle from Part 15, applied to cluster access instead of registry/Git credentials):

1. Jenkins → **Manage Jenkins → Credentials → System → Global credentials → Add Credentials**
2. Kind: **Secret file**
3. Upload `/tmp/devops-local-kubeconfig.yaml`
4. ID: `kubeconfig-devops-local`

This requires the **Kubernetes CLI Plugin** installed (Jenkins → Manage Plugins), which provides the `withKubeConfig` pipeline step used in Section 3's Jenkinsfile.

**Verifying access before writing any pipeline code:**

```bash
sudo -u jenkins kubectl --kubeconfig=/tmp/devops-local-kubeconfig.yaml get nodes
```

**What can go wrong:** `error: You must be logged in to the server (Unauthorized)` almost always means the kubeconfig file is stale relative to a recreated cluster (Part 18, Section 18's `kind delete cluster` invalidates the old cluster's certificates) — regenerate it with Step 2 and re-upload the credential. `dial tcp 127.0.0.1:XXXXX: connect: connection refused` means the Kind cluster isn't currently running — check with `docker ps | grep devops-local`.

**Production note (rule 29):** This local setup works because Jenkins and the cluster share one machine. In a real environment (Part 22/24), Jenkins agents typically run *outside* the cluster and authenticate to a remote AKS/EKS API server using a cloud-specific service-account token or kubeconfig fetched at pipeline runtime (`az aks get-credentials`, `aws eks update-kubeconfig`) — the credential-store pattern here is identical; only how the kubeconfig is obtained differs.

---

### 2. The Complete Jenkinsfile

```groovy
pipeline {
    agent any

    environment {
        APP_NAME       = 'react-portal'
        REGISTRY       = 'localhost:5000'
        NAMESPACE      = 'devops-demo'
        IMAGE_TAG      = "${env.GIT_COMMIT[0..6]}"
        IMAGE          = "${REGISTRY}/${APP_NAME}:${IMAGE_TAG}"
        KUBECONFIG_CRED = 'kubeconfig-devops-local'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Lint') {
            steps {
                sh 'npm run lint'
            }
        }

        stage('Unit Tests') {
            steps {
                sh 'npm test -- --watch=false'
            }
        }

        stage('Build') {
            steps {
                sh 'npm run build'
            }
        }

        stage('Docker Build') {
            steps {
                sh "docker build -t ${IMAGE} ."
            }
        }

        stage('Push to Registry') {
            steps {
                sh "docker push ${IMAGE}"
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                withKubeConfig([credentialsId: "${KUBECONFIG_CRED}"]) {
                    sh """
                        kubectl set image deployment/${APP_NAME} \
                          ${APP_NAME}=${IMAGE} \
                          -n ${NAMESPACE} --record
                    """
                }
            }
        }

        stage('Wait for Rollout') {
            steps {
                withKubeConfig([credentialsId: "${KUBECONFIG_CRED}"]) {
                    sh """
                        kubectl rollout status deployment/${APP_NAME} \
                          -n ${NAMESPACE} --timeout=120s
                    """
                }
            }
        }

        stage('Post-Deploy Health Check') {
            steps {
                sh '''
                    sleep 5
                    curl -f -i http://localhost/ || (echo "Health check failed" && exit 1)
                '''
            }
        }
    }

    post {
        failure {
            withKubeConfig([credentialsId: "${KUBECONFIG_CRED}"]) {
                sh """
                    echo 'Pipeline failed — rolling back ${APP_NAME} in ${NAMESPACE}'
                    kubectl rollout undo deployment/${APP_NAME} -n ${NAMESPACE}
                    kubectl rollout status deployment/${APP_NAME} -n ${NAMESPACE} --timeout=120s
                """
            }
        }
        always {
            sh 'docker image prune -f'
        }
    }
}
```

---

### 3. Explaining Every Stage

**`environment` block:** `IMAGE_TAG = "${env.GIT_COMMIT[0..6]}"` takes the first 7 characters of the full Git commit SHA Jenkins automatically exposes as `GIT_COMMIT` — this is the same short-SHA tagging convention (`a1b2c3d`-style) used consistently since Part 16, ensuring `latest` is never the deploy target. `KUBECONFIG_CRED` names the credential created in Section 1 — referenced, never hardcoded as a file path, so the pipeline works unchanged if the credential's underlying file is later rotated.

**Checkout → Install Dependencies → Lint → Unit Tests → Build:** Unchanged from Part 11's original React CI pipeline — this part adds *deployment*, it does not change how the application is built or tested.

**Docker Build:** Identical to Part 12 — builds the image from the already-existing `Dockerfile` (Part 6), tagged with the short SHA.

**Push to Registry:** Identical to Part 12's push step — `docker push` to `localhost:5000`, the same registry Kind was bridged to in Part 18, Section 6. This is the exact hand-off point where the image becomes visible to the cluster.

**Deploy to Kubernetes:** `withKubeConfig` (from the Kubernetes CLI Plugin installed in Section 1) makes the credential's kubeconfig file available to every `sh` step inside its block, without ever printing its contents to the build log. `kubectl set image deployment/react-portal react-portal=${IMAGE} -n devops-demo --record` changes exactly one field — the container image — on the existing Deployment object from Part 18. This single command is what triggers everything described in Part 17, Section 15: the Deployment controller creates a new ReplicaSet with the updated image and begins the RollingUpdate. `--record` annotates the change with the command that caused it, visible later in `kubectl rollout history` (Section 5).

**Wait for Rollout:** `kubectl rollout status` (Section 4) blocks the pipeline until the rolling update actually finishes — this is what turns "the update was *requested*" into "the update is *confirmed complete*" before the pipeline calls itself successful.

**Post-Deploy Health Check:** An extra, pipeline-level confirmation on top of Kubernetes' own readiness probes (Part 17, Section 31; Part 18, Section 16) — checking the *externally reachable* Ingress URL, not just internal Pod health, closes the gap between "Kubernetes thinks the Pods are ready" and "a real user-facing request actually succeeds."

**`post.failure`:** If *any* stage above fails — including the health check — this block runs `kubectl rollout undo` (Section 6) automatically, then waits for that rollback itself to complete before the pipeline reports final failure. This is the direct implementation of documentation rule about failure handling: a failed deploy never leaves the cluster silently running a broken version.

**`post.always`:** `docker image prune -f` cleans up dangling local images left behind on the Jenkins agent by repeated `docker build` runs — housekeeping, not application logic.

---

### 4. `kubectl apply` vs `kubectl set image` — Which This Pipeline Uses, and Why

**What `kubectl apply -f deployment.yaml` does:** Reconciles the *entire* object in the file against the cluster — every field (replica count, resource limits, probes, labels, image) is compared and updated if it differs from what's currently applied. This is the right tool when the manifest itself changed (e.g., Part 20 raises a resource limit, or Part 21 changes a Helm value) — the source of truth is the file in Git.

**What `kubectl set image` does:** Changes *only* the container image field on an already-running Deployment, leaving every other field (replicas, probes, resources) exactly as it currently is in the cluster — the source of truth for "what image should be running" becomes the pipeline's own `IMAGE_TAG`, not a file that would otherwise need editing and committing on every single deploy.

**This pipeline's choice:** `kubectl set image` — because the *only* thing that changes on a normal deploy is the image tag, and requiring a Git commit that edits `deployment.yaml`'s `image:` field for every single deploy would defeat the purpose of short-SHA immutable tagging (Part 16). Section 5's Part 20/21 note: once Helm (Part 21) is introduced, image versioning moves to `helm upgrade --set image.tag=...` instead — conceptually the same idea (change only the version, not the whole manifest) implemented through a different mechanism.

---

### 5. `kubectl rollout status`

**What it does:** Blocks and streams progress until a Deployment's rolling update finishes — or until `--timeout` is reached, in which case it exits non-zero and the pipeline stage fails.

```bash
kubectl rollout status deployment/react-portal -n devops-demo --timeout=120s
```

**Expected output while a rollout is in progress:**

```text
Waiting for deployment "react-portal" rollout to finish: 1 out of 2 new replicas have been updated...
Waiting for deployment "react-portal" rollout to finish: 1 old replicas are pending termination...
deployment "react-portal" successfully rolled out
```

**Why the pipeline needs this and not just `kubectl set image` alone:** Without this step, the pipeline would report success the instant the *request* to update was accepted by `kube-apiserver` (Part 17, Section 7) — before Kubernetes has actually finished scheduling new Pods, waiting for their readiness probes, and terminating old ones. `rollout status` is what makes "Jenkins says deploy succeeded" actually mean "the new version is live and healthy."

---

### 6. `kubectl rollout history`

**What it does:** Lists every recorded revision of a Deployment — each one corresponding to a distinct Pod template change (most commonly, an image tag change from this exact pipeline).

```bash
kubectl rollout history deployment/react-portal -n devops-demo
```

**Expected output:**

```text
deployment.apps/react-portal
REVISION  CHANGE-CAUSE
1         kubectl set image deployment/react-portal react-portal=localhost:5000/react-portal:9f3a1c2 --namespace=devops-demo --record=true
2         kubectl set image deployment/react-portal react-portal=localhost:5000/react-portal:a1b2c3d --namespace=devops-demo --record=true
```

The `CHANGE-CAUSE` column is populated specifically *because* the pipeline's `kubectl set image` command included `--record` — omitting that flag would leave this column blank, making later rollback decisions ("which revision do I actually want to go back to?") much harder to make confidently.

```bash
kubectl rollout history deployment/react-portal -n devops-demo --revision=1
```

Shows the full Pod template (including the exact image tag) for one specific revision — useful for confirming precisely what a rollback will restore before running it.

---

### 7. `kubectl rollout undo`

**What it does:** Reverts a Deployment to a previous ReplicaSet — by default, the immediately prior revision — using the same RollingUpdate mechanism as a forward deploy, just in reverse.

```bash
kubectl rollout undo deployment/react-portal -n devops-demo
# or, to a specific, earlier revision than the immediately previous one:
kubectl rollout undo deployment/react-portal -n devops-demo --to-revision=1
```

**How it works internally:** This is the direct payoff of Part 17, Section 15's explanation that old ReplicaSets are scaled to 0, not deleted — `rollout undo` finds the target revision's still-existing ReplicaSet and reverses the scale-up/scale-down direction between it and the current one. This is why rollback is typically as fast as a forward deploy, with no rebuild and no re-push required.

**This pipeline's use of it (`post.failure`):** The rollback runs automatically only when a *later* stage fails — critically, this means a rollback is never triggered by, say, a lint failure (which happens before any image was ever deployed) — only by a failure in or after the "Deploy to Kubernetes" stage, where a broken version might already be receiving traffic.

---

### 8. Running the Pipeline End to End

With Section 1's credential configured and this Jenkinsfile committed to `react-portal`'s repository (webhook already wired from Part 11), a normal `git push` now runs the full chain automatically:

```text
Console Output (abridged)
[Pipeline] stage (Checkout)
[Pipeline] stage (Install Dependencies)  ... added 842 packages
[Pipeline] stage (Lint)                  ... 0 problems
[Pipeline] stage (Unit Tests)            ... Tests: 24 passed, 24 total
[Pipeline] stage (Build)                 ... dist/ written
[Pipeline] stage (Docker Build)          ... Successfully tagged localhost:5000/react-portal:a1b2c3d
[Pipeline] stage (Push to Registry)      ... a1b2c3d: digest: sha256:... pushed
[Pipeline] stage (Deploy to Kubernetes)  ... deployment.apps/react-portal image updated
[Pipeline] stage (Wait for Rollout)      ... deployment "react-portal" successfully rolled out
[Pipeline] stage (Post-Deploy Health Check) ... HTTP/1.1 200 OK
Finished: SUCCESS
```

---

### 9. Failure and Automatic Rollback — Walkthrough

To see the `post.failure` block actually trigger, deploy a deliberately broken image (e.g., one whose `/health` endpoint was changed to always fail, simulating a real bad deploy reaching this stage):

```text
[Pipeline] stage (Deploy to Kubernetes)     ... deployment.apps/react-portal image updated
[Pipeline] stage (Wait for Rollout)
Waiting for deployment "react-portal" rollout to finish: 1 out of 2 new replicas have been updated...
error: deployment "react-portal" exceeded its progress deadline
[Pipeline] // stage
[Pipeline] stage (Post-Deploy Health Check)  -- skipped, prior stage failed
[Pipeline] post { failure }
Pipeline failed — rolling back react-portal in devops-demo
deployment.apps/react-portal rolled back
deployment "react-portal" successfully rolled out
Finished: FAILURE
```

Two important details this demonstrates: (1) the rollout itself failed *inside Kubernetes* first — the new, broken Pods never passed their readiness probe (Part 17, Section 31), so they never received traffic and `kubectl rollout status` correctly timed out rather than hanging forever; (2) the pipeline still ends as `FAILURE` (correctly signaling to the team that this commit was bad) even though the *cluster* is left in a healthy, rolled-back state — a failed pipeline run and a healthy production system are not contradictory, and this pipeline is deliberately designed to guarantee the latter regardless of the former.

---

### 10. Local vs Production-Ready in This Part

| Piece | Local-learning specific | Production-ready as-is |
|---|---|---|
| Jenkins + cluster on one machine, kubeconfig copied via `kind get kubeconfig` | ✅ | |
| `kubectl set image` deploy mechanism | | ✅ (same command works against AKS/EKS) |
| `withKubeConfig` + Jenkins Secret file credential pattern | | ✅ (only the kubeconfig's *source* changes in Part 22/24) |
| `kubectl rollout status` / `history` / `undo` | | ✅ — identical on any real cluster |
| Single external health check via `curl http://localhost/` | ✅ (would target a real DNS name / load balancer in production) | |

---

```text
COMPLETED:
Part 19 — Kubernetes CI/CD

NEXT:
Part 20 — Kubernetes Production Concepts
```

Say **CONTINUE** to generate Part 20.
