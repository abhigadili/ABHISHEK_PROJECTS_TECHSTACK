# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 5 — DOCKER FROM ZERO TO ADVANCED

This part teaches Docker completely — every named concept gets a full explanation (what it is, why it exists, how it works internally, a real-world example, a React/Node.js example, and where it fits in the lifecycle), not just a definition. This is the deepest, most foundational part before we actually Dockerize the real applications in Parts 6-8.

---

### 1. What is Docker?

**What it is:** Docker is a platform for building, distributing, and running applications inside **containers** — isolated, lightweight, portable units that package an application with everything it needs to run.

**Why it exists / problem it solves:** Before Docker, "portable" software meant either a heavyweight virtual machine image (slow, huge, expensive) or a fragile list of manual setup instructions ("install Node 20, then Postgres 15, then set these 6 environment variables..."). Docker made "package once, run anywhere identically" practical and fast.

**How it works internally:** Docker is a client-server application. The `docker` CLI (client) sends commands over a REST API/Unix socket (`/var/run/docker.sock`) to the **Docker daemon** (`dockerd`), which does the actual work of building images and running containers using low-level Linux kernel primitives (namespaces, cgroups — see topic 4).

**Real-world example:** A data science team distributes a Docker image containing Python, exact library versions (`numpy==1.26.0`, `pandas==2.1.0`), and their model code — any teammate runs `docker run` and gets byte-identical behavior, regardless of what's installed on their own laptop.

**React/Node.js example:** `node-order-service:2.4.1` is a single Docker image containing Node.js 20, the exact npm dependencies from `package-lock.json`, and the compiled application — it runs identically on a developer's MacBook, the Jenkins build agent, and a production Kubernetes node.

**Where it fits in the lifecycle:** Docker sits at the "Docker Build → Docker Image → Container Registry" stages of the Part 2 lifecycle — the packaging mechanism that makes everything downstream (Kubernetes, cloud deployment) possible.

---

### 2. Why Containers?

**What it is:** Containers solve the specific problem of running software **consistently and efficiently**, isolated from other software on the same machine, without the overhead of a full virtual machine per application.

**Why it exists / problem it solves:** "Works on my machine" (Part 1, topic 3) plus the cost/waste of dedicating a full VM to every small service. Containers give isolation and portability at a fraction of the resource cost.

**How it works internally:** A container isolates a process's view of the system (its own filesystem, network stack, process list) while still sharing the host's Linux kernel — this sharing is exactly what makes containers so much lighter than VMs (see the comparison in topic 3).

**Real-world example:** A single physical/cloud server can run 50+ Docker containers comfortably, but might only run 5-8 full VMs with the same hardware, because each VM needs its own complete guest OS kernel and memory footprint.

**React/Node.js example:** Running `react-portal`, `react-admin`, `node-auth-service`, and `node-user-service` all as containers on one developer laptop (via Docker Compose, Part 8) uses a fraction of the RAM that four separate VMs would require — practical for local development.

**Where it fits in the lifecycle:** Containers are the *unit of deployment* for every stage from "Docker Build" through "Production" in the Part 2 lifecycle.

---

### 3. VM vs Container

**What it is:** A direct architectural comparison between two different virtualization approaches.

```text
VIRTUAL MACHINES                          CONTAINERS
┌─────────┐ ┌─────────┐ ┌─────────┐      ┌─────────┐ ┌─────────┐ ┌─────────┐
│  App A  │ │  App B  │ │  App C  │      │  App A  │ │  App B  │ │  App C  │
├─────────┤ ├─────────┤ ├─────────┤      ├─────────┤ ├─────────┤ ├─────────┤
│ Bins/Libs│ │Bins/Libs│ │Bins/Libs│      │Bins/Libs│ │Bins/Libs│ │Bins/Libs│
├─────────┤ ├─────────┤ ├─────────┤      └─────────┘ └─────────┘ └─────────┘
│Guest OS │ │Guest OS │ │Guest OS │      ┌───────────────────────────────┐
├─────────┴─┴─────────┴─┴─────────┤      │      Docker Engine            │
│         Hypervisor              │      ├───────────────────────────────┤
├──────────────────────────────────┤      │       Host OS (shared kernel) │
│           Host OS               │      ├───────────────────────────────┤
├──────────────────────────────────┤      │          Hardware             │
│           Hardware              │      └───────────────────────────────┘
└──────────────────────────────────┘
```

**Why it exists / problem it solves:** Understanding this distinction is essential to know *why* Docker is fast to start (seconds vs. minutes for a VM) and lightweight (megabytes of overhead vs. gigabytes).

**How it works internally:** A VM virtualizes hardware — each VM boots its own complete kernel and OS. A container virtualizes only the **operating system's process view** — all containers on a host literally share one running kernel, isolated from each other via namespaces/cgroups (topic 4), not via separate kernels.

| Aspect | Virtual Machine | Container |
|---|---|---|
| Boot time | Minutes | Milliseconds to seconds |
| Size | Gigabytes | Megabytes |
| Isolation | Full (separate kernel) | Process-level (shared kernel) |
| Density per host | Low (5-10s) | High (dozens to hundreds) |
| Use case | Different OS needed, strongest isolation | Microservices, CI/CD, fast scaling |

**Real-world example:** Cloud providers use VMs (EC2, Azure VMs) as the underlying host, then run many Docker containers *inside* each VM — combining VM-level security boundaries between customers with container-level efficiency within one customer's workloads.

**React/Node.js example:** Running 4 Node.js microservices as 4 VMs might require 4 × 2GB RAM = 8GB just for OS overhead; as 4 Docker containers, they might share a single 2GB-overhead host kernel, using far less total memory for the same workload.

**Where it fits in the lifecycle:** This distinction justifies *why* the entire rest of this documentation containerizes applications rather than deploying to dedicated VMs per service.

---

### 4. Docker Architecture

**What it is:** The overall system of components that together implement Docker: the CLI, the daemon, images, containers, registries, and the underlying kernel features.

