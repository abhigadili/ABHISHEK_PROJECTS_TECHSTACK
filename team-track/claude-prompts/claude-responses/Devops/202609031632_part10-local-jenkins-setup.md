# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 10 — LOCAL JENKINS SETUP

A complete, no-skipped-steps local Jenkins installation on Ubuntu/Linux. Every command is explained: what it does, why it's required, what can go wrong, and how to troubleshoot it. This exact installation is what every later Jenkinsfile (Parts 11-14, 19) will run against.

---

### 1. Prerequisites

**What's needed:** Ubuntu 22.04/24.04 LTS (or any recent Debian-based distro), at least 2 CPU cores, 2GB+ RAM free, `sudo` access, and an internet connection to download packages.

```bash
lsb_release -a                # confirm Ubuntu version
free -h                        # confirm available RAM
nproc                          # confirm CPU core count
```

**What can go wrong:** Running inside a resource-constrained VM/container (e.g., under 1GB RAM) causes Jenkins to start extremely slowly or crash under any real build load — allocate at least 2GB before proceeding.

---

### 2. Java Installation

**Command:**
```bash
sudo apt update
sudo apt install -y openjdk-17-jdk
java -version
```

**What it does:** Installs OpenJDK 17 (a Jenkins-supported LTS Java version) and its full JDK (not just the JRE, which some Jenkins plugins' tooling expects).

**Why it's required:** As covered earlier in this documentation's Jenkins discussion, Jenkins is a Java web application — `jenkins.war` cannot execute at all without a JVM present on the host.

**Expected output:**
```text
openjdk version "17.0.11" 2024-04-16
OpenJDK Runtime Environment (build 17.0.11+9-Ubuntu-122.04)
```

**What can go wrong:** `apt install` failing with "Unable to locate package" usually means `apt update` wasn't run first, or the package repositories are misconfigured — re-run `sudo apt update` and retry.

---

### 3. Jenkins Installation

**Commands:**
```bash
curl -fsSL https://pkg.jenkins.io/debian-stable/jenkins.io-2023.key | sudo tee \
  /usr/share/keyrings/jenkins-keyring.asc > /dev/null

echo deb [signed-by=/usr/share/keyrings/jenkins-keyring.asc] \
  https://pkg.jenkins.io/debian-stable binary/ | sudo tee \
  /etc/apt/sources.list.d/jenkins.list > /dev/null

sudo apt update
sudo apt install -y jenkins
```

**What each line does:**
1. Downloads Jenkins' official GPG signing key and stores it so `apt` can verify package authenticity.
2. Adds Jenkins' official package repository to the system's list of software sources.
3. Refreshes `apt`'s package index to include the newly-added repository.
4. Installs the `jenkins` package — this also creates a dedicated `jenkins` system user (Part 4, topic 4), a systemd service (topic 4 below), and `$JENKINS_HOME` at `/var/lib/jenkins`.

**Why it's required:** This is the actual Jenkins software installation — everything before this step was preparing the environment for it.

**What can go wrong:** GPG key verification failures (`NO_PUBKEY` errors) usually mean the key download step failed silently — re-run the `curl` command and confirm `/usr/share/keyrings/jenkins-keyring.asc` is non-empty before retrying `apt update`.

---

### 4. Jenkins Service (systemd)

**What it is:** Installing the `jenkins` package automatically registers a systemd unit (Part 4, topic 3) at `/lib/systemd/system/jenkins.service`, so Jenkins starts on boot and is managed like any other Linux service.

**Inspecting it:**
```bash
systemctl cat jenkins
```
**Key settings visible:** the user Jenkins runs as (`jenkins`, never root — a security best practice), the JVM startup command, and `Restart=on-failure` (Jenkins automatically restarts if it crashes).

---

### 5. Starting Jenkins

```bash
sudo systemctl start jenkins
```
**What it does:** Starts the Jenkins systemd service immediately (does not affect boot-time behavior).

**Expected output:** No output on success (systemd commands are silent by default) — verify with the status check in step 8.

---

### 6. Stopping Jenkins

```bash
sudo systemctl stop jenkins
```
**What it does:** Gracefully stops the Jenkins process — any build currently running is typically interrupted (Jenkins does not wait for in-progress builds by default on a plain `stop`).

**When you'd do this:** Before performing a Jenkins version upgrade, or freeing up resources temporarily.

---

### 7. Restarting Jenkins

```bash
sudo systemctl restart jenkins
```
**What it does:** Stop followed immediately by start — required after installing certain plugins or changing Jenkins' own system-level configuration (e.g., `/etc/default/jenkins`).

**Alternative (Jenkins' own graceful restart, waits for running builds to finish first):**
```bash
curl -X POST http://localhost:8080/safeRestart --user admin:<API-token>
```

---

### 8. Checking Jenkins Status

```bash
sudo systemctl status jenkins
```
**Expected output (success):**
```text
● jenkins.service - Jenkins Continuous Integration Server
     Loaded: loaded (/lib/systemd/system/jenkins.service; enabled)
     Active: active (running) since ...
```
**What can go wrong:** `Active: failed` indicates Jenkins crashed on startup — immediately follow up with:
```bash
sudo journalctl -u jenkins -n 100 --no-pager
```
Common root causes shown here: Java not installed/wrong version (step 2), or port 8080 already in use (step 9).

---

### 9. Jenkins Port

**Default:** Jenkins listens on **port 8080** by default, configured in `/etc/default/jenkins` (the `HTTP_PORT` variable).

**Checking what's using the port before install (avoiding a conflict):**
```bash
sudo lsof -i :8080
```
**Changing the port** (e.g., if something else already uses 8080):
```bash
sudo sed -i 's/HTTP_PORT=8080/HTTP_PORT=8090/' /etc/default/jenkins
sudo systemctl restart jenkins
```

---

### 10. Opening Jenkins

```text
http://localhost:8080
```
Open this URL in a browser on the same machine (or replace `localhost` with the machine's LAN IP if accessing from another device on the same network — ensure the firewall, `ufw`, allows port 8080 in that case: `sudo ufw allow 8080/tcp`).

---

### 11. Initial Password

```bash
sudo cat /var/lib/jenkins/secrets/initialAdminPassword
```
**What it does:** Jenkins generates a random, one-time password on first install and writes it to this file, requiring it to unlock the setup wizard — a security measure ensuring only someone with actual filesystem/root access to the machine can complete initial setup.

**What can go wrong:** "No such file or directory" means Jenkins hasn't fully started yet, or has already completed initial setup previously (this file is deleted after first-run setup completes) — check `systemctl status jenkins` first.

---

### 12. Initial Setup

In the browser wizard:
1. Paste the password from step 11.
2. Choose **"Install suggested plugins"** — this installs Git, Pipeline, Credentials Binding, GitHub, and roughly 20 other commonly-needed plugins automatically (equivalent to selecting each individually under "Select plugins to install," but faster for this documentation's purposes).
3. Wait for the plugin installation progress screen to complete (typically 2-5 minutes).

**What can go wrong:** A plugin failing to install (shown with a red icon) is usually a transient network issue — click "Retry" next to the failed plugin; if it persists, proceed anyway and install it manually later via `Manage Jenkins → Plugins`.

---

### 13. Required Plugins

Beyond the "suggested" set, this documentation's later parts require installing these additional plugins via `Manage Jenkins → Plugins → Available plugins`:

| Plugin | Needed for |
|---|---|
| Docker Pipeline | Part 11 — `docker.build()`/`docker.push()` pipeline steps |
| Docker plugin | Part 10, steps 18-20 — Docker agent/cloud integration |
| Kubernetes CLI | Part 19 — `kubectl` credential binding |
| Slack Notification | Part 2, Stage 21 — pipeline status alerts |
| Blue Ocean | Optional — a modern visual pipeline UI |

After selecting and installing, check **"Restart Jenkins when installation is complete"** at the bottom of the plugin installation screen.

---

### 14. Creating Admin User

In the setup wizard, after plugin installation completes, fill in:
```text
Username:        admin
Password:        <a strong password — never "admin"/"password" in anything beyond pure local learning>
Full name:       <your name>
Email address:   agadili@loyaltymethods.com
```
Click **Save and Continue**, confirm the Jenkins URL (`http://localhost:8080/` — leave default for local use), then **Save and Finish**, then **Start using Jenkins**.

**What can go wrong:** Using a weak/default password is a real, common security incident vector even for "local learning" setups that later get exposed (e.g., via `ngrok` for demo purposes) — always set a genuinely strong password.

---

### 15. Creating First Pipeline

1. From the Jenkins dashboard, click **New Item**.
2. Name: `node-order-service`.
3. Type: **Pipeline** → click **OK**.
4. Under **Pipeline** section, set **Definition** to `Pipeline script` (for this very first test — Part 11 switches to `Pipeline script from SCM` once a real Jenkinsfile exists in the repo).
5. Paste:
```groovy
pipeline {
    agent any
    stages {
        stage('Hello') {
            steps {
                echo 'node-order-service pipeline is working!'
            }
        }
    }
}
```
6. Click **Save**, then **Build Now**.
7. Click the resulting build number → **Console Output** — confirm you see `node-order-service pipeline is working!`.

---

### 16. Connecting Git

1. On the `node-order-service` job's configuration page, change **Definition** to `Pipeline script from SCM`.
2. **SCM:** `Git`.
3. **Repository URL:** `git@github.com:my-company/node-order-service.git` (or the HTTPS equivalent).
4. **Credentials:** select the credential created in step 17 below.
5. **Branch Specifier:** `*/main`.
6. **Script Path:** `Jenkinsfile` (default — matches the file built in Part 11).
7. Save.

**Configuring the webhook (GitHub side):** In the repository's `Settings → Webhooks → Add webhook`:
```text
Payload URL: http://<your-jenkins-public-or-tunneled-address>:8080/github-webhook/
Content type: application/json
Which events: Just the push event
```
**What can go wrong locally:** A purely local Jenkins instance (`localhost:8080`) has no public URL GitHub's servers can reach — for genuine webhook testing from a real GitHub repo, use a tunneling tool (`ngrok http 8080`) during local development/testing, or fall back to Poll SCM (Part 9, topic 19) for a fully offline local setup.

---

### 17. Configuring Credentials

1. `Manage Jenkins → Credentials → System → Global credentials (unrestricted) → Add Credentials`.
2. For Git access via SSH: **Kind:** `SSH Username with private key`, **ID:** `github-ssh-key`, **Username:** `git`, **Private Key:** paste the contents of `~/.ssh/id_ed25519` (the key whose public half is registered on GitHub — Part 4, topic 6).
3. For the local Docker registry (Part 12): **Kind:** `Username with password`, **ID:** `docker-registry-creds`.

**Why never paste credentials directly into a Jenkinsfile:** As established in Part 9, topic 15 — a Jenkinsfile is committed to Git; credentials must live only in Jenkins' encrypted store, referenced by ID.

---

### 18. Installing Docker

```bash
sudo apt update
sudo apt install -y ca-certificates curl gnupg
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

sudo systemctl enable docker
sudo systemctl start docker
docker --version
```
**What it does:** Installs Docker Engine (Part 5) from Docker's official repository (not Ubuntu's older, often-outdated `docker.io` package), enables it to start on boot, and starts it now.

**What can go wrong:** `apt install docker-ce` failing with dependency errors usually means the `sources.list.d/docker.list` line was constructed incorrectly (check for typos in the `$()` command substitutions) — verify with `cat /etc/apt/sources.list.d/docker.list`.

---

### 19. Allowing Jenkins to Use Docker

**The problem:** The `jenkins` system user (created in step 3) cannot run `docker` commands by default — only `root` and members of the `docker` group can talk to the Docker daemon's socket (`/var/run/docker.sock`, per Part 5, topic 7).

**The fix:**
```bash
sudo usermod -aG docker jenkins
sudo systemctl restart jenkins
```
**What it does:** Adds the `jenkins` user to the `docker` group (Part 4, topic 4), then restarts Jenkins so the running process picks up the new group membership (Linux group memberships are evaluated at login/process-start time, not live).

**What can go wrong:** Forgetting the `systemctl restart jenkins` step is the single most common mistake here — `usermod` alone does not affect the already-running Jenkins process; a restart is mandatory.

---

### 20. Testing Jenkins + Docker

Update the `node-order-service` Jenkinsfile (via the Jenkins UI's "Pipeline script" for this quick test, or directly in the repo once Part 11's real Jenkinsfile exists):
```groovy
pipeline {
    agent any
    stages {
        stage('Test Docker Access') {
            steps {
                sh 'docker --version'
                sh 'docker ps'
                sh 'docker run --rm hello-world'
            }
        }
    }
}
```
**Click Build Now**, then check **Console Output** for:
```text
Docker version 27.x.x, build ...
CONTAINER ID   IMAGE   COMMAND   ...
Hello from Docker!
This message shows that your installation appears to be working correctly.
```

**What can go wrong — troubleshooting table:**
| Error | Root cause | Fix |
|---|---|---|
| `permission denied while trying to connect to the Docker daemon socket` | Step 19 wasn't applied, or Jenkins wasn't restarted after | Re-run `sudo usermod -aG docker jenkins && sudo systemctl restart jenkins` |
| `docker: command not found` | Docker isn't installed, or not on the `jenkins` user's PATH | Re-run step 18; confirm with `which docker` |
| `Cannot connect to the Docker daemon` | Docker service isn't running | `sudo systemctl start docker` |

Once this test build succeeds, Jenkins is fully ready for Part 11's real, complete React CI pipeline.

---

```text
COMPLETED:
Part 10 — Local Jenkins Setup

NEXT:
Part 11 — First Local CI Pipeline for React
```

Say **CONTINUE** to generate Part 11.
