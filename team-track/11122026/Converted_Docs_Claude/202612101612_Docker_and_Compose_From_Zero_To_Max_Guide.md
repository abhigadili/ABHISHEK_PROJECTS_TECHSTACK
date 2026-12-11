# Docker & Docker Compose – From Zero to Max (with runnable samples)

**Written:** 10 December 2026 · **Tested with:** Docker 28.1.1 and Compose v2.35.1 on Ubuntu.
Everything marked ✅ was really run on this machine while writing; outputs are pasted from those runs. Everything marked ⚠️ is standard Docker behaviour I did **not** execute here.

**How to use this guide:** read it top to bottom once, then type the samples yourself. Each part builds on the previous one.

| Part | Topic |
|---|---|
| 0 | What Docker is, install, check |
| 1 | Docker CLI basics (images, containers, ports, volumes) |
| 2 | Dockerfile – building your own image |
| 3 | Docker Compose – first compose file, line by line |
| 4 | Compose keys reference (everything you will meet) |
| 5 | **Several compose files**: `docker-compose.yml` vs `docker-compose-multi.yml` (merging) |
| 6 | Running the whole sample end to end (real outputs) |
| 7 | Adding a new image/service – what to check |
| 8 | Data, networking and scaling in depth |
| 9 | Debugging and troubleshooting |
| 10 | Production habits (security, size, secrets, registries) |
| 11 | Beyond Compose, cheat sheet, glossary, practice plan |

---

## Part 0 – Start from zero

### 0.1 What problem does Docker solve?
"It works on my machine" – the app needs Node 20, Redis 7, specific libraries; your colleague has other versions. Docker packs the **app + everything it needs** into an **image**. Anyone can run that image anywhere and get the same result.