**How it works internally (full architecture diagram):**
```text
┌──────────────┐        REST API over        ┌──────────────────────────┐
│  Docker CLI   │ ──── Unix socket/TCP ─────▶ │      Docker Daemon        │
│ (docker build,│                              │        (dockerd)         │
│  docker run)  │ ◀──────── responses ──────── │                          │
└──────────────┘                              │  ┌────────────────────┐  │
                                                │  │   containerd        │  │
                                                │  │ (container lifecycle)│  │
                                                │  └─────────┬──────────┘  │
                                                │            │             │
                                                │  ┌─────────▼──────────┐  │
                                                │  │      runc            │  │
                                                │  │ (creates namespaces, │  │
                                                │  │  cgroups per OCI spec)│  │
                                                │  └────────────────────┘  │
                                                └──────────────────────────┘
                                                            │
                                                  ┌─────────▼─────────┐
                                                  │   Linux Kernel      │
                                                  │ (namespaces, cgroups,│
                                                  │  OverlayFS)          │
                                                  └────────────────────┘
```
Docker delegates actual container creation to **containerd** (a separate daemon, donated to the CNCF), which in turn calls **runc** (the low-level OCI-compliant runtime) to actually create the namespaces/cgroups for each container. This layered design is why other tools (Kubernetes via containerd directly, Podman) can reuse the same underlying runtime without needing the full Docker daemon.

**Real-world example:** Kubernetes nodes today typically run `containerd` directly (not the full Docker daemon) as their **container runtime**, per the Container Runtime Interface (CRI) — a direct consequence of this layered architecture.

**Where it fits in the lifecycle:** This architecture is invisible during normal use but explains behaviors like why `docker build` and `docker run` can both be in-flight simultaneously (the daemon multiplexes many client requests).

---

### 5. Docker Engine

**What it is:** "Docker Engine" is the umbrella name for the client-server application as a whole — the CLI, the API, and the daemon together.

**Why it exists / problem it solves:** Provides one term for "the thing you install" (via `apt install docker-ce` or Docker Desktop) that bundles all the pieces needed to build and run containers on a single host.

