# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 11 — FIRST LOCAL CI PIPELINE FOR REACT

This part builds a complete, real Jenkins CI pipeline for **`react-portal`** (the Vite + TypeScript app from Part 6), covering the full flow:

```text
Git Push
   ↓
Jenkins Webhook
   ↓
Checkout
   ↓
npm ci
   ↓
Lint
   ↓
Unit Tests
   ↓
npm run build
   ↓
Docker Build
   ↓
Docker Image
   ↓
Run Container
   ↓
Health Check
   ↓
Success
```

---

## Complete `Jenkinsfile` (placed at the root of `react-portal`)

```groovy
pipeline {
    agent any

    environment {
        IMAGE_NAME    = 'react-portal'
        REGISTRY      = 'localhost:5000'
        IMAGE_TAG     = "${env.GIT_COMMIT.take(7)}"
        FULL_IMAGE    = "${REGISTRY}/${IMAGE_NAME}:${IMAGE_TAG}"
        CONTAINER_NAME = "${IMAGE_NAME}-test"
        TEST_PORT     = '8099'
    }

    options {
        timeout(time: 20, unit: 'MINUTES')
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
                sh 'git rev-parse HEAD'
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
                sh 'npm run test -- --coverage'
            }
            post {
                always {
                    junit testResults: 'coverage/junit.xml', allowEmptyResults: true
                    archiveArtifacts artifacts: 'coverage/**', allowEmptyArchive: true
                }
            }
        }

        stage('Build') {
            steps {
                sh 'npm run build'
            }
        }

        stage('Docker Build') {
            steps {
                sh "docker build -t ${FULL_IMAGE} --build-arg VITE_APP_VERSION=${IMAGE_TAG} ."
            }
        }

        stage('Docker Image Tagging') {
            steps {
                sh "docker tag ${FULL_IMAGE} ${REGISTRY}/${IMAGE_NAME}:latest"
            }
        }

        stage('Run Container') {
            steps {
                sh """
                    docker rm -f ${CONTAINER_NAME} || true
                    docker run -d --name ${CONTAINER_NAME} -p ${TEST_PORT}:80 ${FULL_IMAGE}
                """
            }
        }

        stage('Health Check') {
            steps {
                script {
                    def healthy = false
                    for (int i = 0; i < 10; i++) {
                        def status = sh(script: "curl -s -o /dev/null -w '%{http_code}' http://localhost:${TEST_PORT}/healthz || true", returnStdout: true).trim()
                        if (status == '200') {
                            healthy = true
                            echo "Health check passed on attempt ${i + 1}"
                            break
                        }
                        echo "Health check attempt ${i + 1} failed (status: ${status}), retrying in 2s..."
                        sleep 2
                    }
                    if (!healthy) {
                        error("Health check failed after 10 attempts — container did not become healthy")
                    }
                }
            }
        }

        stage('Push to Registry') {
            steps {
                sh "docker push ${FULL_IMAGE}"
                sh "docker push ${REGISTRY}/${IMAGE_NAME}:latest"
            }
        }
    }

    post {
        always {
            echo 'Cleaning up test container...'
            sh "docker rm -f ${CONTAINER_NAME} || true"
        }
        success {
            echo "SUCCESS: ${FULL_IMAGE} built, tested, and pushed."
        }
        failure {
            echo "FAILURE: pipeline failed at stage — see console output above for details."
        }
    }
}
```

---

## Line-by-Line Explanation

### Pipeline Header

```groovy
pipeline {
    agent any
```
**`pipeline { }`** declares this as a Declarative Pipeline (Part 9, topic 10). **`agent any`** tells Jenkins to run this pipeline on any available executor — appropriate for this documentation's single-Controller-as-agent local setup (Part 9, topic 5); a real multi-agent setup would use `agent { label 'docker' }` instead (Part 9, topic 24) to guarantee Docker availability.

### Environment Block

```groovy
environment {
    IMAGE_NAME    = 'react-portal'
    REGISTRY      = 'localhost:5000'
    IMAGE_TAG     = "${env.GIT_COMMIT.take(7)}"
    FULL_IMAGE    = "${REGISTRY}/${IMAGE_NAME}:${IMAGE_TAG}"
    CONTAINER_NAME = "${IMAGE_NAME}-test"
    TEST_PORT     = '8099'
}
```
- `IMAGE_NAME`/`REGISTRY` are fixed constants matching this documentation's naming (Part 2, Stage 13-14) and the local registry set up in Part 12.
- `IMAGE_TAG = "${env.GIT_COMMIT.take(7)}"` uses Jenkins' **built-in** `GIT_COMMIT` variable (automatically populated by the `checkout scm` step, Part 9, topic 14), shortened to the conventional 7-character short SHA — this is the exact commit-SHA tagging strategy established in Part 2, Stage 13.
- `FULL_IMAGE` composes the complete, unambiguous image reference used in every later stage — defining it once here avoids repeating string concatenation logic throughout the pipeline.
- `TEST_PORT = '8099'` — a dedicated, unlikely-to-collide port used only for this pipeline's own internal health check (distinct from the port `react-portal` might use in `docker-compose.yml`), so multiple concurrent Jenkins builds (or a developer's own local Compose stack) don't fight over the same host port.

