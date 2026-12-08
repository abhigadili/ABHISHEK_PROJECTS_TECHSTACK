# Jenkins Local Setup and Deploy — Step by Step

This guide covers setting up Jenkins on a local machine from scratch and running one end-to-end deployment job.

---

## 1. Prerequisites

- A machine with at least 2 CPU cores and 2 GB RAM free
- Java 11 or 17 installed (Jenkins requires a JDK)
- Git installed
- (Optional) Docker installed, if you want to run Jenkins as a container instead of a native install

Check Java:
```bash
java -version
```

If Java is missing, install it:
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install -y openjdk-17-jdk

# macOS (Homebrew)
brew install openjdk@17
```

---

## 2. Install Jenkins Locally

You can install Jenkins either natively or via Docker. Pick one.

### Option A — Native install (Ubuntu/Debian)

```bash
# Add Jenkins repository key and source
curl -fsSL https://pkg.jenkins.io/debian-stable/jenkins.io-2023.key | sudo tee \
  /usr/share/keyrings/jenkins-keyring.asc > /dev/null

echo deb [signed-by=/usr/share/keyrings/jenkins-keyring.asc] \
  https://pkg.jenkins.io/debian-stable binary/ | sudo tee \
  /etc/apt/sources.list.d/jenkins.list > /dev/null

sudo apt update
sudo apt install -y jenkins

# Start Jenkins and enable it on boot
sudo systemctl enable jenkins
sudo systemctl start jenkins

# Check status
sudo systemctl status jenkins
```

Jenkins will run on **http://localhost:8080** by default.

### Option A (alt) — Native install (macOS)

```bash
brew install jenkins-lts
brew services start jenkins-lts
```

### Option B — Docker install (any OS)

```bash
docker run -d \
  --name jenkins \
  -p 8080:8080 -p 50000:50000 \
  -v jenkins_home:/var/jenkins_home \
  -v /var/run/docker.sock:/var/run/docker.sock \
  jenkins/jenkins:lts
```

- `-p 8080:8080` → Jenkins web UI
- `-p 50000:50000` → agent communication port
- `-v jenkins_home:/var/jenkins_home` → persists Jenkins data across container restarts
- Mounting the Docker socket lets Jenkins jobs run `docker` commands on the host (needed if your deploy step builds/runs containers)

---

## 3. Unlock and Configure Jenkins

1. Open a browser and go to **http://localhost:8080**
2. Jenkins asks for an **Administrator password**. Retrieve it:

   Native install:
   ```bash
   sudo cat /var/lib/jenkins/secrets/initialAdminPassword
   ```

   Docker install:
   ```bash
   docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword
   ```

3. Paste the password into the setup wizard.
4. On the "Customize Jenkins" screen, click **Install suggested plugins** (includes Git, Pipeline, Credentials Binding, etc.). Wait for installation to finish.
5. Create your first admin user (username, password, name, email) when prompted.
6. Confirm the Jenkins URL (leave default `http://localhost:8080/`) and click **Save and Finish**.
7. Click **Start using Jenkins** — you'll land on the Jenkins dashboard.

---

## 4. Install Any Extra Plugins Needed for Deployment

Go to **Manage Jenkins → Plugins → Available plugins** and install as needed for your deploy target:

- **SSH Agent** / **Publish Over SSH** — if deploying to a remote server over SSH
- **Docker Pipeline** — if your deploy step builds/runs Docker images
- **NodeJS Plugin** — if deploying a Node.js app (lets Jenkins auto-install a Node version)
- **Deploy to container Plugin** — if deploying WAR files to Tomcat

Restart Jenkins after installing plugins if prompted (**Manage Jenkins → check "Restart Jenkins when installation is complete"**).

---

## 5. Prepare a Sample Project to Deploy

For this walkthrough, we'll deploy a simple static/Node.js app from a Git repository to a local target folder (simulating a deploy). Any Git-hosted project works the same way — swap the build/deploy commands for your stack.

