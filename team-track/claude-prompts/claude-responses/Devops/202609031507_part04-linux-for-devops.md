# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 4 — LINUX FOR DEVOPS

Every command below assumes **Ubuntu 22.04/24.04 LTS**, the OS this entire documentation uses for Jenkins (Part 10), Docker (Part 5), and local Kubernetes (Part 18). DevOps engineers live in a Linux shell daily — this part builds the practical operating knowledge required to run and debug the infrastructure in the rest of this documentation.

---

### 1. Filesystem

**What it is / why it matters:** Linux organizes everything as a single tree rooted at `/` — understanding key directories is essential for locating logs, configs, and binaries when operating Jenkins/Docker/Kubernetes.

| Path | Purpose | DevOps relevance |
|---|---|---|
| `/etc` | System-wide configuration | `/etc/nginx/nginx.conf`, `/etc/docker/daemon.json` |
| `/var/log` | Log files | `/var/log/jenkins/jenkins.log`, `/var/log/syslog` |
| `/var/lib` | Persistent application state | `/var/lib/jenkins`, `/var/lib/docker` |
| `/opt` | Optional/third-party software | Often where manually-installed tools live |
| `/usr/local/bin` | User-installed executables | `kubectl`, `helm` binaries commonly placed here |
| `/home/<user>` | User's personal files | `~/.kube/config`, `~/.ssh/` |
| `/tmp` | Temporary files, cleared on reboot | Build scratch space |

**Practical commands:**
```bash
ls -la /etc/docker/                 # list Docker config, including hidden files
du -sh /var/lib/docker              # check how much disk Docker images/containers use
df -h                               # check overall disk usage per filesystem
tree -L 2 /opt/deployments          # view directory structure (2 levels deep)
```

---

### 2. Processes

**What it is:** Every running program is a process, identified by a unique PID (Process ID), with a parent process, resource usage, and a state (running, sleeping, zombie).

**Practical commands:**
```bash
ps aux                              # list ALL running processes
ps aux | grep java                  # find the Jenkins/Java process specifically
ps -ef --forest                     # show process tree (parent/child relationships)
kill -15 <PID>                      # gracefully terminate a process (SIGTERM)
kill -9 <PID>                       # force-kill a process (SIGKILL) — last resort
pgrep -f jenkins                    # find PID(s) by matching process name/args
pkill -f "node dist/index.js"       # kill by matching command line
```
**DevOps relevance:** Diagnosing a hung Jenkins agent or a Node.js process that won't respond starts with `ps aux | grep node` to find its PID.

---

### 3. Services & systemd

**What it is:** `systemd` is Ubuntu's init system and service manager — it starts, stops, restarts, and monitors long-running background services (Jenkins, Docker, PostgreSQL) defined as **unit files**.

**How it works internally:** Each service has a unit file at `/etc/systemd/system/<name>.service` (or `/lib/systemd/system/`) describing how to start it, its dependencies, and restart policy. `systemd` tracks each service's process group and can automatically restart it on crash.