### Options Block

```groovy
options {
    timeout(time: 20, unit: 'MINUTES')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '20'))
}
```
- `timeout`: kills the entire pipeline if it runs longer than 20 minutes — protects against a hung step (e.g., an `npm ci` that never returns due to a network issue) blocking the executor indefinitely.
- `disableConcurrentBuilds()`: prevents two builds of `react-portal` from running simultaneously — important because both would try to bind the same `TEST_PORT` and use the same `CONTAINER_NAME`, causing a collision.
- `buildDiscarder`: keeps only the last 20 builds' history/artifacts, preventing `$JENKINS_HOME` from growing unbounded over time (Part 9, topic 23).

### Stage: Checkout

```groovy
stage('Checkout') {
    steps {
        checkout scm
        sh 'git rev-parse HEAD'
    }
}
```
`checkout scm` performs the actual Git clone/fetch of the exact commit that triggered this build, using the SCM configuration set on the job itself (Part 10, step 16) — this single step is what populates `env.GIT_COMMIT` used above. The `git rev-parse HEAD` line is purely for visible confirmation in the console log of exactly which commit is being built (useful when debugging "which code is actually in this build" later).

### Stage: Install Dependencies

```groovy
stage('Install Dependencies') {
    steps {
        sh 'npm ci'
    }
}
```
Runs `npm ci` (never `npm install`, per Part 7, topic 11) directly in the Jenkins workspace — installs the exact locked dependency versions from `package-lock.json`, matching Part 2, Stage 7 precisely.

### Stage: Lint

