# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 12 — LOCAL CI/CD PIPELINE

Part 11 built **CI** (build, test, verify — stopping at "push a validated image to the registry"). This part extends it into real **CD**: setting up a local Docker Registry, then a complete pipeline that actually deploys `node-order-service` — pulling the freshly-pushed image and replacing the running container — matching Continuous Delivery/Deployment (Part 1, topics 7-8) for the first time in this documentation.

```text
GitHub
   ↓
Jenkins
   ↓
Build
   ↓
Test
   ↓
Docker Image
   ↓
Local Docker Registry
   ↓
Deployment
   ↓
Docker Container
```

---

## Setting Up a Local Docker Registry

**What it is (recap from Part 5, topic 10):** A registry server implementing the Docker Distribution API, hosted right here on `localhost:5000`, standing in for a real private registry (Azure Container Registry / Amazon ECR, covered in Parts 22-24) during local learning.

**Step 1 — Run the registry itself as a container:**
```bash
docker volume create registry-data

docker run -d \
  --name local-registry \
  --restart=always \
  -p 5000:5000 \
  -v registry-data:/var/lib/registry \
  registry:2
```
**Explanation:** `registry:2` is Docker's own official registry server image. `-v registry-data:/var/lib/registry` (Part 5, topic 16) ensures pushed images survive a registry container restart. `--restart=always` means the registry automatically comes back up after a host reboot or Docker daemon restart — important, since every later deployment stage depends on it being available.

**Step 2 — Allow Docker to treat it as "insecure" (local-only; a real registry uses proper TLS):**

Since `localhost:5000` serves plain HTTP (no TLS certificate), Docker's daemon refuses to push/pull from it by default. Configure an explicit exception:
```bash
sudo tee /etc/docker/daemon.json > /dev/null <<'EOF'
{
  "insecure-registries": ["localhost:5000"]
}
EOF

sudo systemctl restart docker
```
**⚠️ Production note (explicitly marked per documentation rule 29):** `insecure-registries` is **suitable only for local learning**. A real production registry (Parts 16, 22, 24) always uses TLS — never disable certificate verification for a registry reachable outside a fully trusted local machine.

**Step 3 — Verify it works:**
```bash
docker pull hello-world
docker tag hello-world localhost:5000/hello-world:test
docker push localhost:5000/hello-world:test
docker pull localhost:5000/hello-world:test    # confirm round-trip works

curl http://localhost:5000/v2/_catalog
# {"repositories":["hello-world"]}
```

**Step 4 — Give Jenkins the same daemon access it already has (from Part 10, step 19)** — no additional configuration is needed here, since Jenkins already shares the host's Docker daemon, which now trusts `localhost:5000`.

---

## Complete CI/CD `Jenkinsfile` for `node-order-service`

This extends the Part 11 pattern (applied there to `react-portal`) with real deployment stages for the backend service:

```groovy
pipeline {
    agent any

    environment {
        IMAGE_NAME     = 'node-order-service'
        REGISTRY       = 'localhost:5000'
        IMAGE_TAG      = "${env.GIT_COMMIT.take(7)}"
        FULL_IMAGE     = "${REGISTRY}/${IMAGE_NAME}:${IMAGE_TAG}"
        TEST_CONTAINER = "${IMAGE_NAME}-test"
        PROD_CONTAINER = "${IMAGE_NAME}"
        TEST_PORT      = '4099'
        PROD_PORT      = '4003'
    }

    options {
        timeout(time: 20, unit: 'MINUTES')
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }

    stages {

        stage('Checkout') {
            steps { checkout scm }
        }

        stage('Install Dependencies') {
            steps { sh 'npm ci' }
        }

        stage('Lint') {
            steps { sh 'npm run lint' }
        }

        stage('Test') {
            steps { sh 'npm test -- --ci --coverage' }
            post {
                always {
                    junit testResults: 'junit.xml', allowEmptyResults: true
                }
            }
        }

        stage('Build') {
            steps { sh 'npm run build' }
        }

        stage('Docker Build') {
            steps {
                sh "docker build -t ${FULL_IMAGE} ."
            }
        }

        stage('Tag') {
            steps {
                sh "docker tag ${FULL_IMAGE} ${REGISTRY}/${IMAGE_NAME}:latest"
            }
        }

        stage('Verify Image Before Push') {
            steps {
                sh """
                    docker rm -f ${TEST_CONTAINER} || true
                    docker run -d --name ${TEST_CONTAINER} -p ${TEST_PORT}:4003 \
                        -e DATABASE_URL=postgres://postgres:postgres@postgres-db:5432/orders_test \
                        --network backend-network \
                        ${FULL_IMAGE}
                """
                script {
                    def healthy = false
                    for (int i = 0; i < 10; i++) {
                        def status = sh(script: "curl -s -o /dev/null -w '%{http_code}' http://localhost:${TEST_PORT}/healthz || true", returnStdout: true).trim()
                        if (status == '200') { healthy = true; break }
                        sleep 2
                    }
                    if (!healthy) { error("Pre-push verification failed — image did not become healthy") }
                }
            }
            post {
                always {
                    sh "docker rm -f ${TEST_CONTAINER} || true"
                }
            }
        }

        stage('Push localhost:5000') {
            steps {
                sh "docker push ${FULL_IMAGE}"
                sh "docker push ${REGISTRY}/${IMAGE_NAME}:latest"
            }
        }

        stage('Pull Image') {
            steps {
                // Simulates a real deployment target pulling the image it was just told to run —
                // on a genuine remote server this would run over SSH instead of locally.
                sh "docker pull ${FULL_IMAGE}"
            }
        }

        stage('Stop Old Container') {
            steps {
                sh """
                    if docker ps -a --format '{{.Names}}' | grep -q "^${PROD_CONTAINER}\$"; then
                        echo "Stopping existing ${PROD_CONTAINER} container..."
                        docker stop ${PROD_CONTAINER}
                        docker rm ${PROD_CONTAINER}
                    else
                        echo "No existing ${PROD_CONTAINER} container found — first deployment."
                    fi
                """
            }
        }

        stage('Start New Container') {
            steps {
                sh """
                    docker run -d --name ${PROD_CONTAINER} \
                        -p ${PROD_PORT}:4003 \
                        --network backend-network \
                        --restart=unless-stopped \
                        -e NODE_ENV=production \
                        -e DATABASE_URL=postgres://postgres:postgres@postgres-db:5432/orders \
                        ${FULL_IMAGE}
                """
            }
        }

        stage('Health Check') {
            steps {
                script {
                    def healthy = false
                    for (int i = 0; i < 15; i++) {
                        def status = sh(script: "curl -s -o /dev/null -w '%{http_code}' http://localhost:${PROD_PORT}/healthz || true", returnStdout: true).trim()
                        if (status == '200') {
                            healthy = true
                            echo "Production container healthy after ${i + 1} attempt(s)"
                            break
                        }
                        sleep 2
                    }
                    if (!healthy) {
                        error("DEPLOYMENT FAILED: new container did not pass health check — see Rollback section")
                    }
                }
            }
        }
    }

    post {
        success {
            echo "DEPLOYED: ${FULL_IMAGE} is live on port ${PROD_PORT}"
        }
        failure {
            echo "Pipeline failed — production container was NOT updated if the failure occurred before 'Stop Old Container' completed."
        }
    }
}
```

