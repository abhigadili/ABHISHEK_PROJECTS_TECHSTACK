# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 15 — CI/CD SECURITY

Every concept below implements the DevSecOps principle introduced in Part 1, topic 21 — security as an automated, continuous pipeline concern, not a final manual audit.

---

### 1. Jenkins Credentials

*(Recap and extension of Part 9, topic 15 and Part 10, step 17.)* **What it is:** Jenkins' built-in, encrypted secret store, holding every sensitive value any pipeline needs — SSH keys, passwords, tokens — referenced by an opaque ID, never inlined as plaintext in a `Jenkinsfile`.

**How it works internally:** Stored under `$JENKINS_HOME/credentials.xml` and per-credential files, encrypted using a master key Jenkins itself manages (`$JENKINS_HOME/secrets/master.key`) — losing this master key file means all stored credentials become permanently unrecoverable, making it one of the most important files to include in any Jenkins backup strategy.

**Scoping:** Credentials can be scoped **globally** (available to every job) or to a specific **Folder** (Part 13's `frontend/`/`backend/` folders) — this documentation scopes the local Docker registry credential globally (all seven apps push to the same registry) but would scope a hypothetical cloud-specific credential (Part 22-24) to just the folder of jobs that actually deploy to that cloud.

---

### 2. SSH Credentials

**What it is:** A private key (Part 4, topic 6) stored in Jenkins' credential store, used to authenticate Jenkins to Git repositories over SSH, or to remote servers for deployment.

**How it's configured:** `Manage Jenkins → Credentials → Add Credentials → Kind: SSH Username with private key` — the private key is pasted directly (or a path on the Jenkins Controller's filesystem is referenced) and never stored in the job configuration itself, only a reference ID.

**React/Node.js example:** The `github-ssh-key` credential configured in Part 10, step 17 is exactly this — it lets Jenkins clone all seven private repositories (`react-portal` through `node-order-service`) without a developer's personal credentials ever being involved in the automated process.

---

### 3. Git Credentials

**What it is:** Broader than just SSH — includes username/password or Personal Access Token (PAT) based authentication to Git hosting platforms, used when SSH isn't available/preferred (e.g., some corporate network policies block outbound SSH but allow HTTPS).

**How it works internally:** Configured as `Kind: Username with password`, with the PAT used as the "password" value — GitHub/GitLab both support scoping a PAT to only the specific permissions actually needed (read-only repo access for checkout, for example), directly implementing Least Privilege (topic 11 below).

---

### 4. Docker Registry Credentials

**What it is:** Credentials authorizing `docker push`/`docker pull` against a registry that requires authentication — this documentation's local `localhost:5000` registry (Part 12) is unauthenticated for simplicity, but Azure Container Registry/Amazon ECR (Parts 22-24) both require this.

**How it's used in a pipeline:**
```groovy
withCredentials([usernamePassword(credentialsId: 'acr-credentials', usernameVariable: 'ACR_USER', passwordVariable: 'ACR_PASS')]) {
    sh 'echo $ACR_PASS | docker login myregistry.azurecr.io -u $ACR_USER --password-stdin'
}
```
**Why `--password-stdin` specifically:** Passing a password directly as a command-line argument (`docker login -u user -p password`) exposes it in the process list (`ps aux`, visible to any other user on the same machine) and in shell history — `--password-stdin` avoids both by piping the value in instead.

---

### 5. Cloud Credentials

**What it is:** Credentials authorizing Jenkins to interact with a cloud provider's API — an Azure Service Principal (Part 22), an AWS IAM user/role (Part 24), or a Kubernetes cluster's kubeconfig/service account token (Part 19).

**How it's configured:** Cloud-specific Jenkins plugins (Azure Credentials plugin, Amazon ECR plugin) provide dedicated credential types beyond the generic username/password — e.g., an Azure Service Principal credential storing a Client ID, Client Secret, Subscription ID, and Tenant ID together as one structured unit, injected into a pipeline via `withCredentials([azureServicePrincipal('azure-sp-creds')])`.