```groovy
stage('Lint') {
    steps {
        sh 'npm run lint'
    }
}
```
Runs ESLint (Part 6's `package.json` `lint` script) — a non-zero exit code here fails the stage and the entire pipeline immediately, exactly matching Part 2, Stage 8's failure behavior.

### Stage: Unit Tests

```groovy
stage('Unit Tests') {
    steps {
        sh 'npm run test -- --coverage'
    }
    post {
        always {
            junit testResults: 'coverage/junit.xml', allowEmptyResults: true
            archiveArtifacts artifacts: 'coverage/**', allowEmptyArchive: true
        }
    }
}
```
Runs Vitest with coverage (Part 6's `test` script). The stage-local `post { always { } }` block runs **regardless of whether the tests passed or failed** — `junit` publishes the test results into Jenkins' built-in test-trend UI (Part 9, topic 21's "Artifacts" concept applied specifically to test reports), and `archiveArtifacts` preserves the full HTML coverage report for later inspection even on a failed build — critical for debugging exactly which test failed without needing to re-run the pipeline.

### Stage: Build

```groovy
stage('Build') {
    steps {
        sh 'npm run build'
    }
}
```
Runs `tsc -b && vite build` (Part 6's `build` script), producing the static `dist/` output that the next stage's `docker build` will package — directly implementing Part 2, Stage 10.

### Stage: Docker Build

```groovy
stage('Docker Build') {
    steps {
        sh "docker build -t ${FULL_IMAGE} --build-arg VITE_APP_VERSION=${IMAGE_TAG} ."
    }
}
```
Builds the multi-stage Dockerfile from Part 6, tagging it directly with the full, commit-SHA-based image reference — no separate untagged intermediate step. `--build-arg VITE_APP_VERSION=${IMAGE_TAG}` passes the commit SHA into the image build itself (Part 6, topic 6 — Build-Time Variables), letting the running app display its exact deployed version if desired.

### Stage: Docker Image Tagging

```groovy
stage('Docker Image Tagging') {
    steps {
        sh "docker tag ${FULL_IMAGE} ${REGISTRY}/${IMAGE_NAME}:latest"
    }
}
```
Adds a second tag, `latest`, pointing at the exact same image — per Part 5, topic 26/Part 16, `latest` is **never** used for actual deployment decisions in this documentation; it exists purely as a human convenience for `docker pull react-portal:latest` during manual local inspection.

### Stage: Run Container

```groovy
stage('Run Container') {
    steps {
        sh """
            docker rm -f ${CONTAINER_NAME} || true
            docker run -d --name ${CONTAINER_NAME} -p ${TEST_PORT}:80 ${FULL_IMAGE}
        """
    }
}
```
`docker rm -f ${CONTAINER_NAME} || true` removes any leftover container from a previous (possibly failed/interrupted) build **before** starting a new one — the `|| true` ensures this doesn't fail the build if no such container currently exists (an empty removal target is not an error condition worth stopping the pipeline for). `docker run -d` then starts a fresh container from the just-built image, mapped to the dedicated `TEST_PORT` — this is a **temporary, CI-internal** container used purely to verify the image works correctly before it's trusted enough to push (next stage) — distinct from any real deployment.

### Stage: Health Check

```groovy
stage('Health Check') {
    steps {
        script {
            def healthy = false
            for (int i = 0; i < 10; i++) {
                def status = sh(script: "curl -s -o /dev/null -w '%{http_code}' http://localhost:${TEST_PORT}/healthz || true", returnStdout: true).trim()
                if (status == '200') {
                    healthy = true
                    echo "Health check passed on attempt ${i + 1}"
                    break
                }
                echo "Health check attempt ${i + 1} failed (status: ${status}), retrying in 2s..."
                sleep 2
            }
            if (!healthy) {
                error("Health check failed after 10 attempts — container did not become healthy")
            }
        }
    }
}
```
This uses a `script { }` block (Part 9, topic 11 — dropping into Scripted Groovy for logic Declarative's structured blocks can't express: a retry loop with early exit) to poll the container's `/healthz` endpoint (built in Part 6) up to 10 times, 2 seconds apart, allowing time for Nginx to fully start inside the container. `curl -s -o /dev/null -w '%{http_code}'` requests the endpoint silently and prints only the numeric HTTP status code, checked against `'200'`. If it never becomes healthy, `error(...)` explicitly fails the pipeline with a clear message — directly implementing Part 2, Stage 18's "Health Checks" gate before anything is trusted for the next stage.

### Stage: Push to Registry

```groovy
stage('Push to Registry') {
    steps {
        sh "docker push ${FULL_IMAGE}"
        sh "docker push ${REGISTRY}/${IMAGE_NAME}:latest"
    }
}
```
Only reached if every prior stage — including the health check — succeeded. Pushes both tags to the local registry (Part 12 sets this registry up) — this ordering (build → run → health-check → *then* push) guarantees a broken image is never made available for deployment, a meaningfully stronger guarantee than pushing immediately after `docker build`.

### Post Block — Cleanup and Failure Handling

```groovy
post {
    always {
        echo 'Cleaning up test container...'
        sh "docker rm -f ${CONTAINER_NAME} || true"
    }
    success {
        echo "SUCCESS: ${FULL_IMAGE} built, tested, and pushed."
    }
    failure {
        echo "FAILURE: pipeline failed at stage — see console output above for details."
    }
}
```
- `post { always { } }` runs unconditionally, whether the pipeline passed or failed at any stage — critical here because the temporary test container (from "Run Container") must **always** be removed, even if the Health Check stage failed and threw an `error()` partway through, otherwise every failed build would leak a container and eventually exhaust the local Docker registry's host port/container-name namespace.
- `post { success { } }` and `post { failure { } }` run exclusively based on final pipeline outcome — in a more advanced setup (Part 15), the `failure` block would also invoke a Slack notification step here, directly implementing Part 2, Stage 6's "How developers are notified."

---

## Running It End-to-End

```bash
git add Jenkinsfile
git commit -m "ci: add complete CI pipeline for react-portal"
git push origin main
```
With the webhook configured (Part 10, step 16), this push triggers the pipeline automatically within seconds. Watching it live:
```bash
# Or via the Jenkins UI's "Console Output" for the new build
curl http://localhost:8080/job/react-portal/lastBuild/consoleText
```

**Expected final console output on success:**
```text
[Pipeline] { (Health Check)
Health check passed on attempt 3
[Pipeline] { (Push to Registry)
+ docker push localhost:5000/react-portal:a1b2c3d
+ docker push localhost:5000/react-portal:latest
[Pipeline] { (Declarative: Post Actions)
Cleaning up test container...
SUCCESS: localhost:5000/react-portal:a1b2c3d built, tested, and pushed.
Finished: SUCCESS
```

---

```text
COMPLETED:
Part 11 — First Local CI Pipeline for React

NEXT:
Part 12 — Local CI/CD Pipeline
```

Say **CONTINUE** to generate Part 12.