**How it works internally:** Installing Docker Engine on Ubuntu installs: the `docker` CLI binary, the `dockerd` daemon (run as a systemd service — connects directly to Part 4's systemd knowledge), and `containerd`/`runc` as dependencies.

**Real-world example:** `sudo systemctl status docker` (Part 4) shows the Docker Engine's daemon process status — exactly the same systemd mechanism used for Jenkins.

**React/Node.js example:** The Jenkins build agent that builds `node-order-service`'s Docker image must have Docker Engine installed locally (Part 10, step 18) — Jenkins itself doesn't build images; it shells out to the Docker Engine's CLI/API on the same machine.

**Where it fits in the lifecycle:** Docker Engine must be present on every machine that needs to build or run images: developer laptops, Jenkins agents, and (in simple VM-based deployments) production servers.

---

### 6. Docker CLI

**What it is:** The `docker` command-line tool — the primary interface humans and scripts use to interact with Docker.

**How it works internally:** Every `docker` subcommand translates to an HTTP request against the Docker daemon's REST API (e.g., `docker run` → `POST /containers/create` then `POST /containers/{id}/start`).

**Practical commands (the essentials used throughout this documentation):**
```bash
docker version                       # client and daemon version info
docker info                          # daemon-wide info: containers, images, storage driver
docker build -t myapp:1.0 .          # build an image from a Dockerfile in the current directory
docker images                        # list local images
docker run -d -p 3000:3000 myapp:1.0 # run a container in detached mode, mapping a port
docker ps                            # list running containers
docker ps -a                         # list ALL containers, including stopped ones
docker stop <container>              # gracefully stop a running container
docker rm <container>                # remove a stopped container
docker rmi myapp:1.0                 # remove an image
docker exec -it <container> sh       # get an interactive shell inside a running container
docker logs -f <container>           # follow a container's logs
docker inspect <container>           # full JSON metadata about a container/image
```

**Where it fits in the lifecycle:** The CLI is what both developers (locally) and Jenkins (in pipeline `sh` steps, Part 11) use to drive every Docker-related stage of the Part 2 lifecycle.

---

### 7. Docker Daemon

**What it is:** `dockerd` — the persistent background process that does the actual work: building images, managing containers, networks, and volumes.

**Why it exists / problem it solves:** Separating the daemon from the CLI allows the CLI to be run remotely (`docker -H tcp://remote-host:2375 ps`), and allows multiple clients/tools to share one daemon's state.

**How it works internally:** Listens on a Unix socket (`/var/run/docker.sock` by default — this is the exact socket Jenkins needs mounted/accessible to run `docker` commands from inside a Jenkins container, Part 10) or optionally a TCP port. Maintains all image/container/network/volume state on disk under `/var/lib/docker`.

**Real-world example:** `sudo systemctl restart docker` restarts the daemon — all running containers are typically stopped in the process (unless `live-restore` is configured), demonstrating the daemon's central role.

**React/Node.js example:** When Jenkins runs `docker build -t node-order-service .` as a pipeline step, it's the Jenkins agent's local Docker daemon that receives and executes this request — which is precisely why Jenkins needs Docker Engine installed on the same machine (or access to a remote daemon).

**Where it fits in the lifecycle:** Every Docker-related stage of Part 2 ultimately routes through this one component.

---

### 8. Docker Image

**What it is:** An image is a read-only, immutable template containing an application's filesystem and metadata (entry point, exposed ports, environment defaults) — the "class" from which containers (the "instances") are created.

**Why it exists / problem it solves:** Provides a versioned, shareable, reproducible artifact — the exact same image can be pulled and run identically on any machine with Docker installed, any number of times.

**How it works internally:** An image is composed of a stack of read-only **layers** (topic 13) plus a JSON manifest describing the layer order and image configuration (default command, exposed ports, environment variables). Images are identified by a content-addressable SHA256 digest, and conventionally tagged with human-readable names.

**Real-world example:** `node:20-alpine` on Docker Hub is a widely-used base image — millions of other images (including this documentation's `node-order-service` image) build `FROM` it.

**React/Node.js example:** `localhost:5000/node-order-service:2.4.1` is an image — it exists once, stored in the registry, and can be pulled onto any number of Kubernetes nodes to create running containers from it.

**Where it fits in the lifecycle:** The direct output of the "Docker Build" stage and the artifact stored in "Container Registry" in Part 2.

---

### 9. Docker Container

**What it is:** A container is a running (or stopped) **instance** of an image — the image's filesystem plus a thin writable layer on top, plus an isolated process running inside it.

**Why it exists / problem it solves:** The image alone doesn't do anything — a container is the actual execution: a live, isolated process with its own filesystem view, network interface, and resource limits, created from the image's static template.

**How it works internally:** `docker run` performs, in order: (1) create a new writable layer on top of the image's read-only layers, (2) create new namespaces (isolated view of processes, network, filesystem mounts) and cgroups (resource limits) for the container, (3) start the image's configured entry point process inside that isolated environment.

**Real-world example:** You can run `docker run node:20-alpine` a hundred times, getting 100 independent containers, all sharing the exact same underlying read-only `node:20-alpine` image layers (saving huge amounts of disk space) but each with its own separate writable layer and process.

**React/Node.js example:** `docker run -d --name order-service-1 -p 4003:4003 node-order-service:2.4.1` creates one running container from the image; a developer testing locally might also run `docker run -d --name order-service-2 -p 4004:4003 node-order-service:2.4.1` — a second, independent container from the same image, on a different host port.

**Where it fits in the lifecycle:** The literal running unit that exists during the "Deployment" through "Production" stages of Part 2.

---

### 10. Docker Registry

**What it is:** A registry is a storage and distribution system for Docker images — a server that images are pushed to and pulled from, identified by name and tag.

**Why it exists / problem it solves:** Solves "how does the image built on the Jenkins agent get to the production Kubernetes cluster?" — without a registry, you'd have to manually copy image files between every machine.

**How it works internally:** A registry exposes a well-defined HTTP API (the Docker/OCI Distribution Specification) supporting pushing/pulling image manifests and layers, with layer-level deduplication (a layer already present isn't re-uploaded/re-downloaded).

**Real-world example:** Docker Hub, Azure Container Registry (Part 22), Amazon ECR (Part 24), and this documentation's own **local registry at `localhost:5000`** (Part 12) are all implementations of this same registry API.

**React/Node.js example:**
```bash
docker push localhost:5000/node-order-service:2.4.1
# On any other machine that can reach localhost:5000:
docker pull localhost:5000/node-order-service:2.4.1
```

**Where it fits in the lifecycle:** The "Container Registry" stage of Part 2 — the handoff point between CI (which builds) and CD (which deploys).

---

### 11. Docker Hub

**What it is:** Docker's own official, public, hosted registry — the default registry `docker pull`/`docker push` uses when no other registry host is specified.

**Why it exists / problem it solves:** Provides a free, default, well-known location for official base images (`node`, `nginx`, `postgres`) and for open-source/public projects to distribute images without hosting their own registry.

**How it works internally:** `docker pull node:20-alpine` implicitly means `docker pull docker.io/library/node:20-alpine` — Docker Hub is simply the default registry host when none is prefixed.

**Real-world example:** Every base image used throughout this documentation (`node:20-alpine`, `nginx:alpine`, `postgres:16`) is pulled from Docker Hub by default.

**React/Node.js example:** The first line of `node-order-service`'s Dockerfile, `FROM node:20-alpine`, silently pulls from Docker Hub — this documentation's own built images, however, are pushed to a **private, local registry** (`localhost:5000`), not Docker Hub, keeping internal application images private.

**Where it fits in the lifecycle:** A source (not a destination) for most of this documentation's base images; Part 16 explains when a private registry vs. Docker Hub is appropriate.

---

### 12. Dockerfile

**What it is:** A text file containing a sequence of instructions describing how to build a Docker image, step by step.

**Why it exists / problem it solves:** Makes image construction **declarative, versioned, and repeatable** — the Dockerfile itself is committed to Git alongside the application code, so the exact build recipe has full history and code review, just like application logic.

**How it works internally:** Each instruction (`FROM`, `RUN`, `COPY`, `CMD`, etc.) creates a new image layer (topic 13) on top of the previous one, executed strictly top-to-bottom.

**Minimal example (fully built out in Part 7):**
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY dist/ ./dist/
EXPOSE 4003
CMD ["node", "dist/index.js"]
```

**Key instructions explained:**
| Instruction | Purpose |
|---|---|
| `FROM` | Sets the base image to build on top of |
| `WORKDIR` | Sets the working directory for subsequent instructions |
| `COPY` | Copies files from the build context into the image |
| `RUN` | Executes a command at build time (creates a new layer) |
| `CMD` | The default command run when a container starts (can be overridden at `docker run`) |
| `ENTRYPOINT` | Like `CMD`, but not easily overridden — often combined with `CMD` for default arguments |
| `EXPOSE` | Documents which port the container listens on (metadata only — doesn't actually publish it) |
| `ENV` | Sets a default environment variable baked into the image |
| `ARG` | Defines a build-time-only variable (not present in the final running container) |
| `USER` | Sets the user the container process runs as (non-root, for security — Part 7) |
| `HEALTHCHECK` | Defines how Docker itself checks if the container is healthy |

**Where it fits in the lifecycle:** The literal input to the "Docker Build" stage of Part 2 — Parts 6-7 build complete, production-grade Dockerfiles for `react-portal` and `node-order-service`.

---

### 13. Docker Layers

**What it is:** Each instruction in a Dockerfile that modifies the filesystem (`RUN`, `COPY`, `ADD`) produces a new, immutable, read-only **layer** — a diff of filesystem changes from the previous layer.

**Why it exists / problem it solves:** Layers enable **sharing and caching**: if two images both start `FROM node:20-alpine`, they physically share that layer's data on disk (and over the network when pulling) — it's stored/transferred only once.

**How it works internally:** Layers are stacked using a **union filesystem** (OverlayFS on modern Linux) — each layer contributes its file changes, and the union filesystem presents them as one merged view to the running container, with the topmost (writable) layer catching any runtime changes.

```text
Layer 4 (writable, container-specific): runtime file changes
Layer 3 (RUN npm ci): node_modules/
Layer 2 (COPY package*.json): package.json, package-lock.json
Layer 1 (FROM node:20-alpine): base OS + Node.js runtime
```

**Real-world example:** Pulling 5 different Node.js application images that all use `FROM node:20-alpine` only downloads that shared base layer **once** — subsequent pulls of other `node:20-alpine`-based images reuse it instantly from the local cache.

**React/Node.js example:** `node-order-service` and `node-user-service`, both built `FROM node:20-alpine`, share that identical base layer on any machine that has pulled/built both — only their distinct `COPY dist/` layers differ.

**Where it fits in the lifecycle:** The mechanism underlying both image storage efficiency in the registry and build speed via caching (next topic).

---

### 14. Image Caching

**What it is:** When rebuilding an image, Docker reuses any previously-built layer whose instruction **and all its inputs** are unchanged, skipping re-execution of that step entirely.

**Why it exists / problem it solves:** Without caching, every `docker build` would reinstall every dependency and recompile everything from scratch — extremely slow for CI pipelines run on every commit.

**How it works internally:** Docker checks, layer by layer from the top of the Dockerfile down, whether the instruction text is identical to a previous build AND (for `COPY`/`ADD`) whether the copied files' checksums are unchanged. The moment one layer's cache is invalidated, **every subsequent layer must be rebuilt too** — this is why Dockerfile instruction *order* matters enormously.

**Real-world example / anti-pattern:**
```dockerfile
# BAD — invalidates the npm ci cache on EVERY code change, since source code changes constantly
COPY . .
RUN npm ci
```
```dockerfile
# GOOD — package.json changes far less often than source code, so npm ci is cached across most builds
COPY package*.json ./
RUN npm ci
COPY . .
```

**React/Node.js example:** With the "GOOD" ordering above, changing `pricing.ts` in `node-order-service` and rebuilding only re-executes `COPY . .` and everything after it — the expensive `npm ci` layer (which can take 30-60+ seconds) is reused unchanged from cache, cutting typical CI build times dramatically.

**Where it fits in the lifecycle:** Directly determines the speed of the "Docker Build" stage in every CI run in Part 2 — a well-ordered Dockerfile is one of the highest-leverage CI performance optimizations available.

---

### 15. Container Lifecycle

**What it is:** The set of states a container moves through from creation to removal, and the commands that transition between them.

**How it works internally (state diagram):**
```text
docker create ──▶ [Created] ──docker start──▶ [Running] ──docker stop──▶ [Stopped/Exited]
                                    │                                          │
                              docker pause                                docker rm
                                    ▼                                          ▼
                               [Paused] ──docker unpause──▶ [Running]     [Removed]
```
`docker run` is simply shorthand for `docker create` + `docker start` in one command. A container can also exit on its own (its main process finishes or crashes) without an explicit `docker stop`.

**Practical commands:**
```bash
docker create --name test-app node-order-service:2.4.1   # create, but don't start
docker start test-app                                      # start it
docker pause test-app                                      # freeze all processes in the container
docker unpause test-app                                    # resume
docker stop test-app                                        # graceful stop (sends SIGTERM, waits, then SIGKILL)
docker kill test-app                                         # immediate stop (SIGKILL right away)
docker restart test-app                                      # stop then start
docker rm test-app                                            # remove a stopped container
docker rm -f test-app                                         # force remove (stops first if running)
```

**React/Node.js example:** A Jenkins deploy stage (Part 11) runs: stop the old `node-order-service` container → remove it → run a new one from the freshly-pushed image — an explicit walk through this exact lifecycle, scripted.

**Where it fits in the lifecycle:** Underlies the "Deployment" stage of Part 2 whenever deploying directly via Docker (rather than Kubernetes, which manages this lifecycle automatically).

---

### 16. Volumes

**What it is:** A volume is Docker-managed persistent storage that exists **outside** any single container's writable layer, so data survives container removal and can be shared between containers.

**Why it exists / problem it solves:** A container's writable layer is deleted when the container is removed — for anything that must persist (a database's data files), a volume decouples storage lifetime from container lifetime.

**How it works internally:** Docker creates and manages volumes under `/var/lib/docker/volumes/<name>/_data` on the host; a container mounts a volume at a specified path inside its filesystem, and any writes there go to that host-managed directory instead of the container's disposable layer.

**Practical commands:**
```bash
docker volume create postgres-data
docker run -d --name orders-db -v postgres-data:/var/lib/postgresql/data postgres:16
docker volume ls
docker volume inspect postgres-data
docker volume rm postgres-data          # only works if no container is using it
```

**React/Node.js example:** In `docker-compose.yml` for the multi-service setup (Part 8), the Postgres container backing `node-order-service` uses a named volume `orders-db-data:/var/lib/postgresql/data` — restarting or recreating the Postgres container never loses data, since it lives in the volume, not the container.

**Where it fits in the lifecycle:** Essential for any stateful component (databases, Part 34) running as a container — application containers themselves (Node.js/React) are typically stateless and don't need volumes for their own data.

---

### 17. Bind Mounts

**What it is:** A bind mount maps a specific path on the **host machine's** filesystem directly into a container — unlike a volume, which Docker manages internally, a bind mount points at a path you choose, anywhere on the host.

**Why it exists / problem it solves:** Enables live development workflows: edit source code on the host with your normal editor, and see changes reflected instantly inside a running container, without rebuilding the image.

**How it works internally:** The container's mount namespace is configured so the specified host path and container path refer to the same underlying inode — writes from either side are immediately visible to the other, with no copying.

**Practical commands:**
```bash
docker run -d -p 4003:4003 \
  -v $(pwd)/src:/app/src \
  node-order-service:dev
```

**React/Node.js example (development Dockerfile, full version in Part 7):**
```yaml
# docker-compose.yml (development)
services:
  node-order-service:
    build: ./node-order-service
    volumes:
      - ./node-order-service/src:/app/src   # bind mount — edit locally, see changes live via nodemon
    ports:
      - "4003:4003"
```
A developer edits `pricing.ts` in VS Code; `nodemon` running inside the container (watching `/app/src`) detects the change via the bind mount and restarts the Node process automatically — no `docker build` needed during active development.

**Where it fits in the lifecycle:** A **Development-only** technique (Stage 2, "Local Development," of Part 2) — production images never use bind mounts; they contain a fully-built, immutable copy of the code (Part 6-7 explain this distinction in depth).

---

### 18. Networks

**What it is:** Docker networking allows containers to communicate with each other and with the outside world, using virtual network interfaces and Docker-managed bridges.

**Why it exists / problem it solves:** Containers need isolated-but-connectable networking — isolated so a container's ports aren't automatically exposed to everything, connectable so related containers (an API and its database) can reach each other by name.

**How it works internally:** Docker creates a virtual bridge (`docker0` by default, or a custom bridge network) on the host; each container gets a virtual network interface connected to that bridge, with its own internal IP. Containers on the same **user-defined** network can resolve each other by container name via Docker's built-in embedded DNS server — the default bridge network does *not* support this name resolution, which is why user-defined networks are always preferred.

**Practical commands:**
```bash
docker network create app-network
docker run -d --name orders-db --network app-network postgres:16
docker run -d --name node-order-service --network app-network node-order-service:2.4.1
# node-order-service can now reach the database at hostname "orders-db", no IP address needed
docker network ls
docker network inspect app-network
```

**React/Node.js example:** In `docker-compose.yml` (Part 8), all services are automatically placed on one shared, user-defined network — `node-order-service`'s code connects to its database using `DATABASE_URL=postgres://user:pass@orders-db:5432/orders`, where `orders-db` is resolved via Docker's embedded DNS to the correct container's internal IP.

**Where it fits in the lifecycle:** The mechanism enabling "How services communicate" in Part 8's multi-application architecture.

---

### 19. Ports

**What it is:** Port publishing maps a port inside a container's isolated network namespace to a port on the host machine, making the containerized service reachable from outside Docker's internal network.

**Why it exists / problem it solves:** A container's internal port (e.g., Node.js listening on `4003`) is, by default, only reachable from other containers on the same Docker network — publishing a port explicitly opens a path from the host (and, depending on firewall rules, the outside world) into the container.

**How it works internally:** `-p 8080:4003` configures the Docker daemon to set up a `iptables` NAT rule (on Linux) forwarding traffic arriving at the host's port `8080` into the container's port `4003`.

**Practical commands:**
```bash
docker run -d -p 4003:4003 node-order-service:2.4.1        # host port 4003 → container port 4003
docker run -d -p 4004:4003 node-order-service:2.4.1        # host port 4004 → container port 4003 (run 2 instances side by side)
docker run -d -p 127.0.0.1:4003:4003 node-order-service:2.4.1  # only reachable from localhost, not the network
docker port node-order-service                               # show current port mappings for a running container
```

**React/Node.js example:** `react-portal`'s Nginx-based production container (Part 6) exposes port `80` internally; running it with `-p 8081:80` makes it reachable at `http://localhost:8081` on the host, while the container itself is unaware of that host-side port number.

**Where it fits in the lifecycle:** Determines exactly how traffic reaches a containerized application in both local Docker Compose setups (Part 8) and — conceptually, translated into Kubernetes Service/Ingress terms — in production (Part 17-18).

---

### 20. Environment Variables (in Docker)

**What it is:** Environment variables injected into a container at run time, used to configure application behavior without rebuilding the image.

**Why it exists / problem it solves:** The exact same immutable image must run correctly in Development, Staging, and Production, each needing different configuration (database URLs, feature flags) — environment variables are the standard way to inject this per-environment difference (Part 33).

**How it works internally:** Values passed via `-e`/`--env`/`--env-file` are stored in the container's process environment (visible via `/proc/1/environ` inside the container, or `process.env` in Node.js) — set at container start, not baked into the image layers.

**Practical commands:**
```bash
docker run -e NODE_ENV=production -e PORT=4003 node-order-service:2.4.1
docker run --env-file .env.production node-order-service:2.4.1
docker exec node-order-service env             # inspect a running container's actual environment
```
**`.env.production` example:**
```env
NODE_ENV=production
PORT=4003
DATABASE_URL=postgres://user:pass@prod-db-host:5432/orders
LOG_LEVEL=info
```

**React/Node.js example:** `node-order-service`'s code reads `process.env.DATABASE_URL` — the exact same Docker image is run in staging with one `.env.staging` file and in production with a different `.env.production` file, with zero code or image changes between environments.

**Where it fits in the lifecycle:** The core mechanism for "Environment-specific configuration" throughout Part 33.

---

### 21. Secrets

**What it is:** Sensitive values (database passwords, API keys, TLS private keys) that must be provided to a container **without** being baked into the image or exposed in plain-text environment variables visible via `docker inspect`.

**Why it exists / problem it solves:** Regular environment variables (topic 20) are visible to anyone who can run `docker inspect` on the container, and to anything reading process listings — unacceptable for genuinely sensitive credentials. Secrets management provides a more restricted delivery mechanism.

**How it works internally (local Docker / Compose):** Docker Compose and Docker Swarm support a `secrets:` mechanism that mounts a secret as a **file** inside the container (typically under `/run/secrets/<name>`), readable only by the container's process, never appearing in `docker inspect` output or environment variable listings.

**Practical example (`docker-compose.yml`):**
```yaml
services:
  node-order-service:
    image: node-order-service:2.4.1
    secrets:
      - db_password
secrets:
  db_password:
    file: ./secrets/db_password.txt
```
The application reads the value from the file path (`/run/secrets/db_password`), not from `process.env`.

**Real-world example:** Kubernetes' own `Secret` object (Part 17) is the production-grade evolution of this same idea — mounted as files or injected as env vars, but managed centrally and encrypted at rest in `etcd`.

**React/Node.js example:** `node-order-service`'s database password is never placed in its Dockerfile, its `docker-compose.yml` environment block, or committed to Git — it's provided at runtime exclusively via a secrets file (locally) or a Kubernetes Secret (in Part 18+), per the rules in Part 15.

**Where it fits in the lifecycle:** A hard security requirement across "Docker Build" (never bake secrets into the image) and "Deployment" (inject them only at runtime, from a secure store) in Part 2.

---

### 22. Health Checks

**What it is:** A `HEALTHCHECK` instruction in a Dockerfile (or `healthcheck:` in Compose) that tells Docker itself how to determine if a container is functioning correctly, beyond just "is the process still running."

**Why it exists / problem it solves:** A container's main process can be alive (so `docker ps` shows it as "Up") while the application inside is completely unresponsive (e.g., deadlocked, or its database connection pool is exhausted) — a health check catches this distinction.

**How it works internally:** Docker periodically executes the specified command inside the container; based on its exit code (`0` = healthy, non-zero = unhealthy), Docker updates the container's health status, visible in `docker ps` as `(healthy)`/`(unhealthy)`.

**Dockerfile example:**
```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:4003/healthz || exit 1
```
**Explained:** checks every 30 seconds, allows 3 seconds per check, waits 10 seconds after container start before the first check counts, and requires 3 consecutive failures before marking the container unhealthy (avoiding false positives from momentary blips).

**Practical commands:**
```bash
docker ps                                   # STATUS column shows "Up 2 minutes (healthy)"
docker inspect --format='{{.State.Health.Status}}' node-order-service
```

**React/Node.js example:** `node-order-service` implements `GET /healthz` returning `200 OK` only when it can successfully ping its own database connection — the Docker health check calls this exact endpoint, so a lost database connection correctly marks the container unhealthy even though the Node process itself hasn't crashed.

**Where it fits in the lifecycle:** The Docker-level equivalent of Kubernetes' readiness/liveness probes (Part 2, Stage 18) — used directly in Part 11's Jenkins pipeline "Health Check" stage before considering a deployment successful.

---

### 23. Multi-Stage Builds

**What it is:** A Dockerfile technique using multiple `FROM` statements, where later stages can selectively copy artifacts from earlier stages — allowing build-time tools (compilers, full `node_modules` with dev dependencies) to be excluded from the final production image.

**Why it exists / problem it solves:** Compiling a TypeScript app requires the TypeScript compiler, type definitions, and dev dependencies — none of which are needed to actually *run* the compiled JavaScript. Without multi-stage builds, all of that build tooling would bloat the final production image and increase its attack surface.

**How it works internally:**
```dockerfile
# Stage 1: "builder" — has full toolchain, produces compiled output
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci                      # installs ALL dependencies, including devDependencies
COPY . .
RUN npm run build                # compiles TypeScript → dist/

# Stage 2: "production" — minimal, only what's needed to RUN
FROM node:20-alpine AS production
WORKDIR /app
COPY package*.json ./
RUN npm ci --production          # only production dependencies
COPY --from=builder /app/dist ./dist    # copy ONLY the compiled output from stage 1
CMD ["node", "dist/index.js"]
```
The `builder` stage (with its full `node_modules`, TypeScript compiler, and source `.ts` files) is entirely discarded — only the `production` stage's layers make up the final image.

**Real-world example:** A typical multi-stage build can shrink a Node.js/TypeScript image from 600+ MB (with full dev toolchain) down to under 150 MB.

**React/Node.js example:** This exact pattern is used for both `node-order-service` (Part 7) and `react-portal` (Part 6, where the final stage is Nginx, not Node at all — the built React static files are copied into an Nginx image, and Node.js/npm don't exist in the final image whatsoever).

**Where it fits in the lifecycle:** A core "Image Optimization" (topic 29) technique applied during the "Docker Build" stage.

---

### 24. Docker Compose

**What it is:** A tool for defining and running **multi-container** Docker applications using a single declarative YAML file (`docker-compose.yml`), instead of many manual `docker run` commands.

**Why it exists / problem it solves:** Running `node-order-service` alongside its Postgres database and Redis cache via individual `docker run` commands (with matching network names, volume names, and environment variables typed correctly every time) is tedious and error-prone. Compose captures the entire multi-container setup as one reviewable, versioned file.

**How it works internally:** `docker compose up` reads `docker-compose.yml`, creates a dedicated network for the project, then creates/starts every defined service's container on that network (respecting `depends_on` ordering), passing through all specified volumes, ports, and environment variables.

**Example (simplified — full version in Part 8):**
```yaml
version: "3.9"
services:
  node-order-service:
    build: ./node-order-service
    ports:
      - "4003:4003"
    environment:
      - DATABASE_URL=postgres://postgres:postgres@orders-db:5432/orders
    depends_on:
      - orders-db
  orders-db:
    image: postgres:16
    environment:
      - POSTGRES_PASSWORD=postgres
    volumes:
      - orders-db-data:/var/lib/postgresql/data
volumes:
  orders-db-data:
```

**Practical commands:**
```bash
docker compose up -d              # start everything in the background
docker compose ps                  # list this project's running containers
docker compose logs -f node-order-service   # follow one service's logs
docker compose down                 # stop and remove containers (add -v to also remove volumes)
docker compose build                # rebuild images defined with a `build:` key
```

**Where it fits in the lifecycle:** The primary local-development and local-testing tool used throughout Parts 6-8 and 29 — the direct predecessor, conceptually, to Kubernetes manifests (Part 18), which solve the same "define a multi-service application declaratively" problem at production scale.

---

### 25. Docker BuildKit

**What it is:** A modern, redesigned build engine for Docker (now the default since Docker 23+) offering better performance and features than the legacy builder.

**Why it exists / problem it solves:** The legacy builder built layers strictly sequentially and had limited caching flexibility. BuildKit parallelizes independent build stages, supports more efficient cache exporting/importing (crucial for CI, where the build cache should persist between separate Jenkins build runs), and supports build secrets (passing a credential into a `RUN` step without it ending up in any image layer).

**How it works internally:** BuildKit computes a dependency graph of the Dockerfile's instructions rather than a strict linear list, allowing it to build independent multi-stage `FROM` stages concurrently, and to skip stages entirely if their output isn't referenced by the final image.

**Practical commands:**
```bash
DOCKER_BUILDKIT=1 docker build -t node-order-service:2.4.1 .    # explicitly enable (default in modern Docker)
docker buildx build --platform linux/amd64,linux/arm64 -t node-order-service:2.4.1 .   # multi-architecture build
```
**BuildKit secret mount (keeps a credential OUT of the final image, unlike a plain `ARG`):**
```dockerfile
RUN --mount=type=secret,id=npm_token \
    NPM_TOKEN=$(cat /run/secrets/npm_token) npm ci
```
```bash
docker build --secret id=npm_token,src=./npm_token.txt -t node-order-service:2.4.1 .
```

**Where it fits in the lifecycle:** An optimization layer under the "Docker Build" stage — particularly valuable in Jenkins CI (Part 11), where faster, better-cached builds directly reduce pipeline duration on every commit.

---

### 26. Image Tagging

**What it is:** Attaching a human/machine-readable label to a specific image, in the form `<name>:<tag>` (e.g. `node-order-service:2.4.1`) — tags point to a specific immutable image digest.

**Why it exists / problem it solves:** Images are internally identified by long SHA256 digests — tags give them memorable, meaningful names, and let a name like `latest` be *repointed* to different underlying images over time (with the tradeoffs discussed in topic "`latest` problems," Part 16).

**How it works internally:** A tag is just a mutable pointer (stored in the registry's metadata) to an immutable image manifest digest — pushing a new image with an existing tag simply repoints that tag; it doesn't overwrite or affect any previously-pulled copies still referencing the old digest directly.

**Practical commands:**
```bash
docker tag node-order-service:build-123 localhost:5000/node-order-service:2.4.1
docker tag node-order-service:build-123 localhost:5000/node-order-service:a1b2c3d   # also tag by commit SHA
docker tag node-order-service:build-123 localhost:5000/node-order-service:latest
```

**Where it fits in the lifecycle:** Directly covered end-to-end in Part 16 ("Artifacts and Container Registries") — this documentation's convention (established in Part 2, Stage 13) is to always tag by immutable Git commit SHA for deployment purposes, with SemVer tags added at release time (Part 3, topic 22).

---

### 27. Image Versioning

**What it is:** The overall strategy for how an application's Docker images map to meaningful version identifiers over the application's lifetime, combining tagging (topic 26) with the release process (Part 1, topic 23; Part 3, topics 21-22).

**Why it exists / problem it solves:** A team must be able to answer, unambiguously, "which exact image is running in production right now, and what code does it contain?" — a coherent versioning strategy makes that answer immediate rather than a forensic exercise.

**How it works internally (this documentation's convention):**
```text
Every CI build             → tagged with the Git commit SHA (immutable, always unique)
Every merge to main        → additionally tagged "latest" (convenience only — never deployed directly)
Every tagged release       → additionally tagged with the SemVer version (e.g. "2.4.1")
```
Deployments always reference the **commit SHA or SemVer tag**, never `latest`, ensuring `kubectl rollout undo` (Part 19) can reliably roll back to a specific, previously-known-good image.

**React/Node.js example:** `localhost:5000/node-order-service:a1b2c3d` (CI build tag) and `localhost:5000/node-order-service:2.4.1` (release tag) may point to the exact same underlying image digest — two tags, one immutable artifact, both traceable to the same Git history.

**Where it fits in the lifecycle:** Full detail in Part 16; this convention is used consistently in every Jenkinsfile from Part 11 onward.

---

### 28. Image Optimization

**What it is:** Techniques to minimize a Docker image's size and attack surface — smaller images pull faster, start faster, and have fewer components that could contain vulnerabilities.

**Why it exists / problem it solves:** A bloated image (unnecessary build tools, package manager caches, dev dependencies, a full OS instead of a minimal base) slows down every pull (across every Kubernetes node during a rollout) and widens the security-scanning surface (topic 30) unnecessarily.

**How it works internally / concrete techniques:**
```dockerfile
FROM node:20-alpine                        # Alpine base (~40MB) instead of full Debian-based node:20 (~900MB+)

WORKDIR /app
COPY package*.json ./
RUN npm ci --production && \
    npm cache clean --force                # remove npm's internal cache from the layer

COPY dist/ ./dist/
USER node                                    # run as non-root (see Security, topic 30)
EXPOSE 4003
CMD ["node", "dist/index.js"]
```
Combined with **multi-stage builds** (topic 23) to exclude the TypeScript compiler and dev dependencies entirely, and careful `.dockerignore` (excluding `node_modules`, `.git`, test files, `*.md` from ever entering the build context in the first place).

**Real-world example:** `node:20` (Debian-based) is roughly 900MB+; `node:20-alpine` is roughly 140MB; `node:20-alpine` with multi-stage + production-only deps for a typical Express API often lands under 150MB total.

**React/Node.js example:** `react-portal`'s production image (Part 6) discards Node.js/npm entirely in its final stage, using only `nginx:alpine` (~40MB) plus the static build output (a few MB) — the final image is dramatically smaller than even the optimized Node.js API images.

**Where it fits in the lifecycle:** Directly speeds up "Docker Build," "Container Registry" push/pull, and every node's image-pull time during "Deployment" in Part 2.

---

### 29. Security (Docker)

**What it is:** The set of practices that reduce a containerized application's attack surface and blast radius if compromised.

**Why it exists / problem it solves:** A container is not a security sandbox by default in the same sense as a VM — misconfigurations (running as root, mounting the Docker socket unnecessarily, using untrusted base images) can allow a compromised container to affect the host or other containers.

**How it works internally / concrete practices:**
- **Run as non-root** (`USER node` in the Dockerfile) — limits what a compromised process inside the container can do even if it escapes the application layer.
- **Use minimal base images** (Alpine/distroless) — fewer installed packages means fewer potential CVEs (ties directly to Image Optimization, topic 28).
- **Never mount `/var/run/docker.sock` into an untrusted container** — doing so effectively gives that container root access to the entire host.
- **Scan images for known CVEs** (Trivy/Grype) as part of CI (Part 15's DevSecOps gate).
- **Pin base image versions** (`node:20.11.0-alpine`, not just `node:latest`) so a build is reproducible and not silently affected by an upstream base image update.
- **Read-only root filesystem** where possible (`docker run --read-only`), forcing the app to only write to explicitly mounted, scoped volumes.
- **Drop unnecessary Linux capabilities** (`docker run --cap-drop=ALL --cap-add=NET_BIND_SERVICE`).

**Real-world example:** The 2019 discovery of `runC` vulnerability CVE-2019-5736 (a container escape allowing overwrite of the host `runc` binary) is exactly the class of risk minimal images, non-root users, and prompt patching are meant to reduce exposure to.

**React/Node.js example:** `node-order-service`'s production Dockerfile (Part 7) explicitly sets `USER node` (a non-root user built into the official `node` image) before the `CMD` instruction — if an attacker exploited an application-level vulnerability, they would not have root privileges inside the container.

**Where it fits in the lifecycle:** Directly ties into the DevSecOps automated gates (Part 1, topic 21; Part 15) applied at the "Docker Build"/"Security Scan" stages of Part 2.

---

### 30. Container Logs

**What it is:** The stdout/stderr output of a container's main process, captured by Docker's logging driver.

**Why it exists / problem it solves:** Since containers are ephemeral (topic 15 — a removed container's writable layer is gone forever), logs must be captured externally, in real time, as they're produced — not read from a file inside the container after the fact.

**How it works internally:** Docker's default `json-file` logging driver captures everything the container's process writes to stdout/stderr and stores it as JSON lines on the host, readable via `docker logs`. In production (Part 27), a different logging driver or a log-shipping sidecar forwards this same stream to a centralized system (Loki/Elasticsearch) instead of leaving it only on local disk.

**Practical commands:**
```bash
docker logs node-order-service                  # print all captured logs
docker logs -f node-order-service               # follow logs live (like tail -f)
docker logs --since 10m node-order-service      # logs from the last 10 minutes
docker logs --tail 100 node-order-service       # last 100 lines only
```

**React/Node.js example:** `node-order-service` uses a structured logger (`pino`) writing JSON to stdout — `docker logs -f node-order-service | jq .` pretty-prints and lets you filter these structured log lines locally, in exactly the same format that will later be shipped to a centralized log store in production.

**Where it fits in the lifecycle:** The direct, container-level implementation of the "Logging" stage in Part 2 — foundational for Part 27's centralized Observability setup.

---

### 31. Resource Limits

**What it is:** Constraints on how much CPU and memory a single container is allowed to consume, preventing one container from starving others on the same host.

**Why it exists / problem it solves:** Without limits, a single misbehaving container (a memory leak, an infinite loop) can consume all of a host's resources, degrading or crashing every other container sharing that machine — resource limits contain the blast radius.

**How it works internally:** Docker configures the container's **cgroup** (Part 1, topic 16) with the specified CPU/memory limits — the kernel itself enforces them: exceeding the memory limit triggers the kernel's OOM killer to terminate the container's process; CPU limits throttle the container's allowed CPU time share.

**Practical commands:**
```bash
docker run -d --memory=256m --cpus=0.5 node-order-service:2.4.1
docker stats                                    # live view of every running container's actual CPU/memory usage
docker inspect --format='{{.HostConfig.Memory}}' node-order-service
```

**React/Node.js example:** `node-order-service`, a typically lightweight API, might run with `--memory=256m --cpus=0.5`; if a bug caused a memory leak, the container would be OOM-killed and restarted (assuming `--restart=on-failure`) at 256MB rather than exhausting the entire host's RAM and taking down `react-portal`'s container running alongside it.

**Where it fits in the lifecycle:** The direct Docker-level equivalent of Kubernetes' `resources.requests`/`resources.limits` (Part 17, topic "Resource requests/limits") — the same underlying cgroup mechanism, configured either directly via Docker or, in production, via the Kubernetes scheduler.

---

## Explained Internally: `Dockerfile → docker build → Docker Image → docker run → Container`

This is the complete internal flow, tying together every concept explained above:

```text
Dockerfile (text file, checked into Git)
   │
   │  docker build -t node-order-service:2.4.1 .
   ▼
1. Docker CLI sends the build context (all files in ".", minus .dockerignore) to the daemon
2. Daemon (via BuildKit) parses the Dockerfile into a dependency graph of instructions
3. For each instruction:
     a. Check cache: has this exact instruction + inputs been built before? (Image Caching)
     b. If cached → reuse the existing layer instantly
     c. If not cached → execute it in a temporary container, snapshot the filesystem diff as a new LAYER
4. Stack all layers + a JSON config (entrypoint, exposed ports, env defaults) → this is the IMAGE
5. Image is stored in the daemon's local image store, tagged "node-order-service:2.4.1"
   ▼
Docker Image (immutable, stored locally; can now be `docker push`ed to a registry)
   │
   │  docker run -d -p 4003:4003 node-order-service:2.4.1
   ▼
6. Daemon creates a new writable layer on top of the image's read-only layers
7. Daemon asks containerd → runc to create new Linux namespaces (PID, network, mount, UTS) for isolation
8. cgroups are configured to enforce any specified resource limits
9. A virtual network interface is created and attached to the container's network (bridge, by default)
10. Port mappings are configured via iptables NAT rules (if -p was specified)
11. The image's CMD/ENTRYPOINT process is started as PID 1 inside the new namespaces
   ▼
Container (a running, isolated process, backed by the image's layers + its own writable layer)
```

This exact 11-step flow is what happens, identically, whether triggered manually by a developer's `docker build`/`docker run`, automatically by a Jenkins pipeline stage (Part 11), or by a Kubernetes node's kubelet instructing its local container runtime to pull and start a Pod's container (Part 17, topic "kubelet").

---

```text
COMPLETED:
Part 5 — Docker from Zero to Advanced

NEXT:
Part 6 — Dockerize a Real React Application
```

Say **CONTINUE** to generate Part 6.