---

### 6. Secrets (General)

*(Recap of Part 5, topic 21.)* Beyond Jenkins' own credential store (used for CI/CD-time secrets), **runtime secrets** (a running container's database password) are a distinct concern — handled via Docker secrets (local Compose) or Kubernetes Secrets (Part 18), never via the Jenkins credential store directly, since Jenkins credentials exist only during a pipeline's execution, not for an already-running, long-lived container.

---

### 7. Environment Variables (Security Implications)

**The risk:** A plain environment variable (`docker run -e DATABASE_PASSWORD=...`) is visible to **anyone who can run `docker inspect`** on that container, and appears in plaintext in `docker-compose.yml` if hardcoded there — a materially weaker guarantee than a proper secret (Part 5, topics 20-21).

**The rule this documentation follows:** Non-sensitive configuration (`PORT`, `NODE_ENV`, `LOG_LEVEL`) uses plain environment variables freely; anything genuinely sensitive (passwords, API keys, private keys) uses a secrets mechanism (Docker secrets locally, Kubernetes Secrets in Part 18+, a cloud secret manager in production — topics 9-10 below) — this line is deliberate and non-negotiable, not a matter of convenience.

---

### 8. Secret Masking

**What it is:** Jenkins' automatic behavior of replacing any known credential value with `****` in console output, the moment that value is bound via `withCredentials` or a `credentials()` environment binding — even if a pipeline script accidentally `echo`s it directly.

**How it works internally:** Jenkins maintains a list of "currently bound secret values" for the duration of a build step and performs a string-replacement pass on all console output before it's written to the build log — this is a genuine safety net, but not a substitute for careful scripting (topic below explains a real limitation).

**A real limitation to be aware of:** Secret masking works on the **exact string value** — if a script transforms the secret first (e.g., base64-encodes it, or interpolates only part of it into a longer string) before printing, the masking may not catch the transformed output. This is exactly why `--password-stdin` (topic 4) and `withCredentials` blocks (rather than manually reading credential files and manipulating the string) are the safer, recommended patterns.

```groovy
withCredentials([string(credentialsId: 'db-password', variable: 'DB_PASS')]) {
    sh 'echo "Connecting with password $DB_PASS"'
    // Console output shows: Connecting with password ****
}
```

---

### 9. Vault (HashiCorp Vault)

**What it is:** A dedicated, general-purpose secrets management system — centralizing secret storage, access policies, audit logging, and **dynamic secrets** (short-lived, automatically-expiring credentials generated on demand) across an entire organization's tools, not just Jenkins.

**Why it exists / problem it solves:** Jenkins' built-in credential store is fine for Jenkins-specific needs, but doesn't scale to "every application and tool across the company needs a consistent, audited way to fetch secrets" — Vault (or a cloud-native equivalent, topics 10-11) centralizes this.

**How it works internally:** Applications/pipelines authenticate to Vault (via a token, or a cloud-native identity mechanism) and request a specific secret path (`secret/data/node-order-service/database`); Vault checks the requester's policy, then returns the secret — every access is logged, and **dynamic secrets** (e.g., a database credential Vault generates on-demand with a 1-hour TTL, automatically revoked after) reduce the blast radius of a leaked credential dramatically compared to a long-lived, hand-rotated password.

**Real-world example:** A Jenkins pipeline step (via the HashiCorp Vault plugin) fetching `node-order-service`'s production database password fresh, at deploy time, rather than that password ever being stored in Jenkins' own credential store at all.

---

### 10. Azure Key Vault

**What it is:** Azure's managed secrets/keys/certificates store — the cloud-native equivalent of Vault for teams deploying to Azure (Part 22).

**How it's used:** Azure Pipelines (Part 23) has native integration — a pipeline variable group can be linked directly to an Azure Key Vault instance, automatically fetching current secret values at pipeline run time, with access controlled via Azure RBAC (topic 14) rather than a separately-managed credential store.

---

### 11. AWS Secrets Manager

