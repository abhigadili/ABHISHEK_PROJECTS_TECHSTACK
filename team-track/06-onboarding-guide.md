# Developer Onboarding Guide

> Source: [Integration Team Onboarding Guide - Confluence](https://loyaltymethods.atlassian.net/wiki/spaces/rcxdev/pages/2277081163/Integration+Team+On+boarding+Guide)
>
> **Time Required:** 2-3 hours (varies with download speeds)
> **Prerequisites:** Company email (activated), local admin rights, Ubuntu 22.04+/macOS 12+/Windows 11 with WSL2
> **Help:** DevOps Team: rcx-devops-support@loyaltymethods.com

## Quick Reference Checklist

- [ ] GitHub account created and access requested
- [ ] VPN access obtained (DevOps VPN minimum)
- [ ] Java installed via SDKMAN
- [ ] Docker and Docker Compose installed
- [ ] AWS CLI configured
- [ ] Core repositories cloned
- [ ] ~/.bashrc configured with aliases
- [ ] First service built and running

---

## Phase 1: Account Setup

### Step 1: Create GitHub Account
1. Go to https://github.com/ and create account with company email
2. Username format: `<your-email-prefix>-loyaltymethods`

### Step 2: Request VPN Access
1. Email rcx-devops-support@loyaltymethods.com requesting DevOps VPN access
2. Refer to [Common Access Sheet](https://github.com/reactorcx/rcx-devops/wiki/Common-Access-Sheet) for client-specific VPN environments

---

## Phase 2: Software Installation

### Step 3: Install Java and Maven with SDKMAN

```bash
# Install SDKMAN
curl -s "https://get.sdkman.io" | bash
source "$HOME/.sdkman/bin/sdkman-init.sh"

# Install Java 21
sdk install java 21.0.9-tem

# Verify
java -version  # Expected: openjdk version "21.0.9"

# Install Maven
sdk install maven 3.9.9

# Verify
mvn -version
```

### Step 4: Install Docker

**Ubuntu:** Download `install-docker.sh` from the Confluence page, then:
```bash
chmod +x install-docker.sh && ./install-docker.sh
docker --version && docker compose version
docker run hello-world  # Test
```

**macOS:**
```bash
brew install --cask docker
open /Applications/Docker.app
```

### Step 5: Install and Configure AWS CLI

```bash
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip && sudo ./aws/install

# Create ~/.aws/credentials (get values from DevOps)
mkdir -p ~/.aws
# Add [default] and [profile docker-registry] sections
```

### Step 6: Install Lombok (for STS/Eclipse)
Follow guide at [projectlombok.org/setup](https://projectlombok.org/setup/)

---

## Phase 3: Repository Setup

### Step 7: Request Repository Access
Email DevOps requesting access to Java code repositories with your GitHub username.

### Essential Repositories (Clone First)

| # | Repository | Purpose |
|---|-----------|---------|
| 1 | rcx-devops | Docker configs, scripts, local setup |
| 2 | rle-api | Core RLE API service |
| 3 | rle-ui | RLE user interface |

### Reusable Libraries
- **rcx-data-model** - Shared data models
- **rcx-java-model** - Java model classes
- **rcx-client-java-sdk** - Java SDK for RCX APIs
- **rcx-api-security-common** - Security utilities
- **rcx-metrics-common** - Metrics and monitoring

### Client-Specific Repositories
Clone when assigned to a client project. See [Appendix A](https://loyaltymethods.atlassian.net/wiki/spaces/rcxdev/pages/2277081163/Integration+Team+On+boarding+Guide) on Confluence for the complete list.

---

## Phase 4: Environment Configuration

### Step 8: Configure ~/.bashrc

**Build Credentials:**
```bash
export NEXUS_REPO=rcx-snapshots
export NEXUS_USERNAME=dev
export NEXUS_PASSWORD=<get-from-devops>
export GIT_USERNAME=<your-github-username>
export GIT_PASSWORD=<your-github-personal-access-token>
```

**Docker Aliases:**
```bash
export DIR=/home/<hostname>/projects/rcx-devops/docker

alias comp='docker-compose -p rcx \
  -f $DIR/backend-multi.yml \
  -f $DIR/docker-compose-multi.yml \
  -f $DIR/elk.yml \
  -f $DIR/dev.yml \
  -f $DIR/java-adapters.yml \
  -f $DIR/java-dev.yml \
  -f $DIR/apache-airflow.yml \
  --project-directory $DIR/ --compatibility'

alias logs="comp logs -f --no-color --tail=250"
alias clearvols="docker volume rm \$(docker volume ls -qf dangling=true)"
```

**AWS ECR Login:**
```bash
alias regloginnew='aws ecr --profile docker-registry --region us-west-2 \
  get-login-password | docker login --username AWS \
  --password-stdin 254847454774.dkr.ecr.us-west-2.amazonaws.com'
```

Apply: `source ~/.bashrc`

---

## Phase 5: Build and Run

### Step 9: Configure Docker Volume Mounts
Edit `rcx-devops/docker/java-dev.yml` - update volume paths to your local project paths. **Always use absolute paths.**

### Step 10: Build and Run Your First Service

**Stay connected to DevOps VPN during Maven builds.**

```bash
cd /path/to/rcx-mgm-middleware

# Build
mvn clean install -s settings.xml   # BUILD SUCCESS expected

# Docker
comp build mgmmiddleware
comp up -d mgmmiddleware
logs mgmmiddleware                   # Ctrl+C to exit
```

---

## Troubleshooting

### Maven Build Failures
| Symptom | Solution |
|---------|----------|
| Could not resolve dependencies | Connect to DevOps VPN, verify ~/.m2/settings.xml |
| 401 Unauthorized from Nexus | Check NEXUS_USERNAME/NEXUS_PASSWORD in ~/.bashrc |
| Java version mismatch | Use `sdk use java <version>` |

### Docker Issues
| Symptom | Solution |
|---------|----------|
| Permission denied on docker.sock | `sudo usermod -aG docker $USER`, log out/in |
| Cannot pull from ECR | Run `regloginnew`, check AWS credentials |
| Container exits immediately | Check `logs <service>`, verify volume paths |
| No space left on device | `docker system prune -a` |

### VPN Issues
| Symptom | Solution |
|---------|----------|
| VPN connects but no network | Check DNS, disconnect other VPNs, enable IPv4 |
| Connection timeout | Verify credentials with DevOps, check firewall |