**Practical commands:**
```bash
sudo systemctl status jenkins        # check if Jenkins is running, recent log lines
sudo systemctl start jenkins         # start Jenkins now
sudo systemctl stop jenkins          # stop Jenkins now
sudo systemctl restart jenkins       # stop then start
sudo systemctl enable jenkins        # start automatically on every boot
sudo systemctl disable jenkins       # don't start automatically on boot
sudo systemctl daemon-reload         # reload unit files after editing one
```
**Example unit file** (`/etc/systemd/system/node-order-service.service`) — relevant when running a Node app directly on a VM (Part 22's Azure VM scenario) rather than in a container:
```ini
[Unit]
Description=Node Order Service
After=network.target

[Service]
ExecStart=/usr/bin/node /opt/apps/node-order-service/dist/index.js
Restart=on-failure
User=nodeapp
Environment=NODE_ENV=production
Environment=PORT=4003

[Install]
WantedBy=multi-user.target
```

---

### 4. Users, Groups, Permissions

**What it is:** Linux is a multi-user OS; every file has an **owner user**, an **owner group**, and permission bits controlling read/write/execute access for owner/group/others.

**Practical commands:**
```bash
whoami                              # current user
id                                  # current user's UID, GID, and groups
sudo adduser jenkins                # create a new user (Jenkins install does this automatically)
sudo usermod -aG docker jenkins     # add jenkins user to the docker group (Part 10, step 19)
groups jenkins                      # list groups jenkins user belongs to
ls -l /var/lib/jenkins              # view owner/group/permissions of a file
```

**Permissions in detail:**
```text
-rwxr-xr--  1 jenkins jenkins  1024  Sep 3 12:00  deploy.sh
 │└┬┘└┬┘└┬┘
 │ │  │   └─ others: r-- (read only)
 │ │  └───── group:  r-x (read + execute)
 │ └──────── owner:  rwx (read + write + execute)
 └────────── file type (- = regular file, d = directory, l = symlink)
```

---

### 5. chmod & chown

**What it is:** `chmod` changes a file's permission bits; `chown` changes its owner (and optionally group).

**Practical commands:**
```bash
chmod +x deploy.sh                  # make a script executable
chmod 755 deploy.sh                 # rwxr-xr-x — owner full, group/others read+execute
chmod 600 ~/.ssh/id_ed25519         # SSH private keys MUST be 600 (owner read/write only) or SSH refuses to use them
sudo chown jenkins:jenkins /opt/deployments   # give ownership to the jenkins user/group
sudo chown -R jenkins:jenkins /opt/deployments  # recursively, for a whole directory tree
```
**DevOps relevance:** The single most common local-Jenkins setup failure is a "Permission denied" error during a deploy step — solved by `chown -R jenkins:jenkins` on the target directory (exactly the fix referenced in the earlier Jenkins setup conversation).

---

### 6. SSH

**What it is:** Secure Shell — an encrypted protocol for remote login and secure file transfer, and the standard mechanism Git and CI/CD systems use to authenticate to remote servers/repositories.

**Practical commands:**
```bash
ssh-keygen -t ed25519 -C "agadili@loyaltymethods.com"   # generate a new keypair
cat ~/.ssh/id_ed25519.pub                                # copy this into GitHub/GitLab or a server's authorized_keys
ssh -i ~/.ssh/id_ed25519 user@remote-server              # connect using a specific key
ssh-copy-id user@remote-server                           # copy your public key to a remote server's authorized_keys
scp deploy.sh user@remote-server:/opt/scripts/           # securely copy a file to a remote server
ssh user@remote-server "docker ps"                       # run a single remote command over SSH
```
**DevOps relevance:** Jenkins uses SSH credentials to check out private Git repos and to deploy to remote VMs (the "Publish Over SSH" plugin from Part 3 of the Jenkins setup).

---

### 7. Environment Variables & PATH

**What it is:** Environment variables are key-value pairs available to every process in a shell session, used to pass configuration (`DATABASE_URL`, `NODE_ENV`) without hardcoding it in source code. `PATH` is the special variable listing directories the shell searches for executables.

**Practical commands:**
```bash
echo $PATH                                    # show current PATH
export PATH=$PATH:/usr/local/bin/kubectl-dir  # add a directory to PATH for this session
export NODE_ENV=production                    # set a variable for this session
env                                            # list all environment variables
printenv DATABASE_URL                         # print one specific variable
which node                                    # show which PATH directory node resolves from
```
**Persisting variables** (add to `~/.bashrc` or `~/.profile`):
```bash
echo 'export PATH=$PATH:/opt/kubectl' >> ~/.bashrc
source ~/.bashrc
```
**DevOps relevance:** Every Docker container, Jenkins pipeline, and Kubernetes Pod uses environment variables as the primary way to inject per-environment configuration (Part 33) — e.g., `DATABASE_URL` differs between staging and production but the code never changes.

---

### 8. Ports & Networking

**What it is:** A port is a numbered endpoint (0-65535) on a network interface that a process binds to, letting multiple services share one IP address (e.g., Jenkins on `8080`, a Node API on `4003`, Postgres on `5432`).

**Practical commands:**
```bash
ss -tulnp                            # list all listening TCP/UDP ports and the owning process (modern replacement for netstat)
netstat -tulnp                       # older equivalent (may need: sudo apt install net-tools)
sudo lsof -i :8080                   # find exactly which process is using port 8080
curl -v telnet://localhost:5432      # quick manual check if a port is open and accepting connections
nc -zv localhost 4003                # netcat: check if a port is open (zero-I/O scan mode)
ip addr show                         # show network interfaces and their IP addresses
ping -c 4 google.com                 # check basic network connectivity
```
**DevOps relevance:** "Port already in use" is one of the most common local Docker/Jenkins errors — `sudo lsof -i :8080` immediately reveals what's already bound to the port Jenkins wants.

---

### 9. DNS

**What it is:** DNS (Domain Name System) resolves human-readable hostnames (`github.com`, `my-registry.local`) to IP addresses.

**Practical commands:**
```bash
nslookup github.com                  # basic DNS lookup
dig github.com                       # detailed DNS lookup (preferred by most DevOps engineers)
dig +short github.com                # just the resolved IP
cat /etc/resolv.conf                 # see which DNS servers this machine uses
cat /etc/hosts                       # manual hostname→IP overrides (useful for local testing)
```
**DevOps relevance:** Inside Kubernetes, every Service gets an automatic internal DNS name (`node-order-service.default.svc.cluster.local`, Part 17) — understanding DNS fundamentals is required to debug why one Pod can't reach another by name.

---

### 10. CPU, Memory, Disk

**What it is:** The core system resources every process (including Jenkins builds and Docker containers) competes for — DevOps engineers must monitor and diagnose exhaustion of any of these.

**Practical commands:**
```bash
top                                   # live view of CPU/memory usage per process
htop                                  # nicer, colorized, interactive version of top (install: sudo apt install htop)
free -h                               # memory usage summary (used/free/available), human-readable
df -h                                 # disk usage per mounted filesystem
du -sh /var/lib/docker/*              # disk usage breakdown of Docker's storage subdirectories
nproc                                 # number of CPU cores available
vmstat 2 5                            # system performance snapshot every 2s, 5 times
iostat -x 2                           # disk I/O statistics (may need: sudo apt install sysstat)
```
**DevOps relevance:** A Kubernetes Pod stuck in `Pending` (Part 28) is very often explained by `free -h`/`top` on the node showing insufficient memory to schedule it.

---

### 11. Logs

**What it is:** Records of system and application events, primarily managed by `systemd`'s **journald** on modern Ubuntu, plus traditional flat files in `/var/log`.

**Practical commands:**
```bash
journalctl -u jenkins                 # all systemd journal logs for the jenkins service
journalctl -u jenkins -f              # follow (tail -f equivalent) jenkins logs live
journalctl -u jenkins --since "1 hour ago"
journalctl -p err -b                  # only error-level+ logs since last boot
sudo tail -f /var/log/jenkins/jenkins.log
sudo tail -f /var/log/syslog          # general system log
sudo cat /var/log/auth.log | grep "Failed password"   # check for failed SSH login attempts
```

---

### 12. cron

**What it is:** A time-based job scheduler for running commands/scripts automatically on a recurring schedule.

**How it works internally:** A crontab file lists lines of `minute hour day month weekday command`; `cron` (running as a daemon) wakes up every minute and executes any line whose schedule matches the current time.

**Practical commands:**
```bash
crontab -e                            # edit the current user's crontab
crontab -l                            # list current user's cron jobs
sudo crontab -e -u jenkins            # edit jenkins user's crontab
```
**Example entries:**
```cron
# Backup the local Docker registry data every day at 2 AM
0 2 * * * /opt/scripts/backup-registry.sh >> /var/log/registry-backup.log 2>&1

# Clean up dangling Docker images every Sunday at 3 AM
0 3 * * 0 docker image prune -f
```
**DevOps relevance:** Jenkins' own "Poll SCM" trigger (Part 10) uses cron-syntax expressions (e.g. `H/5 * * * *`) even though it isn't literally the system cron daemon.

---

### 13. Shell Scripting & Bash

**What it is:** Bash scripts automate multi-step command sequences — the backbone of deploy scripts, Jenkins pipeline `sh` steps, and entrypoint scripts inside Docker images.

**Practical example (`deploy.sh`, used in a Jenkins pipeline's Deploy stage):**
```bash
#!/bin/bash
set -euo pipefail   # exit on error, undefined variable, or failed pipe — always use this in production scripts

APP_NAME="node-order-service"
IMAGE_TAG="${1:?Usage: ./deploy.sh <image-tag>}"   # require an argument, fail with a clear message if missing

echo "Deploying $APP_NAME:$IMAGE_TAG"

if docker ps -a --format '{{.Names}}' | grep -q "^${APP_NAME}$"; then
  echo "Stopping existing container..."
  docker stop "$APP_NAME"
  docker rm "$APP_NAME"
fi

docker run -d --name "$APP_NAME" -p 4003:4003 "localhost:5000/${APP_NAME}:${IMAGE_TAG}"

echo "Waiting for health check..."
for i in {1..10}; do
  if curl -sf http://localhost:4003/healthz > /dev/null; then
    echo "Deployment successful."
    exit 0
  fi
  sleep 2
done

echo "Health check failed after 20s — deployment FAILED."
exit 1
```
**Explained:** `set -euo pipefail` is the single most important line in any production Bash script — without it, a failed command mid-script is silently ignored and the script continues in a broken state.

---

### 14. curl & wget

**What they are:** Command-line tools for making HTTP requests — `curl` is more feature-rich and scriptable; `wget` is simpler and better suited for downloading files.

**Practical commands:**
```bash
curl http://localhost:4003/healthz                          # simple GET request
curl -X POST -H "Content-Type: application/json" \
  -d '{"name":"test"}' http://localhost:4003/api/orders     # POST with JSON body
curl -I https://github.com                                  # HEAD request, just show response headers
curl -sf http://localhost:8080/login -o /dev/null           # -s silent, -f fail on HTTP error, useful in health-check scripts
curl -fsSL https://get.docker.com | sh                       # common "download and pipe to shell" install pattern (verify scripts before doing this in production!)
wget https://github.com/kubernetes-sigs/kind/releases/download/v0.23.0/kind-linux-amd64
```

---

### 15. grep, awk, sed, find

**What they are:** The core Unix text-processing toolkit — searching (`grep`), field-based processing (`awk`), stream editing (`sed`), and file searching (`find`).

**Practical commands:**
```bash
# grep — search text
grep "ERROR" /var/log/jenkins/jenkins.log            # find lines containing "ERROR"
grep -r "TODO" ./src                                 # recursively search source code
grep -c "404" access.log                             # count matching lines
docker logs node-order-service 2>&1 | grep -i "error" # filter live container logs for errors

# awk — extract/process columns
ps aux | awk '{print $2, $11}'                       # print PID and command name columns
awk -F',' '{print $1}' data.csv                      # print first column of a CSV
docker stats --no-stream | awk '{print $1, $3}'      # container name + CPU%

# sed — find and replace in a stream/file
sed 's/localhost/production.example.com/' config.yaml       # replace on the fly (prints to stdout)
sed -i 's/DEBUG=true/DEBUG=false/' .env                      # -i edits the file in place

# find — locate files
find /var/log -name "*.log" -mtime +30                # log files older than 30 days
find . -name "node_modules" -type d -prune            # find node_modules dirs (useful before archiving a repo)
find /opt/deployments -name "*.log" -mtime +7 -delete  # delete logs older than 7 days (used in cleanup cron jobs)
```

---

### 16. ps, top, htop

*(ps and top covered in section 2/10 above.)* **htop** deserves separate mention as the DevOps engineer's daily-driver process monitor: an interactive, scrollable, color-coded view showing per-core CPU bars, memory/swap usage, and a searchable/killable process tree — install with `sudo apt install htop`, launch with `htop`, press `F9` to kill a selected process, `F4` to filter.

---

### 17. netstat, ss, lsof

*(netstat and ss covered in section 8 above.)* **lsof** ("list open files" — in Linux, sockets and devices are also "files") is the tool of choice for answering "what process is holding this specific port/file open":
```bash
sudo lsof -i :5000                    # what's using port 5000 (the local Docker registry)?
sudo lsof -i -P -n | grep LISTEN      # all listening ports on the machine, with process names
lsof /var/lib/jenkins/jenkins.log     # what process has this specific file open?
```

---

### 18. systemctl & journalctl

*(Both fully covered in sections 3 and 11 above.)* One additional practical combination frequently used together when debugging a service that won't start:
```bash
sudo systemctl status docker          # quick health check + last few log lines
sudo journalctl -u docker -n 100 --no-pager   # last 100 full log lines, no pager, for scripting/copy-paste into a bug report
```

---

## Command Quick-Reference Table

| Task | Command |
|---|---|
| Check if a service is running | `systemctl status <service>` |
| Restart a service | `sudo systemctl restart <service>` |
| Find what's using a port | `sudo lsof -i :<port>` or `ss -tulnp \| grep <port>` |
| Tail logs live | `journalctl -u <service> -f` or `tail -f <file>` |
| Check disk space | `df -h` |
| Check memory | `free -h` |
| Check CPU/process usage | `htop` |
| Fix permission errors | `sudo chown -R <user>:<group> <path>` |
| Make a script executable | `chmod +x script.sh` |
| Search logs for errors | `grep -i error <logfile>` |
| Check network connectivity | `ping`, `curl -v`, `nc -zv` |
| Schedule a recurring job | `crontab -e` |

---

```text
COMPLETED:
Part 4 — Linux for DevOps

NEXT:
Part 5 — Docker from Zero to Advanced
```

Say **CONTINUE** to generate Part 5.