| | Virtual machine | Container |
|---|---|---|
| Contains | a full operating system | only the app + libraries (shares the host's kernel) |
| Size | GBs | MBs |
| Start time | minutes | about a second |

### 0.2 The six words you must know
| Word | Meaning | Analogy |
|---|---|---|
| **Image** | read-only package (app + dependencies) | a frozen recipe with ingredients |
| **Container** | a running copy of an image | a dish cooked from the recipe |
| **Registry** | online store of images (Docker Hub, AWS ECR, GitHub GHCR) | supermarket |
| **Volume** | storage that outlives the container | external hard disk |
| **Network** | private LAN between containers | office LAN |
| **Compose** | a YAML file that describes many containers and starts them together | a menu for a full meal |

### 0.3 Install and check (Ubuntu)
```bash
sudo apt-get update
sudo apt-get install -y docker.io docker-compose-v2
sudo systemctl enable --now docker          # the background service "dockerd"
sudo usermod -aG docker $USER && newgrp docker   # run docker without sudo
docker --version            # ✅ Docker version 28.1.1
docker compose version      # ✅ Docker Compose version v2.35.1
docker run --rm hello-world # prints "Hello from Docker!" → everything works
```
(⚠️ install lines not re-run – Docker was already installed. Windows/macOS: install *Docker Desktop*. If `docker-compose-v2` is missing on your Ubuntu, use Docker's official apt repository.)

> **`docker compose` (space) vs `docker-compose` (hyphen):** the hyphen one is the old Python v1 tool. Use the space version (v2). The *file* name `docker-compose.yml` is still fine.

---

## Part 1 – Docker CLI basics

### 1.1 Run your first container
```bash
docker run -d --name web1 -p 8081:80 nginx:alpine
```
| Piece | Meaning |
|---|---|
| `docker run` | create **and** start a container |
| `-d` | detached – run in the background |
| `--name web1` | a name you choose (else Docker invents one) |
| `-p 8081:80` | **HOST_PORT:CONTAINER_PORT** – your machine's 8081 → container's 80 |
| `nginx:alpine` | the image; `nginx` = name, `alpine` = **tag** (version/variant) |

Open `http://localhost:8081` → the Nginx welcome page. If the image isn't on your machine Docker **pulls** it from Docker Hub first.

### 1.2 Look around
```bash
docker ps                  # running containers   (add -a to include stopped ones)
docker images              # images on this machine
docker logs -f --tail=50 web1     # read logs; Ctrl+C leaves the log view
docker exec -it web1 sh    # open a shell INSIDE the container; type "exit" to leave
docker inspect web1        # full details (JSON): IP, mounts, env, health…
docker stats --no-stream   # CPU / memory per container
```

### 1.3 Stop, start, remove
```bash
docker stop web1 ; docker start web1 ; docker restart web1
docker rm -f web1          # remove (force = stop first)
docker rmi nginx:alpine    # remove an image
```
**Containers are disposable:** anything written inside a container is **lost when it is removed**. That is why volumes exist (1.5).

### 1.4 Environment variables
```bash
docker run --rm -e GREETING="Hi" alpine sh -c 'echo $GREETING'     # → Hi
docker run --rm --env-file .env alpine env                         # load many from a file
```
⚠️ `--env-file` with `docker run` keeps quote characters (`KEY="x"` gives the value `"x"` *with* quotes); Compose's `env_file`/`.env` strips them.

### 1.5 Keeping data: volumes and bind mounts
```bash
docker volume create mydata
docker run -d --name db -v mydata:/var/lib/data alpine sleep 1d      # named volume (Docker manages the folder)
docker run -d --name site -v "$PWD/html:/usr/share/nginx/html:ro" -p 8082:80 nginx:alpine   # bind mount (YOUR folder), :ro = read-only
docker volume ls ; docker volume rm mydata
```
| Type | Syntax | Use |
|---|---|---|
| Named volume | `-v name:/path` | databases, anything Docker should manage |
| Bind mount | `-v /host/path:/path` | share source code or config with a container |
| tmpfs | `--tmpfs /tmp` | RAM-only scratch space |

### 1.6 Networks and names
Containers on the **same user-defined network** reach each other **by name**:
```bash
docker network create appnet
docker run -d --name cache --network appnet redis:7-alpine
docker run --rm --network appnet redis:7-alpine redis-cli -h cache ping     # → PONG  (host "cache" resolved by Docker's DNS)
```
Inside a container, `localhost` means **that container itself**, not your computer – the classic beginner mistake.

### 1.7 Clean-up commands (read the warning)
```bash
docker container prune     # remove all stopped containers
docker image prune         # remove dangling images
docker system df           # how much disk Docker uses
docker system prune -a     # ⚠️ removes ALL unused images/containers/networks – asks for confirmation
```

---

## Part 2 – The Dockerfile (build your own image)

A **Dockerfile** is a text recipe. Sample app used in this guide (✅ built and run):

`app/server.js`
```js
const http = require("http");
const os = require("os");
let hits = 0;
http.createServer((req, res) => {
  hits++;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ message: process.env.GREETING || "Hello", host: os.hostname(), hits, redis: process.env.REDIS_HOST }));
}).listen(3000, () => console.log("listening on 3000"));
```
`app/package.json` → `{ "name": "demo-app", "version": "1.0.0", "main": "server.js" }`

`app/Dockerfile`
```dockerfile
FROM node:20-bookworm-slim
WORKDIR /app
COPY package.json ./
COPY server.js ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --retries=3 CMD node -e "require('http').get('http://127.0.0.1:3000',r=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"
CMD ["node", "server.js"]
```
`app/.dockerignore`
```text
node_modules
.env
.git
*.log
```

### 2.1 Every line explained
| Line | Meaning |
|---|---|
| `FROM node:20-bookworm-slim` | start from an existing image that already contains Node 20 on slim Debian. Every Dockerfile starts with `FROM`. |
| `WORKDIR /app` | create `/app` and make it the current folder for the next lines and for the running container |
| `COPY package.json ./` | copy a file from your build folder into the image (`./` = the WORKDIR) |
| `COPY server.js ./` | copy the code. *Copy dependency lists first, code second* – so installs are cached (2.3) |
| `USER node` | run as the non-root user `node` (the base image provides it). Safer than root. |
| `EXPOSE 3000` | documentation: "the app listens on 3000". It does **not** publish the port. |
| `HEALTHCHECK … CMD …` | Docker runs this command every 10 s; exit code 0 = healthy. States: `starting` → `healthy`/`unhealthy`. |
| `CMD ["node","server.js"]` | the command run when a container starts. JSON-array form = no shell in between (signals like Ctrl+C/stop reach Node). |

### 2.2 Other Dockerfile instructions you will meet
| Instruction | Use |
|---|---|
| `RUN` | run a command **while building** (e.g. `RUN npm ci --omit=dev`) |
| `ENV KEY=value` | set an environment variable in the image |
| `ARG NAME` | build-time-only variable (`docker build --build-arg NAME=x`); **not** for secrets – it stays in image history |
| `ADD` | like COPY plus URL/tar extraction – prefer `COPY` |
| `ENTRYPOINT` | fixed executable; `CMD` then supplies default arguments |
| `VOLUME` | declare a data path |
| `LABEL` | metadata (maintainer, version) |
| `SHELL`, `STOPSIGNAL` | advanced |

### 2.3 Layers and the build cache (why order matters)
Each instruction creates a **layer**. If a line and everything before it are unchanged, Docker reuses the cached layer. Therefore:
```dockerfile
COPY package*.json ./      # changes rarely
RUN npm ci                 # slow → cached while package.json is unchanged
COPY . .                   # changes often → only layers after this rebuild
```
Put rarely-changing things first.

### 2.4 Multi-stage builds (small, safe images)
```dockerfile
FROM node:20-bookworm-slim AS build         # stage 1: tools + dev dependencies
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-bookworm-slim                  # stage 2: only what must run
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
USER node
CMD ["node","dist/server.js"]
```
Only the last stage becomes the image; compilers and dev packages are left behind.

### 2.5 Build, tag, run, push
```bash
docker build -t demo-app:1.0 ./app           # -t name:tag ; last argument = build context (folder)
docker run --rm -p 3000:3000 -e GREETING=Hi demo-app:1.0
docker tag demo-app:1.0 myuser/demo-app:1.0
docker login ; docker push myuser/demo-app:1.0     # ⚠️ not run here (needs a registry account)
docker history demo-app:1.0                   # see the layers
```
**`.dockerignore`** keeps files out of the build context: faster builds and – crucially – **`.env` and secrets never get baked into an image.**

---

## Part 3 – Docker Compose: your first file

Typing five `docker run` commands with ports, networks and volumes is error-prone. Compose describes them **once** in YAML. Sample `docker-compose.yml` (✅ validated and run – app + Redis):

```yaml
name: demo
services:
  app:
    build: ./app
    image: demo-app:1.0
    environment:
      GREETING: ${GREETING:-Hello}
      REDIS_HOST: redis
    depends_on:
      redis:
        condition: service_healthy
    restart: unless-stopped
    networks: [backend]
  redis:
    image: redis:7-alpine
    command: ["redis-server", "--appendonly", "yes"]
    volumes: [redisdata:/data]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5
    restart: unless-stopped
    networks: [backend]
networks:
  backend:
volumes:
  redisdata:
```
`.env` (same folder, auto-read by Compose for `${…}` substitution):
```text
GREETING=Hello from .env
WEB_PORT=18080
```

### 3.1 Line-by-line
| Line | Meaning |
|---|---|
| `name: demo` | **project name**. Prefixes everything Compose creates: containers `demo-app-1`, network `demo_backend`, volume `demo_redisdata` ✅. Without it, the folder name is used. |
| `services:` | the list of containers. Each child key is a **service name** – it is also the container's **DNS hostname** on the network (`redis`). |
| `app:` | first service |
| `build: ./app` | build the image from the Dockerfile in `./app` (shorthand for `build: {context: ./app}`) |
| `image: demo-app:1.0` | with `build:` this is the **name given to the built image**; without `build:` it is the image to pull |
| `environment:` | variables passed into the container (map form `KEY: value`) |
| `GREETING: ${GREETING:-Hello}` | **substitution**: take `GREETING` from the shell or `.env`; if unset use `Hello` (`:-` default) |
| `REDIS_HOST: redis` | tells the app where Redis is – the *service name* |
| `depends_on: redis: condition: service_healthy` | start `app` only after `redis` is **healthy** (needs the healthcheck below). Plain `depends_on: [redis]` waits only for *started*, not *ready*. |
| `restart: unless-stopped` | restart after a crash and after a machine reboot, unless you stopped it |
| `networks: [backend]` | attach this service to the `backend` network |
| `redis:` | second service |
| `image: redis:7-alpine` | pull this image (no `build:`) |
| `command: [...]` | replaces the image's default command (here: turn on Redis persistence) |
| `volumes: [redisdata:/data]` | mount named volume `redisdata` at `/data` so data survives |
| `healthcheck:` | `test` = command (exit 0 = healthy), `interval` = how often, `timeout` = max time, `retries` = failures before `unhealthy` |
| `networks:` (bottom) | declares the `backend` network (empty = defaults) |
| `volumes:` (bottom) | declares the named volume `redisdata` |

### 3.2 Compose commands
```bash
docker compose config -q            # validate (no output = OK)
docker compose config               # print the final, fully-resolved YAML
docker compose build                # build images
docker compose up -d                # create + start everything in the background (--build rebuilds first)
docker compose ps                   # status
docker compose logs -f app          # follow one service's logs
docker compose exec app sh          # shell in a running service
docker compose run --rm app node -v # one-off container from a service definition
docker compose restart redis
docker compose stop                 # stop, keep containers
docker compose down                 # stop + REMOVE containers and networks (volumes kept)
docker compose down -v              # ⚠️ also delete named volumes (data!)
```
Compose looks for `compose.yaml`, `compose.yml`, `docker-compose.yaml` or `docker-compose.yml` in the **current folder** – it is *only* run when you type the command; nothing watches the file.

---

## Part 4 – Compose keys reference

### 4.1 Service keys
| Key | Example | Meaning / gotcha |
|---|---|---|
| `image` | `postgres:16` | image to pull (or name for a build). **Pin the tag**; avoid `latest`. |
| `build` | `{context: ./app, dockerfile: Dockerfile, args: {X: 1}, target: build}` | how to build; `target` picks a multi-stage stage |
| `container_name` | `my-db` | fixed name; prevents running two copies of the project |
| `ports` | `["8080:80"]` | HOST:CONTAINER (quote it). `"127.0.0.1:8080:80"` binds only to localhost |
| `expose` | `["3000"]` | open a port to **other containers only** (no host publishing) |
| `environment` | map or list | variables |
| `env_file` | `[.env.app]` | load variables from a file |
| `volumes` | `[data:/var/lib/x, ./conf:/etc/x:ro]` | named volume / bind mount, `:ro` read-only |
| `networks` | `[backend, frontend]` | which networks to join |
| `depends_on` | list or `{svc: {condition: service_healthy}}` | start order. Conditions: `service_started`, `service_healthy`, `service_completed_successfully` |
| `healthcheck` | see 3.1 | readiness test |
| `restart` | `no` / `always` / `on-failure` / `unless-stopped` | restart policy |
| `command` / `entrypoint` | `["node","x.js"]` | override image defaults |
| `working_dir`, `user` | `/app`, `"1000:1000"` | override folder / user |
| `deploy.resources.limits` | `{cpus: "0.5", memory: 128M}` | caps (✅ became `mem=134217728 nanocpus=500000000`) |
| `profiles` | `["tools"]` | service starts only when that profile is enabled (✅ see Part 5) |
| `extra_hosts` | `["host.docker.internal:host-gateway"]` | add hostnames; lets a container reach the host machine on Linux |
| `labels`, `logging`, `ulimits`, `cap_drop`, `read_only`, `tmpfs`, `secrets` | | security and ops options (Part 10) |

### 4.2 Top-level keys
`name`, `services`, `networks`, `volumes`, `configs`, `secrets`, `include`. (`version:` is **obsolete** – Compose v2 ignores it and prints a warning; delete it.)

### 4.3 Variable substitution cheatsheet
| Form | Meaning |
|---|---|
| `${VAR}` | value of VAR (empty + warning if unset) |
| `${VAR:-default}` | default if unset **or empty** |
| `${VAR-default}` | default only if **unset** |
| `${VAR:?message}` / `${VAR?message}` | **abort with `message`** if missing – great for required secrets |
| `$$` | a literal `$` (e.g. in passwords) |

Lookup order: shell environment → `.env` file next to the compose file (or `--env-file`).

---

## Part 5 – Several compose files: `docker-compose.yml` vs `docker-compose-multi.yml`

### 5.1 The key idea (no magic in names)
Only these names are found automatically: `compose.yaml`, `compose.yml`, `docker-compose.yaml`, `docker-compose.yml` (plus an **override** file `docker-compose.override.yml` which is merged automatically). A file called `docker-compose-multi.yml` is **just a file** – Compose uses it only when you pass it with **`-f`**:
```bash
docker compose -f docker-compose.yml -f docker-compose-multi.yml up -d
```
Files are **merged in order; later files win**. This lets you keep a **small base** and add **optional layers** (dev tools, extra services, production tweaks) without copying everything. "Multi" in the name here simply means *the multi-service / multi-file add-on*.

### 5.2 Sample pair
**`docker-compose.yml`** – the base (Part 3): `app` + `redis`.

**`docker-compose-multi.yml`** – the add-on (✅ run):
```yaml
services:
  app:                                   # same name as in the base → MERGED into it
    deploy:
      resources:
        limits: { cpus: "0.50", memory: 128M }
  web:                                   # NEW service: Nginx front door
    image: nginx:1.27-alpine
    ports: ["${WEB_PORT:-8080}:80"]
    volumes: ["./nginx/default.conf:/etc/nginx/conf.d/default.conf:ro"]
    depends_on: [app]
    restart: unless-stopped
    networks: [backend, frontend]
  adminer-redis:                         # NEW, but only with --profile tools
    image: redis:7-alpine
    profiles: ["tools"]
    command: ["sh", "-c", "sleep 3600"]
    networks: [backend]
networks:
  frontend:                              # NEW network
```
`nginx/default.conf`
```nginx
upstream app_pool { server app:3000; }
server {
  listen 80;
  location / { proxy_pass http://app_pool; proxy_set_header Host $host; }
}
```

### 5.3 Differences at a glance (this pair)
| | `docker-compose.yml` (base) | `docker-compose-multi.yml` (add-on) |
|---|---|---|
| Services | `app`, `redis` | adds `web` (+ `adminer-redis` behind a profile) |
| Published ports | none (internal only) | `web` → host `18080` |
| Resource limits | none | caps `app` to 0.5 CPU / 128 MB |
| Networks | `backend` | adds `frontend` |
| Runs alone? | ✅ yes | ❌ no – `service "app" has neither an image nor a build context specified` (it *refers to* `app`, which only exists in the base) ✅ verified |

### 5.4 Merge rules (what happens when both files define something)
| Kind of value | Rule | Example here |
|---|---|---|
| Single values (strings, numbers) | later file **replaces** | `image`, `restart` |
| Maps (`environment`, `labels`, `deploy`) | merged key by key, later wins on the same key | `deploy.resources.limits` was **added** to `app` ✅ |
| Lists like `ports`, `expose` | **appended** | ⚠️ ports from both files are all published |
| `volumes` | merged by container path | later file wins on the same mount path |
| `command`, `entrypoint` | later file **replaces** | |
To see the truth, always ask Compose: `docker compose -f a.yml -f b.yml config`. ✅ merged excerpt of `app`:
```yaml
  app:
    build: { context: …/demo/app, dockerfile: Dockerfile }
    depends_on: { redis: { condition: service_healthy, required: true } }
    deploy: { resources: { limits: { cpus: 0.5, memory: "134217728" } } }   # ← from the 2nd file
    environment: { GREETING: Hello from .env, REDIS_HOST: redis }
    image: demo-app:1.0
    networks: { backend: null }
    restart: unless-stopped
```
(New Compose releases also have `!reset` and `!override` YAML tags to *remove* or *replace* inherited lists – ⚠️ not used here.)

### 5.5 Other ways to split a project
| Way | How | Use |
|---|---|---|
| `docker-compose.override.yml` | auto-merged when present | personal/dev tweaks next to the base |
| `-f` chain (above) | explicit | environments: `base + dev`, `base + prod` |
| `COMPOSE_FILE=a.yml:b.yml` env var | `export COMPOSE_FILE=docker-compose.yml:docker-compose-multi.yml` then plain `docker compose up` | avoid retyping `-f` |
| `profiles` | `--profile tools` | optional services in **one** file ✅ (`config --services` printed `redis app web`; with `--profile tools` it also printed `adminer-redis`) |
| `include:` / `extends:` | reuse other compose files/services | larger projects |

---

## Part 6 – Run the whole sample (real output ✅)

Folder layout:
```text
demo/
├── .env
├── docker-compose.yml
├── docker-compose-multi.yml
├── app/   (Dockerfile, .dockerignore, package.json, server.js)
└── nginx/ (default.conf)
```

**Step A – base file only**
```bash
cd demo
docker compose up -d --build
```
```text
 Volume "demo_redisdata"  Created
 Container demo-redis-1  Started
 Container demo-redis-1  Healthy          ← app waited for this
 Container demo-app-1  Started
```
```text
NAME           IMAGE            STATUS                                     PORTS
demo-app-1     demo-app:1.0     Up Less than a second (health: starting)   3000/tcp
demo-redis-1   redis:7-alpine   Up 5 seconds (healthy)                     6379/tcp
```
`3000/tcp` with no arrow = reachable only inside the network (no `ports:`).

**Step B – add the second file**
```bash
docker compose -f docker-compose.yml -f docker-compose-multi.yml up -d
docker compose -f docker-compose.yml -f docker-compose-multi.yml ps
```
```text
NAME           IMAGE               STATUS                    PORTS
demo-app-1     demo-app:1.0        Up 4 seconds (health: starting)   3000/tcp
demo-redis-1   redis:7-alpine      Up 33 seconds (healthy)           6379/tcp
demo-web-1     nginx:1.27-alpine   Up 4 seconds                      0.0.0.0:18080->80/tcp, [::]:18080->80/tcp
```
(Compose only created the **new** `web` and re-created `app` for the changed limits; `redis` kept running.)

**Step C – use it**
```bash
curl -s localhost:18080
{"message":"Hello from .env","host":"82c67f7ae6bb","hits":1,"redis":"redis"}
curl -s localhost:18080
{"message":"Hello from .env","host":"82c67f7ae6bb","hits":2,"redis":"redis"}
```
`GREETING` came from `.env`; `hits` grows; `host` is the container id.

**Step D – prove the claims**
```bash
docker compose exec app node -e "require('dns').lookup('redis',(e,a)=>console.log('redis resolves to',a))"
# → redis resolves to 192.168.112.2            (service name = DNS host name)
docker inspect demo-app-1 --format 'mem={{.HostConfig.Memory}} nanocpus={{.HostConfig.NanoCpus}}'
# → mem=134217728 nanocpus=500000000           (the limits from file #2 are active)
docker network ls --format '{{.Name}}' | grep demo
# → demo_backend  demo_frontend
docker compose exec redis redis-cli set k v     # → OK
docker compose restart redis ; docker compose exec redis redis-cli get k
# → v                                           (survived the restart because of the volume + appendonly)
```

**Step E – scaling (and a classic trap)**
```bash
docker compose -f docker-compose.yml -f docker-compose-multi.yml up -d --scale app=3
# demo-app-2 and demo-app-3 created
```
First 6 requests all hit **one** container. Reason ✅ found by testing: **Nginx resolves the name `app` once, at startup**, so it never learns about the new replicas. After `docker compose … restart web`, traffic reached more than one container (my run: 8 vs 1, not even – a hint that you need a proper load-balancing setup, e.g. a resolver directive or a service-discovering proxy such as Traefik, for real use). Scaling also requires that the service **does not publish a fixed host port** (here `app` publishes none – the proxy does).

**Step F – stop and clean**
```bash
docker compose -f docker-compose.yml -f docker-compose-multi.yml down       # containers + networks removed; volume demo_redisdata STAYS
docker volume ls | grep demo   # → demo_redisdata
docker compose -f docker-compose.yml -f docker-compose-multi.yml down -v    # volume deleted too
docker rmi demo-app:1.0
```
(All demo containers, networks, volumes and the image were removed after testing.)

---

## Part 7 – Adding a new image or service: what to check

### 7.1 The checklist
| # | Question | Where to find it | Why it matters |
|---|---|---|---|
| 1 | **Which image and which exact tag?** | Docker Hub page ("Official Image" / "Verified Publisher") | repeatable builds; `latest` can change under you |
| 2 | **Port the app listens on inside** | image page, `EXPOSE`, app docs | the **2nd** number of `ports` |
| 3 | **Free host port** | `ss -ltn \| grep 8080` | 1st number must be unused on your machine |
| 4 | **Required environment variables** | image page (e.g. `POSTGRES_PASSWORD`) | many images refuse to start without them |
| 5 | **Where does it store data?** | image page ("Where to store data") | mount a volume exactly there |
| 6 | **Who must reach it / whom does it need?** | your design | `depends_on`, shared `networks`, service-name URLs |
| 7 | **Health/readiness command** | image docs (`pg_isready`, `redis-cli ping`…) | use with `condition: service_healthy` |
| 8 | **Resources** | docs | memory limits; JVM apps need `-Xmx` |
| 9 | **CPU architecture** | tag list (amd64/arm64) | "exec format error" when wrong |
| 10 | **Licence, size, security** | image page, `docker scout`/Trivy ⚠️ | commercial licences; prefer slim/alpine variants |
| 11 | **Secrets** | `.env` / `secrets:` | never hard-code passwords in the compose file |
| 12 | **Name clashes** | `docker ps -a`, `docker network ls` | unique container names and host ports |
| 13 | **Which file?** | your layout | shared → base file; optional → add-on file or `profiles:` |
| 14 | **Validate, then start only the new one** | `config -q`, `up -d <service>` | avoids disturbing running services |

### 7.2 Worked example – add PostgreSQL + Adminer (⚠️ standard snippet, not run here)
```yaml
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: appuser
      POSTGRES_PASSWORD: ${DB_PASSWORD:?set DB_PASSWORD in .env}   # aborts if missing
      POSTGRES_DB: appdb
    volumes: [pgdata:/var/lib/postgresql/data]        # data path from the image docs
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U appuser -d appdb"]
      interval: 5s
      timeout: 3s
      retries: 10
    ports: ["127.0.0.1:15432:5432"]                   # host 15432 → container 5432, localhost only
    restart: unless-stopped
    networks: [backend]
  adminer:                                            # web UI for databases
    image: adminer:4
    ports: ["127.0.0.1:18081:8080"]
    depends_on: { db: { condition: service_healthy } }
    networks: [backend]
volumes:
  pgdata:
```
Apps in the same network connect to host **`db`**, port **5432** (not 15432 – that is only for you on the host). Then:
```bash
echo "DB_PASSWORD=choose-a-strong-one" >> .env
docker compose config -q && docker compose up -d db adminer
```

### 7.3 Typical default ports (second number)
Redis 6379 · PostgreSQL 5432 · MySQL/MariaDB 3306 · MongoDB 27017 · RabbitMQ 5672 (UI 15672) · Kafka 9092 · Elasticsearch 9200 · Nginx 80 · Grafana 3000 · Prometheus 9090 · MinIO 9000/9001 · MailHog/Mailpit 1025 SMTP + 8025 UI. These are the products' own defaults and are the same on every machine; only the **host** (first) number is yours to choose.

---

## Part 8 – Data, networking and scaling in depth

### 8.1 Where the data really lives
- Named volumes: `/var/lib/docker/volumes/<project>_<name>/_data` on the host (✅ pattern seen: `demo_redisdata`).
- `docker compose down` keeps volumes; `down -v` or `docker volume rm` deletes them.
- **Back up** a volume: `docker run --rm -v demo_redisdata:/data -v "$PWD":/backup alpine tar czf /backup/redis.tgz -C /data .` ⚠️ standard pattern, not run.
- Never store a database only in the container layer.

### 8.2 Networking rules to remember
1. Compose creates a default network per project; services find each other **by service name**.
2. `ports:` publishes to the **host**; container-to-container traffic uses the **container** port and needs no publishing.
3. Put services in separate networks to limit who can talk to whom (here `web` is on `frontend` + `backend`; Redis is on `backend` only).
4. To reach the **host** machine from a container on Linux: `extra_hosts: ["host.docker.internal:host-gateway"]`.
5. `localhost` inside a container = the container.
6. Bind sensitive published ports to `127.0.0.1:` so they are not exposed to your LAN.

### 8.3 Scaling and load balancing
`docker compose up -d --scale app=3` creates `demo-app-1..3`. A reverse proxy must **discover** them (see the Nginx trap in Step E). Use a service-aware proxy (Traefik, Caddy with docker labels) or an orchestrator (Part 11).

### 8.4 Startup order vs readiness
`depends_on` (plain) = *started*. For *ready* use a `healthcheck` + `condition: service_healthy` ✅ (the app waited for `Healthy` in Step A). Also make apps **retry** their connections – containers restart in any order in real life.

### 8.5 Environment strategy
| Need | Use |
|---|---|
| non-secret defaults | `environment:` in the compose file |
| per-machine values | `.env` (git-ignored) + `${VAR:-default}` |
| required secrets | `${VAR:?message}` or Compose `secrets:` |
| many variables for one service | `env_file:` |

---

## Part 9 – Debugging and troubleshooting

### 9.1 Method (in this order)
1. `docker compose ps` – is it `Up`, `unhealthy`, `Exited (1)`?
2. `docker compose logs --tail=100 <service>` – the error is almost always there.
3. `docker compose config` – see what Compose *actually* resolved (variables, merged files).
4. `docker inspect <container>` – env, mounts, network, health log.
5. `docker compose exec <service> sh` – look from inside (`env`, `ls`, `ping redis`, `nc -zv db 5432`).
6. Re-run in the foreground: `docker compose up app` (no `-d`) to watch it start.

### 9.2 Errors and fixes
| Symptom | Likely cause → fix |
|---|---|
| `permission denied … /var/run/docker.sock` | user not in `docker` group → `sudo usermod -aG docker $USER`, re-login |
| `port is already allocated` / `address already in use` | host port taken → `ss -ltn \| grep PORT`; change the **left** number |
| `service "x" has neither an image nor a build context` ✅ | the file refers to a service defined elsewhere → add the other `-f` file |
| `depends on undefined service "y"` ✅ | same cause: missing file or typo in the name |
| Container `Exited (1)` immediately | read its logs; often missing env var or bad config |
| `pull access denied` / `manifest unknown` | wrong image/tag or not logged in to the registry → `docker login` |
| `exec format error` | image built for another CPU architecture |
| App can't connect to `localhost:5432` | inside a container use the **service name** (`db`) |
| Config changes not applied | `docker compose up -d` re-creates only changed services; for image changes add `--build` |
| Data disappeared | used `down -v`, or no volume was mounted |
| Disk full | `docker system df`, then `docker image prune` / `docker builder prune` |
| `variable is not set. Defaulting to a blank string` | missing `.env` entry → define it or use `${VAR:-default}` |
| `the attribute 'version' is obsolete` ✅ | harmless; remove the `version:` line |
| Slow builds | bad layer order or huge build context → `.dockerignore`, copy dependency files first |

---

## Part 10 – Production habits (the "max" level)

| Area | Do this |
|---|---|
| **Tags** | pin versions (`postgres:16.4-alpine`); consider digests `image@sha256:…` |
| **Image size** | slim/alpine bases, multi-stage builds, `.dockerignore`, `npm ci --omit=dev` |
| **Security** | run as non-root (`USER`), `read_only: true` + `tmpfs`, `cap_drop: [ALL]`, no `--privileged`, never mount `/var/run/docker.sock` unless essential, scan images (Trivy / `docker scout`) ⚠️ |
| **Secrets** | not in Dockerfiles, `ARG`, or committed YAML; use `.env` (git-ignored), Compose `secrets:`, or a vault; rotate anything that ever leaked |
| **Config** | 12-factor: configuration through environment variables, same image in every environment |
| **Health** | every long-lived service has a healthcheck; use `restart: unless-stopped` |
| **Resources** | set CPU/memory limits; JVM `-Xmx`; Node `--max-old-space-size` |
| **Logging** | log to stdout/stderr; cap size: `logging: {driver: json-file, options: {max-size: "10m", max-file: "3"}}` |
| **Networking** | publish only the front door (Nginx/Traefik), keep databases unpublished; TLS at the proxy |
| **Data** | volumes + scheduled backups; test restores |
| **CI/CD** | build once, tag with the git SHA/version, push to a registry, deploy by tag |
| **Registries** | Docker Hub, GitHub Container Registry, AWS ECR, GCP Artifact Registry – log in with `docker login` or the cloud CLI |
| **Cleanup** | scheduled `docker image prune`; watch `docker system df` |

---

## Part 11 – Beyond, cheat sheet, glossary, practice plan

### 11.1 When Compose is not enough
| Need | Tool |
|---|---|
| several servers, rolling updates, self-healing, autoscaling | **Kubernetes** (industry standard) or **Docker Swarm** (simpler) |
| local Kubernetes | minikube / kind / Docker Desktop |
| convert Compose to Kubernetes | `kompose` ⚠️ |
| cloud container services | AWS ECS/Fargate, Azure Container Apps, Google Cloud Run |
Compose remains the best tool for **local development, tests and single-server deployments**.

### 11.2 Cheat sheet
| Task | Command |
|---|---|
| running / all containers | `docker ps` / `docker ps -a` |
| logs | `docker logs -f --tail=100 NAME` |
| shell in | `docker exec -it NAME sh` |
| build image | `docker build -t name:tag PATH` |
| run image | `docker run -d --name N -p H:C -e K=V -v vol:/path image` |
| stop / remove | `docker stop N` / `docker rm -f N` |
| list / remove images | `docker images` / `docker rmi IMG` |
| disk usage / cleanup | `docker system df` / `docker image prune` |
| compose validate | `docker compose config -q` |
| compose up | `docker compose up -d --build` |
| multi-file up | `docker compose -f base.yml -f extra.yml up -d` |
| status / logs | `docker compose ps` / `docker compose logs -f SVC` |
| stop (keep data) | `docker compose down` |
| stop (delete data) | `docker compose down -v` ⚠️ |
| scale | `docker compose up -d --scale SVC=3` |
| optional services | `docker compose --profile tools up -d` |

### 11.3 Glossary
**Bind mount** a host folder mounted into a container · **Build context** the folder sent to the builder · **Container** running instance of an image · **Daemon** the background Docker service · **Dangling image** an untagged leftover image · **Detached (`-d`)** run in the background · **Digest** the unique sha256 id of an image · **Healthcheck** a command proving the app works · **Image** read-only package · **Layer** one build step's result, cached · **Orchestrator** software that runs containers across many machines · **Profile** a label that makes services optional · **Project** a named group of Compose resources · **Registry** an image store · **Service** a container definition in Compose · **Tag** version label of an image · **Volume** Docker-managed persistent storage.

### 11.4 A 4-week practice plan
| Week | Do | Done when |
|---|---|---|
| 1 | Part 1: run nginx, redis; use `-p`, `-e`, `-v`, `logs`, `exec`; break and fix things | you can run any image and read its logs |
| 2 | Parts 2–3: containerise a small app of your own; write a compose file with the app + a database | `docker compose up -d` gives a working app with persistent data |
| 3 | Parts 4–6: split into base + add-on files; add healthchecks, `depends_on` conditions, a profile; run `config` after every change | you can predict the `config` output |
| 4 | Parts 7–10: add a new service using the checklist; add limits, non-root user, `.dockerignore`, log limits; push an image to a registry; try `--scale` with a proper proxy | a stack you would be comfortable handing to a colleague |

**Exercises:** (1) make `redis` unreachable from `web` by moving it to its own network; (2) add Adminer + Postgres per 7.2 and connect the app; (3) rewrite the Dockerfile as multi-stage; (4) add `COMPOSE_FILE` so `docker compose up` loads both files; (5) deliberately break each item in the 9.2 table once and fix it.

### 11.5 Honest status
- ✅ Run here: Part 2 Dockerfile build; Part 3 base file; Part 5/6 merge with the second file, profile listing, resource limits, DNS by service name, volume persistence, scaling and the Nginx DNS finding, `down`/`down -v`, the two "refers to missing service" errors; all demo containers, networks, volumes and the image were removed afterwards.
- ⚠️ Not run: Docker install lines, registry login/push, Postgres/Adminer snippet, multi-stage example, volume backup command, `docker scout`/Trivy, Kubernetes/Swarm, `!reset`/`!override` tags, `docker system prune -a`.