Example repo structure (`myapp`):
```
myapp/
├── index.js
├── package.json
└── Jenkinsfile
```

Example `Jenkinsfile` (Pipeline as code) committed at the root of the repo:

```groovy
pipeline {
    agent any

    environment {
        DEPLOY_DIR = "/opt/deployments/myapp"
    }

    stages {
        stage('Checkout') {
            steps {
                git branch: 'main', url: 'https://github.com/<your-user>/myapp.git'
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'npm install'
            }
        }

        stage('Build') {
            steps {
                sh 'npm run build || echo "no build step, skipping"'
            }
        }

        stage('Deploy') {
            steps {
                sh '''
                    mkdir -p $DEPLOY_DIR
                    rsync -a --delete ./ $DEPLOY_DIR --exclude node_modules
                    cd $DEPLOY_DIR
                    npm install --production
                    pm2 restart myapp || pm2 start index.js --name myapp
                '''
            }
        }
    }

    post {
        success {
            echo 'Deployment successful!'
        }
        failure {
            echo 'Deployment failed — check logs.'
        }
    }
}
```

> If you don't use `pm2`, replace the Deploy stage with whatever restarts your app (e.g., `systemctl restart myapp`, `docker compose up -d --build`, or a plain `cp` to a web server's document root for a static site).

---

## 6. Create the Jenkins Job

1. On the Jenkins dashboard, click **New Item**.
2. Enter a name, e.g. `myapp-deploy`.
3. Select **Pipeline** as the project type → click **OK**.
4. In the job configuration page:
   - Under **Pipeline**, set **Definition** to `Pipeline script from SCM`.
   - **SCM**: `Git`
   - **Repository URL**: your repo URL, e.g. `https://github.com/<your-user>/myapp.git`
   - **Credentials**: add credentials if the repo is private (click **Add → Jenkins**, choose Username/Password or SSH key)
   - **Branch Specifier**: `*/main`
   - **Script Path**: `Jenkinsfile` (default, matches the file added in step 5)
5. Click **Save**.

---

## 7. Run the Deploy

1. On the job page, click **Build Now**.
2. A new build (`#1`) appears under **Build History**. Click it, then click **Console Output** to watch it run live.
3. Confirm each stage completes: Checkout → Install Dependencies → Build → Deploy.
4. Verify the deployment:
   ```bash
   ls /opt/deployments/myapp
   pm2 status myapp        # if using pm2
   curl http://localhost:3000   # or whatever port your app runs on
   ```
5. If the build fails, the Console Output log shows the exact command and error — most local-setup failures are permissions (Jenkins user can't write to `/opt/deployments`) or missing tools (`npm`, `rsync`, `pm2` not installed / not on Jenkins' `PATH`).

   Fix permissions example:
   ```bash
   sudo mkdir -p /opt/deployments
   sudo chown -R jenkins:jenkins /opt/deployments
   ```

---

## 8. (Optional) Automate Future Deploys

- **Poll SCM**: In the job config under **Build Triggers**, check **Poll SCM** and set a schedule (e.g. `H/5 * * * *` to check every 5 minutes).
- **Webhook**: In your Git host (GitHub/GitLab), add a webhook pointing to `http://<jenkins-host>:8080/github-webhook/` so a push triggers the build automatically instead of polling.

---

## Summary

| Step | Action |
|------|--------|
| 1 | Install Java |
| 2 | Install Jenkins (native or Docker) |
| 3 | Unlock Jenkins, install suggested plugins, create admin user |
| 4 | Install plugins needed for your deploy target |
| 5 | Add a `Jenkinsfile` to your project defining Checkout → Build → Deploy stages |
| 6 | Create a Pipeline job in Jenkins pointing at the repo |
| 7 | Click "Build Now" and verify the deploy |
| 8 | (Optional) Add polling or a webhook to auto-trigger future deploys |