**What it is:** AWS's managed secrets store, offering similar capability to Azure Key Vault, plus built-in **automatic secret rotation** for supported services (e.g., automatically rotating an RDS database password on a schedule, updating both the database and the stored secret atomically).

**How it's used:** An ECS task definition (Part 24) can reference a secret directly from Secrets Manager by ARN, and ECS injects it as an environment variable into the running container at launch — the actual secret value never appears in the task definition itself, in CloudWatch Logs, or in the ECS console.

---

### 12. Least Privilege

**What it is:** The principle that any credential, service account, or user should be granted **only** the exact permissions required for its specific task — nothing broader "just in case."

**Why it exists / problem it solves:** A compromised credential with excessive permissions turns a small incident into a catastrophic one — if the credential Jenkins uses to push to the Docker registry also happened to have full cloud account admin rights, a single leaked Jenkins credential could compromise the entire cloud environment, not just the registry.

**Real-world example:** The `docker-registry-creds` credential (Part 10, step 17) should be scoped to push/pull permissions on this documentation's registry **only** — not given, for example, the ability to delete the entire registry or manage other users' access.

**How it's applied throughout this documentation:** Every credential introduced in this part (topics 1-11) is deliberately scoped as narrowly as the underlying system allows — a GitHub PAT (topic 3) scoped to `repo:status` and read access only, never a token with full account admin rights, purely for Jenkins' actual checkout/status-reporting needs.

---

### 13. Service Accounts

**What it is:** A non-human identity (as opposed to a named individual's login) used by an automated system (Jenkins, a Kubernetes Pod) to authenticate to another system — allowing fine-grained permission scoping and independent lifecycle management (a service account can be rotated/revoked without affecting any human's own credentials).

**Real-world example:** A Kubernetes `ServiceAccount` (Part 20) that `node-order-service`'s Pods run as, granted permission only to read the specific ConfigMaps/Secrets it needs — distinct from the human `kubectl` credentials a developer uses to manage the cluster directly.

**Why this matters vs. using a human's personal credentials:** If Jenkins deployed to Kubernetes using a specific engineer's personal `kubectl` credentials, that engineer leaving the company (and having their access revoked) would break every automated deployment — a dedicated service account, owned by the CI/CD system itself, avoids this fragile coupling entirely.

---

### 14. IAM (Identity and Access Management)

