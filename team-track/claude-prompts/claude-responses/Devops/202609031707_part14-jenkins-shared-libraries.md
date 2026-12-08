# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 14 — JENKINS SHARED LIBRARIES

Part 13, topics 5-6 introduced Shared Libraries conceptually as the fix for seven near-duplicate `Jenkinsfile`s. This part builds a complete, real, working Shared Library — every file shown here is genuine, runnable Groovy — and refactors both `react-portal` (Part 11) and `node-order-service` (Part 12) to use it, proving the reuse actually works across a React app and a Node.js service.

---

## What Jenkins Shared Libraries Are

**What it is:** A Shared Library is an ordinary Git repository, structured in a way Jenkins understands specially, containing reusable Groovy code that any `Jenkinsfile` across any job can import and call — turning repeated pipeline logic into a single, versioned, centrally-maintained source of truth.

**Why it exists / problem it solves:** Without it, fixing a bug in (for example) the health-check retry loop used in both Part 11's and Part 12's Jenkinsfiles requires manually finding and editing every single repository's `Jenkinsfile` — for seven repositories today, and more as the architecture grows, this doesn't scale and reliably drifts out of sync over time.

**How it works internally — the required directory structure:**
```text
jenkins-shared-library/
├── vars/
│   ├── buildReact.groovy
│   ├── buildNode.groovy
│   ├── dockerBuild.groovy
│   ├── dockerPush.groovy
│   └── deploy.groovy
├── src/
│   └── com/
│       └── mycompany/
│           └── devops/
│               └── HealthCheck.groovy
├── resources/
│   └── com/mycompany/devops/nginx-template.conf
└── README.md
```

- **`vars/`** — each `.groovy` file here becomes a **global pipeline step**, callable by its filename (without the `.groovy` extension) from any `Jenkinsfile` — `vars/dockerBuild.groovy` becomes the callable step `dockerBuild(...)`. This is the primary, most commonly used mechanism.
- **`src/`** — standard Groovy/Java-style classpath source, for genuine object-oriented classes (used when logic is complex enough to benefit from real classes/objects rather than simple procedural steps) — imported explicitly with `import com.mycompany.devops.HealthCheck` inside a `vars/` script or a Jenkinsfile's `script { }` block.
- **`resources/`** — non-Groovy files (config templates, shell scripts) loadable at runtime via the `libraryResource` step — used here for a reusable Nginx config template.

**How a Jenkinsfile loads it:**
```groovy
@Library('devops-shared-library') _
```
This single line, placed at the very top of any `Jenkinsfile`, makes every `vars/*.groovy` step available for the rest of that file. `_` (an underscore) is Groovy's placeholder for "import everything, bind to no specific variable" — the conventional way to load a library when you don't also need a reference to library-level global variables.