---

## Explaining the New CD-Specific Stages

**`Verify Image Before Push`:** Notice this runs the image **before** it's pushed to the registry at all — a stricter, more production-realistic version of Part 11's pattern. It connects the throwaway test container to the real `backend-network` (Part 8) with a **separate test database** (`orders_test`), confirming the image works correctly in a network topology close to production, without risking the actual `orders` database or the currently-running production container. Only if this passes does the pipeline proceed to `Push localhost:5000`.

**`Pull Image`:** On this single-machine local setup, this step is somewhat symbolic (the image is already in the local Docker daemon's cache from the build step) — but it's included deliberately because it's the **literal step a real remote deployment target executes**: in Part 22-24's cloud deployments, this exact conceptual step becomes "the Kubernetes node/VM pulls the image from Azure Container Registry/ECR," and keeping it as an explicit stage here means the pipeline's *shape* doesn't change when moving to a real remote target — only the target's location does.

**`Stop Old Container`:** Checks whether a container with the production name already exists (handles the very first deployment gracefully, where no old container exists yet) before stopping and removing it — this is the **Recreate deployment strategy** (Part 1, topic 28) applied via plain Docker: brief downtime occurs between this stage and the next one starting successfully. (Parts 17-19 replace this with Kubernetes' zero-downtime Rolling strategy.)

**`Start New Container`:** `--restart=unless-stopped` ensures the container automatically restarts if it crashes or the host reboots — a genuine production-readiness setting, distinct from the throwaway `Verify Image Before Push` container, which has no restart policy at all since it's meant to be temporary.

**`Health Check` (post-deployment):** This is the **most critical stage in the entire pipeline** — it validates that the *actually deployed, currently-live* container is healthy, not merely that the image was good in isolation (already confirmed earlier). If this fails, the old container has *already been removed* — this is the exact scenario the Rollback discussion below addresses.

---

## Handling a Failed Deployment (Manual Rollback for This Local Setup)

Because this Jenkinsfile uses the simple Recreate strategy, a Health Check failure at the very end leaves no running container at all. Recovering manually:
```bash
# Find the last known-good image tag from Jenkins build history or the registry
curl http://localhost:5000/v2/node-order-service/tags/list

# Re-deploy the last known-good tag manually
docker run -d --name node-order-service \
    -p 4003:4003 --network backend-network --restart=unless-stopped \
    -e NODE_ENV=production \
    -e DATABASE_URL=postgres://postgres:postgres@postgres-db:5432/orders \
    localhost:5000/node-order-service:<last-good-sha>
```
**This manual step is exactly what Part 19's Kubernetes-based pipeline automates** via `kubectl rollout undo` — flagged here explicitly as a known limitation of this simple, local, plain-Docker CD approach, motivating the move to Kubernetes in later parts.

---

## Running the Full Local CI/CD Loop End-to-End

```bash
# 1. Make a change
git checkout -b fix/order-total-rounding
# ... edit src/services/pricing.ts ...
git add . && git commit -m "fix(order-service): round order totals to 2 decimal places"
git push origin fix/order-total-rounding

# 2. Open a PR, get it reviewed and merged to main (Part 2, Stages 4-5)

# 3. Merge triggers the Jenkins webhook automatically → the full pipeline above runs

# 4. Verify the live deployment
curl http://localhost:4003/healthz
curl http://localhost:4003/api/orders/1234
docker ps --filter "name=node-order-service"
# CONTAINER ID   IMAGE                                    STATUS
# 7f3a...        localhost:5000/node-order-service:a1b2c3d   Up 30 seconds (healthy)
```

At this point, `node-order-service` has gone from a Git commit to a live, running, health-checked production container **with zero manual deployment steps** — the complete local CI/CD loop this documentation has been building toward since Part 1.

---

```text
COMPLETED:
Part 12 — Local CI/CD Pipeline

NEXT:
Part 13 — Jenkins CI/CD for Multiple Applications
```

Say **CONTINUE** to generate Part 13.