**What it is:** The general term (also AWS's specific product name) for the system governing **who** (or what service account) can perform **which actions** on **which resources** within a cloud platform.

**How it works internally (AWS IAM, as a representative example, detailed further in Part 24):** An IAM **policy** is a JSON document listing allowed/denied actions on specific resource ARNs; a policy is attached to an IAM **user**, **group**, or **role**; a CI/CD pipeline typically assumes an IAM **role** (rather than using long-lived user credentials) scoped to exactly the actions it needs (e.g., `ecr:PutImage`, `ecs:UpdateService`) and nothing more.

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["ecr:GetAuthorizationToken", "ecr:PutImage", "ecr:InitiateLayerUpload"],
    "Resource": "arn:aws:ecr:us-east-1:123456789012:repository/node-order-service"
  }]
}
```
Note the `Resource` is scoped to **one specific repository** (`node-order-service`), not `"*"` (all repositories) — a direct, concrete application of Least Privilege (topic 12).

---

### 15. RBAC (Role-Based Access Control)

**What it is:** Assigning permissions to named **roles** (e.g., "developer," "release-manager," "platform-admin"), then assigning humans/service accounts to roles — rather than granting permissions to individuals directly, one at a time.

**Why it exists / problem it solves:** Directly granting individual permissions to each of 50 engineers doesn't scale and becomes impossible to audit ("does Sarah still have production deploy access, and should she?") — RBAC makes the answer to "what can a developer do" a single, reviewable role definition, applied consistently to everyone in that role.

**Where it applies across this documentation:** Jenkins' own Role-based Authorization Strategy (referenced in Part 13's folder structure), Kubernetes RBAC (`Role`/`ClusterRole`/`RoleBinding`, fully covered in Part 20), and cloud IAM roles (topic 14) are all implementations of this same underlying concept at different layers of the stack.

---

### 16. Container Security

*(Recap and extension of Part 5, topic 29.)* In the specific context of a CI/CD pipeline: every image built by Jenkins (Parts 11-14) should pass through the automated gates below (topics 19-21) **before** being pushed to the registry — a compromised or vulnerable image should never even become available for deployment, let alone actually get deployed.

---

### 17. Dependency Scanning

*(Recap of Part 1, topic 21.)* **What it is:** Automatically checking a project's declared dependencies (`package-lock.json`) against databases of publicly known vulnerabilities (CVEs).

**Practical Jenkinsfile stage:**
```groovy
stage('Dependency Scan') {
    steps {
        sh 'npm audit --audit-level=high'
    }
}
```
**What happens on failure:** `npm audit` exits non-zero if a high/critical vulnerability is found, failing the stage and the pipeline — exactly matching Part 2, Stage 11's behavior. The specific fix is usually `npm audit fix` (auto-upgrades to a patched version, if one exists and is compatible) or a manual dependency version bump if not.

---

### 18. SAST (Static Application Security Testing)

**What it is:** Automated analysis of an application's **own source code** (not its dependencies) for insecure patterns — SQL injection risks, hardcoded secrets, unsafe use of `eval()`, missing input sanitization — without executing the code.

**How it works internally:** A SAST tool (e.g., Semgrep, or ESLint security plugins like `eslint-plugin-security`) parses the source into an abstract syntax tree and pattern-matches against a ruleset of known-dangerous code shapes.

**Practical example (using `eslint-plugin-security`, integrated directly into the existing Lint stage from Part 6/7):**
```json
// .eslintrc.json addition
{
  "plugins": ["security"],
  "extends": ["plugin:security/recommended"]
}
```
```ts
// This would be FLAGGED by SAST:
const query = `SELECT * FROM orders WHERE id = ${req.params.id}`;   // detected: potential SQL injection