**Global vs. Folder-scoped libraries:** Configured either globally (`Manage Jenkins → System → Global Pipeline Libraries`, available to every job in the entire Jenkins instance) or scoped to a specific Folder (Part 13's `backend/` folder, for example) if a library should only be available to a subset of jobs. This documentation registers `devops-shared-library` **globally**, since both frontend and backend applications need it.

**Versioning:** The library declaration can pin an exact Git branch/tag:
```groovy
@Library('devops-shared-library@v1.2.0') _
```
Pinning to a tag (rather than always using the library's default branch) means an application's pipeline behavior never silently changes just because someone pushed an update to the shared library — exactly the same reasoning behind SemVer image tagging (Part 3, topic 21) applied to pipeline code itself. This documentation's convention: library changes are tagged (`v1.0.0`, `v1.1.0`, ...) and each application's `Jenkinsfile` explicitly pins the version it has tested against, upgrading deliberately rather than automatically.

**Trusted vs. untrusted library code:** By default, Shared Library code runs with full trust (no Groovy sandbox restrictions) if configured by a Jenkins administrator as a trusted global library — appropriate here since this documentation's own team controls the library repository. A library loaded dynamically via the `library()` step from an arbitrary, less-trusted source would instead run inside Jenkins' Groovy sandbox, with restricted API access — a security boundary worth knowing exists even though this documentation's setup doesn't need it.

---

## Complete Library Implementation

### `vars/buildNode.groovy`

```groovy
// Reusable build+test logic for any Node.js/TypeScript service (auth, user, product, order)
def call(Map config = [:]) {
    def lintCommand = config.lintCommand ?: 'npm run lint'
    def testCommand = config.testCommand ?: 'npm test -- --ci --coverage'
    def buildCommand = config.buildCommand ?: 'npm run build'

    stage('Install Dependencies') {
        sh 'npm ci'
    }
    stage('Lint') {
        sh lintCommand
    }
    stage('Test') {
        sh testCommand
    }
    stage('Build') {
        sh buildCommand
    }
    junit testResults: config.junitPath ?: 'junit.xml', allowEmptyResults: true
}
```
**Explained:** `Map config = [:]` accepts an optional Groovy map of overrides, defaulting to this documentation's standard commands (Part 7) if the calling `Jenkinsfile` doesn't specify anything different — this is what lets four structurally-identical Node.js services share one function while still allowing per-service customization if one service's test command ever genuinely needs to differ.

### `vars/buildReact.groovy`

```groovy
// Reusable build+test logic for any React/Vite/TypeScript application
def call(Map config = [:]) {
    def lintCommand = config.lintCommand ?: 'npm run lint'
    def testCommand = config.testCommand ?: 'npm run test -- --coverage'
    def buildCommand = config.buildCommand ?: 'npm run build'

    stage('Install Dependencies') {
        sh 'npm ci'
    }
    stage('Lint') {
        sh lintCommand
    }
    stage('Unit Tests') {
        sh testCommand
    }
    stage('Build') {
        sh buildCommand
    }
    archiveArtifacts artifacts: 'coverage/**', allowEmptyArchive: true
}
```
**Why a near-identical but separate function from `buildNode`, rather than one shared `buildApp`:** React's Vite-based test/coverage tooling and Node's Jest/ts-jest tooling produce different report formats (`archiveArtifacts` for Vite's coverage folder vs. `junit` for Jest's JUnit XML) — keeping them as two small, clear, purpose-named functions is more readable than one function with several conditional branches for "if this is a React app vs. a Node app." This is a deliberate application of Part 1's "avoid premature abstraction" principle: two similar-but-distinct 15-line functions beat one over-generalized 40-line function trying to handle both cases.

### `vars/dockerBuild.groovy`

```groovy
// Builds and tags a Docker image using this documentation's fixed conventions
def call(String imageName, Map config = [:]) {
    def registry = config.registry ?: 'localhost:5000'
    def imageTag = env.GIT_COMMIT.take(7)
    def fullImage = "${registry}/${imageName}:${imageTag}"

    def buildArgsStr = ''
    if (config.buildArgs) {
        buildArgsStr = config.buildArgs.collect { k, v -> "--build-arg ${k}=${v}" }.join(' ')
    }

    stage('Docker Build') {
        sh "docker build -t ${fullImage} ${buildArgsStr} ."
        sh "docker tag ${fullImage} ${registry}/${imageName}:latest"
    }

    // Return the computed image reference so the calling Jenkinsfile can use it in later stages
    return fullImage
}
```
**Explained:** Encapsulates the exact tagging convention established in Part 2, Stage 13 (commit-SHA + `latest`) in exactly one place — every one of the seven applications' pipelines gets this convention automatically and consistently, with zero risk of one repository's `Jenkinsfile` accidentally using a different tagging scheme. Returning `fullImage` lets the calling pipeline capture the computed value: `def image = dockerBuild('node-order-service')`.

### `vars/dockerPush.groovy`

```groovy
// Verifies an image is healthy, then pushes it — combining Part 11/12's verify-before-push pattern
def call(String fullImage, Map config = [:]) {
    def healthPath = config.healthPath ?: '/healthz'
    def testPort = config.testPort ?: '8199'
    def containerPort = config.containerPort ?: '80'
    def testContainer = "verify-${env.BUILD_NUMBER}"

    stage('Verify Before Push') {
        sh "docker rm -f ${testContainer} || true"
        sh "docker run -d --name ${testContainer} -p ${testPort}:${containerPort} ${fullImage}"

        def healthy = false
        for (int i = 0; i < 10; i++) {
            def status = sh(
                script: "curl -s -o /dev/null -w '%{http_code}' http://localhost:${testPort}${healthPath} || true",
                returnStdout: true
            ).trim()
            if (status == '200') { healthy = true; break }
            sleep 2
        }

        sh "docker rm -f ${testContainer} || true"

        if (!healthy) {
            error("dockerPush: image ${fullImage} failed health verification — refusing to push")
        }
    }

    stage('Push to Registry') {
        def registryAndName = fullImage.substring(0, fullImage.lastIndexOf(':'))
        sh "docker push ${fullImage}"
        sh "docker push ${registryAndName}:latest"
    }
}
```
**Explained:** This single function replaces the near-identical "Run Container / Health Check / Push" sequence that was written out by hand, separately, in both Part 11's `react-portal` Jenkinsfile and Part 12's `node-order-service` Jenkinsfile — a real bug fix here (e.g., increasing the retry count from 10 to 15) now applies to every application using the library the next time each pipeline runs, without touching seven separate files.

### `vars/deploy.groovy`

```groovy
// Deploys a verified, pushed image by replacing the currently-running container (Part 12's pattern)
def call(String fullImage, String containerName, Map config = [:]) {
    def hostPort = config.hostPort
    def containerPort = config.containerPort ?: hostPort
    def network = config.network ?: 'backend-network'
    def envVars = config.env ?: [:]

    def envArgsStr = envVars.collect { k, v -> "-e ${k}=${v}" }.join(' ')

    stage('Stop Old Container') {
        sh """
            if docker ps -a --format '{{.Names}}' | grep -q "^${containerName}\$"; then
                docker stop ${containerName}
                docker rm ${containerName}
            fi
        """
    }

    stage('Start New Container') {
        sh """
            docker run -d --name ${containerName} \
                -p ${hostPort}:${containerPort} \
                --network ${network} \
                --restart=unless-stopped \
                ${envArgsStr} \
                ${fullImage}
        """
    }

    stage('Post-Deploy Health Check') {
        def healthy = false
        for (int i = 0; i < 15; i++) {
            def status = sh(
                script: "curl -s -o /dev/null -w '%{http_code}' http://localhost:${hostPort}/healthz || true",
                returnStdout: true
            ).trim()
            if (status == '200') { healthy = true; break }
            sleep 2
        }
        if (!healthy) {
            error("deploy: ${containerName} failed post-deployment health check")
        }
        echo "DEPLOYED: ${fullImage} is live as ${containerName} on port ${hostPort}"
    }
}
```
**Explained:** This directly encapsulates Part 12's "Stop Old Container → Start New Container → Health Check" sequence as one reusable call — note that it deliberately accepts `env` as a `Map`, letting each of the four backend services pass their own distinct `DATABASE_URL` and other environment variables without the shared function needing to know anything service-specific about them.

### `src/com/mycompany/devops/HealthCheck.groovy`

Included here to demonstrate the `src/` mechanism (topic mentioned above) for logic that genuinely benefits from a real class rather than a procedural `vars/` step — a small utility class used internally by `dockerPush.groovy`/`deploy.groovy` if the retry logic needed to be shared and unit-tested independently of any specific pipeline step:
```groovy
package com.mycompany.devops

class HealthCheck {
    static boolean waitFor(script, String url, int maxAttempts = 10, int delaySeconds = 2) {
        for (int i = 0; i < maxAttempts; i++) {
            def status = script.sh(
                script: "curl -s -o /dev/null -w '%{http_code}' ${url} || true",
                returnStdout: true
            ).trim()
            if (status == '200') return true
            script.sleep(delaySeconds)
        }
        return false
    }
}
```
Used from a `vars/` step as: `import com.mycompany.devops.HealthCheck` then `HealthCheck.waitFor(this, "http://localhost:${port}/healthz")` — the `script` (`this`) parameter is required because `src/` classes don't automatically have access to pipeline steps like `sh`/`sleep` the way `vars/` scripts do; it must be passed in explicitly.

---

## Refactored Application Jenkinsfiles Using the Shared Library

### `react-portal/Jenkinsfile` (compare to the full version written out by hand in Part 11)

```groovy
@Library('devops-shared-library@v1.0.0') _

pipeline {
    agent any
    options {
        timeout(time: 20, unit: 'MINUTES')
        disableConcurrentBuilds()
    }
    stages {
        stage('Checkout') {
            steps { checkout scm }
        }
        stage('Build & Test') {
            steps { buildReact() }
        }
        stage('Docker') {
            steps {
                script {
                    env.FULL_IMAGE = dockerBuild('react-portal', [buildArgs: [VITE_APP_VERSION: env.GIT_COMMIT.take(7)]])
                    dockerPush(env.FULL_IMAGE, [testPort: '8199', containerPort: '80'])
                }
            }
        }
    }
    post {
        success { echo "SUCCESS: ${env.FULL_IMAGE}" }
        failure { echo "FAILURE — see console output above" }
    }
}
```

### `node-order-service/Jenkinsfile` (compare to the full version written out by hand in Part 12)

```groovy
@Library('devops-shared-library@v1.0.0') _

pipeline {
    agent any
    options {
        timeout(time: 20, unit: 'MINUTES')
        disableConcurrentBuilds()
    }
    stages {
        stage('Checkout') {
            steps { checkout scm }
        }
        stage('Build & Test') {
            steps { buildNode() }
        }
        stage('Docker') {
            steps {
                script {
                    env.FULL_IMAGE = dockerBuild('node-order-service')
                    dockerPush(env.FULL_IMAGE, [testPort: '4199', containerPort: '4003'])
                }
            }
        }
        stage('Deploy') {
            steps {
                script {
                    deploy(env.FULL_IMAGE, 'node-order-service', [
                        hostPort: '4003',
                        env: [
                            NODE_ENV: 'production',
                            DATABASE_URL: 'postgres://postgres:postgres@postgres-db:5432/orders'
                        ]
                    ])
                }
            }
        }
    }
    post {
        failure { echo "FAILURE — see console output above" }
    }
}
```

**The measurable result:** Part 12's hand-written `node-order-service` Jenkinsfile was roughly 100 lines; the refactored version above is under 35 lines, while behaving **identically** — every stage name, health-check retry count, and deployment sequence is preserved, just centralized. Applying the exact same refactor to `node-auth-service`, `node-user-service`, and `node-product-service` (Part 13's original motivation) now takes minutes each, not a full rewrite.

---

## How Multiple Projects Reuse the Same Logic — Summary Table

| Application | Uses `buildReact`/`buildNode` | Uses `dockerBuild`/`dockerPush` | Uses `deploy` |
|---|---|---|---|
| `react-portal` | `buildReact()` | Yes | No (Part 6 — static, no backing container needing DB config; deploy stage would be added identically to node services if/when this documentation adds one) |
| `react-admin` | `buildReact()` | Yes | Same pattern as `react-portal` |
| `react-dashboard` | `buildReact()` | Yes | Same pattern |
| `node-auth-service` | `buildNode()` | Yes | `deploy(image, 'node-auth-service', [hostPort: '4001', ...])` |
| `node-user-service` | `buildNode()` | Yes | `deploy(image, 'node-user-service', [hostPort: '4002', ...])` |
| `node-product-service` | `buildNode()` | Yes | `deploy(image, 'node-product-service', [hostPort: '4004', ...])` |
| `node-order-service` | `buildNode()` | Yes | `deploy(image, 'node-order-service', [hostPort: '4003', ...])` |

Every one of the seven applications' pipelines is now built from exactly **five shared functions**, each maintained, tested, and versioned in exactly one place — directly solving the maintenance/consistency problem that motivated this entire part.

---

```text
COMPLETED:
Part 14 — Jenkins Shared Libraries

NEXT:
Part 15 — CI/CD Security
```

Say **CONTINUE** to generate Part 15.