// The FIX — parameterized query:
const query = 'SELECT * FROM orders WHERE id = $1';
await pool.query(query, [req.params.id]);
```

---

### 19. DAST (Dynamic Application Security Testing)

**What it is:** Automated security testing performed against a **running** application (typically in Staging), simulating real attacks (SQL injection attempts, XSS payloads, broken authentication probes) from the outside — the dynamic counterpart to SAST's static code analysis.

**How it works internally:** A DAST tool (e.g., OWASP ZAP) is pointed at a running Staging URL and automatically crawls the application, submitting malicious payloads to every discovered form/parameter, and reports any responses indicating a successful exploit (e.g., an unescaped script tag reflected back in an HTML response, indicating an XSS vulnerability).

**Practical Jenkinsfile stage (run after Staging deployment, before Production promotion — tying directly into Part 1, topic 7's Continuous Delivery gate):**
```groovy
stage('DAST Scan') {
    steps {
        sh 'docker run --rm -t owasp/zap2docker-stable zap-baseline.py -t http://staging.internal/ -r zap-report.html'
        archiveArtifacts artifacts: 'zap-report.html'
    }
}
```

---

### 20. Image Scanning

*(Recap of Part 5, topic 29.)* **What it is:** Scanning a **built Docker image's** OS packages and installed libraries (not just the application's own npm dependencies) for known CVEs — catching vulnerabilities that originate from the base image (`node:20-alpine`) itself, which `npm audit` cannot see.

**Practical Jenkinsfile stage:**
```groovy
stage('Image Scan') {
    steps {
        sh "trivy image --exit-code 1 --severity HIGH,CRITICAL ${env.FULL_IMAGE}"
    }
}
```
**What happens on failure:** Trivy exits non-zero if any HIGH/CRITICAL vulnerability is found in the image's OS layer, failing the pipeline before the image is pushed — this is precisely why Part 5, topic 28 (Image Optimization)'s advice to use minimal Alpine-based images also has a direct security payoff: fewer installed OS packages means a smaller set of things that can show up as CVEs here in the first place.

---

### 21. SBOM (Software Bill of Materials)

**What it is:** A complete, structured, machine-readable inventory of every component (every npm package, every OS package inside the Docker image) that makes up a specific build — analogous to an ingredient list.

**Why it exists / problem it solves:** When a new CVE is publicly disclosed for some widely-used library (e.g., the `log4j`/Log4Shell incident), an organization with SBOMs for every build can immediately, precisely answer "which of our deployed images contain the affected version?" — without an SBOM, this becomes an emergency, manual, error-prone audit across every repository.

**Practical generation (using Syft, a widely-used SBOM tool, as a Jenkinsfile stage):**
```groovy
stage('Generate SBOM') {
    steps {
        sh "syft ${env.FULL_IMAGE} -o cyclonedx-json > sbom-${env.FULL_IMAGE.replaceAll('[:/]', '-')}.json"
        archiveArtifacts artifacts: 'sbom-*.json'
    }
}
```
The archived SBOM (Part 9, topic 21) is retained alongside every build, so any future vulnerability disclosure can be checked against historical builds instantly.

---

### 22. Secret Scanning

**What it is:** Automatically scanning **source code and commit history** for accidentally-committed secrets (API keys, private keys, database passwords) — catching the mistake of committing a `.env` file or a hardcoded credential before (or immediately after) it reaches a shared branch.

**How it works internally:** A tool like `gitleaks` or `truffleHog` scans every file (and, critically, the **entire Git history**, since a secret removed in a later commit is still recoverable from an earlier one) against a set of regex/entropy-based patterns matching common credential formats (AWS access keys, private key headers, JWT tokens).

**Practical Jenkinsfile stage (runs early, before any other stage that might build/expose the flagged secret further):**
```groovy
stage('Secret Scan') {
    steps {
        sh 'gitleaks detect --source . --verbose'
    }
}
```
**What happens if a secret is found:** The build fails immediately with the exact file/line/commit where the secret was detected — the correct remediation is not just deleting it in a new commit (it remains in history), but rotating the actual leaked credential immediately and using `git filter-repo` (or GitHub's secret-scanning-triggered automated revocation, where available) to scrub it from history.

---

## What Should NEVER Be Committed to Git

A definitive list, directly enforced by the Secret Scanning gate (topic 22) throughout this documentation's pipelines:

```text
❌ .env / .env.local / .env.production (actual values — a .env.example with placeholder keys is fine)
❌ Private keys (id_rsa, id_ed25519, *.pem, *.key)
❌ Database connection strings containing real passwords
❌ Cloud provider credentials (AWS access keys, Azure Service Principal secrets, GCP service account JSON files)
❌ API keys/tokens for any third-party service (Stripe, SendGrid, Slack, npm private registry tokens)
❌ TLS/SSL certificates and their private keys
❌ Kubeconfig files (contain cluster credentials)
❌ Docker registry passwords
❌ Session secrets / JWT signing secrets
❌ Any file matching *.pfx, *.p12, *.keystore
❌ Hardcoded passwords of any kind, anywhere in source code or Jenkinsfiles
```

**The corresponding `.gitignore` entries used across every repository in this documentation:**
```gitignore
.env
.env.local
.env.*.local
*.pem
*.key
!public.key
kubeconfig*
*.pfx
*.p12
secrets/
```

**The correct alternative for each:** environment variables injected at runtime (Part 6-7), Jenkins Credentials (topics 1-5), Docker/Kubernetes Secrets (Part 5 topic 21, Part 18), or a dedicated secrets manager (topics 9-11) — never a file committed to the repository, regardless of how "temporary" or "just for testing" it seems at the time.

---

```text
COMPLETED:
Part 15 — CI/CD Security

NEXT:
Part 16 — Artifacts and Container Registries
```

Say **CONTINUE** to generate Part 16.
