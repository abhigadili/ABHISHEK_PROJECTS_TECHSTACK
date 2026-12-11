# RCX DevOps – `docker-compose.yml` vs `docker-compose-multi.yml` (Beginner Guide)

**Files (both in** `~/rcx/rcx-devops/docker/` **):**
`docker-compose.yml` (574 lines, 17 services) and `docker-compose-multi.yml` (1,492 lines, 15 services).
**Written:** 10 December 2026 · **Checked with:** Docker Compose v2.35.1 (config validation only – I did **not** build or start anything, because the images come from a private AWS registry).

> **Security note:** these files contain development passwords, JWT secrets and Git/Nexus credential placeholders in plain text. In this guide I describe *what* each secret variable is for and **never print the values**. Do not copy real credentials into compose files; keep them in `.env` (git-ignored) or a secrets manager.

---

## 1. The 30-second answer

| | `docker-compose.yml` | `docker-compose-multi.yml` |
|---|---|---|
| Era / purpose | **Original** single-tenant dev stack (older, May 2025) | **Newer multi-tenant** dev stack (Apr 2026) – "multi" = several tenants share one back-end |
| Size | 574 lines, 17 services, almost no comments | 1,492 lines, 15 services, **663 comment lines** (many parked/commented-out services) |
| MongoDB | one MongoDB (`rcx-mongo`) from `single.yml` | a **3-node replica set** (`rcx-mongo` + `mongors1n1` + `mongors2n1`) from `mongo-multi.yml` |
| Kafka coordinator | ZooKeeper image `wurstmeister/zookeeper` defined **inside** the file | no `zk`/`kafka` inside – they come from `backend-multi.yml` (ZooKeeper `zookeeper:3.7.0`) |
| Extra tools inside | Verdaccio (npm registry), NiFi + NiFi Registry, docs site, ES/ESA services | Java services `jmep`, `ahs`, `ahr`, feed-x (`fx-metadata`, `fx-ui`), REST-compat `memberdata`, `mahandler` |
| Build secrets | none (no Git creds passed to builds) | `GITCREDS: "${GIT_USERNAME?…}:${GIT_PASSWORD?…}"` – **build fails with a clear message** if `.env` lacks them |
| Restart policy | none | `crud` has `restart: unless-stopped` |
| Mode flag | `MODE:` empty | `MODE: multi` |
| Can it run alone? | **No** | **No** |

**Why neither can run alone** (✅ verified): `docker compose -f docker-compose.yml config` → `service "jep" depends on undefined service "rcx-mongo"`; `docker compose -f docker-compose-multi.yml config` → `service "ahr" depends on undefined service "kafka"`. Both files **reference services defined in other files**. Compose lets you list several `-f` files and **merges** them (later files override earlier ones). That is the whole design: small building-block files you combine.

---

## 2. How the files fit together (the "multi-file" idea)

```text
OLD single stack  =  docker-compose.yml  +  single.yml  (adds rcx-mongo)
   ✅ merged config valid; services: crud doc es esa handler jep kafka l1xform l2handler l2xform
      mcp membermerge nifi rcx-mongo registry ui verdaccio zk

NEW multi stack   =  backend-multi.yml (zk, kafka, kafdrop, rabbitmq, mongo replicas)
                   + mep-single.yml     (adds service "q", tweaks crud)
                   + docker-compose-multi.yml
                   + mongo-multi.yml    (rcx-mongo + 2 replicas, restart policies)
                   + local.yml          (developer overrides: mount your source code, ports, log levels)
   ✅ merged config valid (with WORK_DIR set); services: ahr ahs crud fx-metadata fx-ui handler jmep
      kafdrop kafka l1xform l2handler l2xform mahandler mcp memberdata membermerge mongors1n1
      mongors2n1 q rabbitmq rcx-mongo ui zk
```
Evidence that the multi stack is what you actually use: `docker compose ls` on this machine shows project **`docker`** running from exactly these five files: `backend-multi.yml, mep-single.yml, docker-compose-multi.yml, mongo-multi.yml, local.yml`.

**Overriding rule:** when two files define the same service, Compose merges them key by key; *later file wins* on the same key (for example `local.yml` changes `crud` environment and adds volumes without redefining the whole service). That is why `local.yml` is so short.

---

## 3. What a beginner must learn (ordered by importance)

### 3.1 Concepts
1. Image vs container (image = frozen package; container = running copy)
2. Registry (Docker Hub, **AWS ECR** – your Dockerfiles pull `…dkr.ecr.us-west-2.amazonaws.com/…` bases, so `aws ecr` login is required)
3. Dockerfile and **build context** (`build: context:`)
4. Port mapping `HOST:CONTAINER` (first = your machine, second = inside the container; second is the service's own port)
5. Volumes and bind mounts (`./local/path:/in/container`) – data and code sharing
6. Networks and **service-name DNS** (`crud`, `kafka`, `rcx-mongo` are host names inside the compose network)
7. Environment variables and `.env` substitution (`${VAR}`)
8. `depends_on` (start order, *not* "ready")
9. Resource limits (`deploy.resources.limits`)
10. Compose **project name** and **merging several `-f` files**
11. Healthchecks and restart policies
12. TLS certificates mounted into containers (`/certs` in this project)

### 3.2 Commands (learn in this order)
| Level | Command | Use |
|---|---|---|
| 1 | `docker ps`, `docker ps -a` | what is running / existed |
| 1 | `docker images` | local images |
| 1 | `docker logs -f --tail=100 <container>` | read logs |
| 1 | `docker exec -it <container> bash` | shell inside (`bin/go <name>` in this repo does it) |
| 1 | `docker stop/start/restart/rm <container>` | lifecycle |
| 2 | `docker compose -f A.yml [-f B.yml …] config` | **validate + show merged result** (safe, changes nothing) |
| 2 | `… config --services` | list service names |
| 2 | `… build [service]` | build images from `build:` |
| 2 | `… up -d [service…]` | start (all or chosen) in background |
| 2 | `… ps` | project status |
| 2 | `… logs -f <service>` | service logs |
| 2 | `… stop / down` | stop / remove containers (`down -v` also deletes volumes ⚠️) |
| 3 | `docker volume ls`, `docker network ls`, `docker system df` | storage and networks |
| 3 | `docker image prune`, `docker volume rm …` | cleanup (⚠️ destructive; `bin/clearvols` removes dangling volumes) |
| 3 | `docker compose pull`, `docker login`, `aws ecr get-login-password` | registries |

> In the RCX Vagrant dev box the docs use an alias **`comp`** = `docker-compose` (e.g. `comp build`, `comp up -d rcx-mongo kafka`, `comp up -d`, `comp ps`). On this machine `comp` is not defined – use `docker compose …`.

---

## 4. Checklist: adding a new image/service

| # | Check | Why / how |
|---|---|---|
| 1 | **Image + exact tag** (not `latest`) from a trusted source (Official / Verified, or your ECR) | repeatable builds; `kafdrop:latest` in `backend-multi.yml` is an example of what to avoid |
| 2 | **Container port(s)** the app listens on | read the image page / Dockerfile `EXPOSE`; this is the 2nd number in `ports` |
| 3 | **Free host port** | `ss -ltn \| grep <port>`; existing map: 3000 crud, 3001 memberdata, 3003 fx-metadata, 80 ui, 8080 mcp, 8084 fx-ui, 8090 kafdrop, 9031 ahs, 9032 ahr, 9077 jmep, 2181 zk, 9092 kafka, 27017–27019 mongo, 5672/15672 rabbitmq |
| 4 | **Required env vars** (DB URL, Kafka address, secrets) | image docs; put secrets in `.env` and reference `${VAR}` |
| 5 | **Dependencies** (`depends_on`) and the **service names** to call (`http://crud:3000`) | names are DNS hosts |
| 6 | **Data path to persist** → volume | else data is lost on `down` |
| 7 | **TLS/cert files** needed → mount `./build/ssl_create/ssl:/certs` | all RCX services use TLS to Kafka/Mongo |
| 8 | **Build args / private repos** (`GITCREDS`, `NEXUS_*`) | add `${VAR?message}` so a missing value fails loudly |
| 9 | **Resource limits** (`cpus`, `memory`) | each service here is capped at 1 CPU / 4 GB; add JVM `-Xmx` for Java |
| 10 | **Restart policy**, healthcheck | `unless-stopped` for long-lived services |
| 11 | **Architecture/OS** (linux/amd64 vs arm64) | wrong arch = "exec format error" |
| 12 | **Licence & size/memory** | e.g. Elasticsearch/Oracle need GBs |
| 13 | **Which file?** | shared building block → `backend-multi.yml`/own file; personal tweak → `local.yml`; never edit the others for a private test |
| 14 | **Validate before starting** | `docker compose -f … config -q` then `up -d <service>` only that service |
| 15 | **Name clashes** | unique service/container names, unique host ports (this machine already runs other projects' containers) |

---

## 5. Line-by-line: `docker-compose.yml` (original stack)

> The file is 574 lines because **one block is repeated for eight Node.js services** (`crud, es, esa, handler, l2xform, l1xform, l2handler, membermerge`) that use the *same image* started with different `PROCFILE` values. I explain the first block line by line, then give a table of what is different per service. Nothing in later blocks introduces a new kind of line.

### 5.1 Top of the file
| Line | Meaning |
|---|---|
| `version: '3.0'` | Old Compose file-format version. **Obsolete** – Compose v2 ignores it and prints a warning (✅ seen). Safe to delete. |
| `services:` | Start of the list of containers. Each indented name below is one service. |

### 5.2 The `crud` service (the central REST API) – every line type
```yaml
crud:                                   # service name = DNS host name "crud" on the compose network
  build:                                # how to BUILD the image (instead of pulling a ready one)
    context: ./build/api                #   folder sent to Docker as build input (contains the Dockerfile)
    args:                               #   build-time variables passed to the Dockerfile (ARG)
       NAME:                            #   empty = take value from your shell environment, or blank
       EMAIL:
       BRANCH:                          #   git branch to bake in
  image: rcx-api                        # name given to the built image; ALSO shared by es, esa, handler… (same code, different job)
  deploy:
    resources:
      limits: { cpus: '1', memory: 4G } # hard cap: 1 CPU core, 4 GB RAM
  environment:                          # variables visible inside the container (app configuration)
    PROCFILE: CRUD-API                  #   which process this container runs (the image can start many roles)
    MODE:                               #   empty here; "multi" in the new file
    UI_URL: http://10.10.100.101        #   address of the UI (the dev VM's IP) for links/CORS
    DB_URL: mongodb://test:<pwd>@rcx-mongo:27017/test   # MongoDB connection (host = service name rcx-mongo)
    MAX_WAIT: 300                       #   seconds the start-up script waits for dependencies (Mongo/Kafka)
    GIT_PULL:                           #   if set, the container pulls fresh code at start
    GIT_BRANCH:
    # DB_INIT: 1                        #   (commented out) would initialise the DB on start
    JWT_SECRET / JWT_PL_SECRET          #   secrets used to sign login tokens (dev values in the file)
    EMAIL_AUTH_PASS                     #   SMTP password for outgoing mail (dev value)
    KAFKA_CONNECTION_STRING: "kafka:9092"   # Kafka broker address (service "kafka", port 9092)
    KAFKA_LEVEL_ONE_QUEUE: "level-one"      # Kafka topic names this service uses
    KAFKA_MEMBER_HANDLER_QUEUE: member-handler-queue
    NODE_ENV: development               #   Node.js mode
    BLUEBIRD_WARNINGS: 0                #   silence the Bluebird promise-library warnings
    KAFKA_CA_CHAIN_FILE: /certs/ca-cert         # TLS: CA to trust for Kafka
    KAFKA_CLIENT_CERT_FILE: /certs/crud.pem     # TLS: this client's certificate
    KAFKA_CLIENT_KEY_PASS: <dev password>       # password of the client key
    KAFKA_ENABLE_TLS: "true"  KAFKA_TLS_VALIDATE: "true"   # use TLS and verify the server certificate
    CA_CHAIN_FILE / DB_CA_CHAIN_FILE: /certs/mongodb-ca.pem      # TLS for MongoDB
    DB_CLIENT_CERT_FILE: /certs/mongodb-client-LocalDev.pem
    DB_CLIENT_KEY_PASS: <dev password>
    DB_ENABLE_TLS: "true"  DB_TLS_VALIDATE: "true"
  depends_on:
    - rcx-mongo                         # start rcx-mongo first (start order only, not "ready")
  ports:
    - "3000:3000"                       # YOUR_MACHINE:3000 → container:3000 (REST API)
  volumes:
    - ./build/ssl_create/ssl:/certs     # bind mount: local cert folder appears inside at /certs
```
Key points: an **empty value** (`NAME:`) means "use the value from my shell or `.env`, else empty"; `"3000:3000"` is quoted so YAML doesn't misread it; **all TLS files are mounted from one local folder** `build/ssl_create/ssl` – create/refresh certificates there first (see `docs/kafka-ssl.md`, `docs/mongo-ssl.md`).

### 5.3 What differs per Node service
All of: `build` (same context), `image: rcx-api`, 1 CPU/4 GB, TLS settings, `depends_on: rcx-mongo`, `volumes: ssl:/certs`. The extras:

| Service | `PROCFILE` | Role (from the variables it sets) | Extra lines |
|---|---|---|---|
| `crud` | `CRUD-API` | main REST API, publishes to Kafka | `ports: 3000:3000` |
| `es` | `EVENTSOURCE` | event-source consumer (topic `event-source`, group `event-source-consumer-group`) | `links: kafka:kafka, crud:rcx-api` |
| `esa` | `EVENTSOURCEACTIVITY` | event-source for activities (`activity-result-queue`) | `links` as above |
| `handler` | `ACTIVITY-HANDLER` | processes activities (calls `http://crud:3000/api/v1`; has `ADMIN_USERNAME/PASSWORD` for the API) | `links` |
| `l1xform` | `LEVEL-ONE-TRANSFORM` | level-1 transform (topic `level-one`) | `links` |
| `l2xform` | `LEVEL-TWO-TRANSFORM` | level-2 transform (topic `level-two`) | `links` |
| `l2handler` | `LEVEL-TWO-HANDLER` | handles level-2 messages | `links` |
| `membermerge` | `MEMBER-MERGE` | merges duplicate members; uses `KAFKA_ERROR_MESSAGE_QUEUE` | `links` |

`links:` (e.g. `kafka:kafka`, `crud:rcx-api`) is a **legacy** feature that creates an alias hostname (`crud` also reachable as `rcx-api`). In Compose v2 every service is already reachable by its name; `links` is only needed for those *aliases*.

### 5.4 Front-end and utility services
| Service | Image | Lines worth knowing |
|---|---|---|
| `ui` | built from `./build/ui` → `rcx-ui` | `REST_URL: http://crud:3000`, `ANALYTICS_URL: …/analytics` tell the browser app where the API is; `ports: 80:3000` – UI at `http://<host>/`; `GIT_UI_BRANCH` UI branch |
| `mcp` | `./build/mcp` → `rcx-mcp` | member-care portal; `ports: 8080:4200`; `NEW_RELIC_LOG_LEVEL` monitoring agent log level |
| `doc` | `./build/doc` → `rcx-doc` | documentation site; `3090:3000` |
| `verdaccio` | `./build/verdaccio` → `verdaccio` | **private npm registry**; `hostname`, fixed `container_name: "verdaccio"`, port `4873`, mounts config `./build/verdaccio/conf:/verdaccio/conf` |
| `nifi` | `./build/nifi` → `rcx-nifi` | Apache NiFi data-flow tool; `hostname: rcxdev.nifi`; ports `8085→8080`, `443→8443`; `links: kafka, registry:rcxdev.registry` |
| `registry` | `./build/nifi-registry` → `rcx-nifi-registry` | NiFi Registry (versioning for flows); ports `18080`, `18443` |

### 5.5 Messaging and Java services
| Service | Lines |
|---|---|
| `zk` | `image: wurstmeister/zookeeper` (pulled ready-made, **no build**), `ports: 2181:2181`. ZooKeeper = Kafka's coordinator in this old Kafka. |
| `kafka` | `build: build/kafka-docker` (Dockerfile starts `FROM …ecr…/rcx-localdev:kafka`), `hostname: rcx-kafka`, `ports: 9092:9092`, `links: zk:zk`. **Environment:** `KAFKA_CREATE_TOPICS: "event-source:10:1,member-handler-queue:10:1,…"` creates topics at boot in the form `name:partitions:replicas` (here 10 partitions, 1 replica); `HOSTNAME_COMMAND: 'echo kafka'` = advertise the host name `kafka`; `KAFKA_LOG_MESSAGE_FORMAT_VERSION: "0.9.0.0"` = old message format for compatibility; `KAFKA_ZOOKEEPER_CONNECT: "zk:2181"`. **Volumes:** `/var/run/docker.sock:/var/run/docker.sock` (lets the container talk to the Docker daemon – powerful, avoid elsewhere), the SSL folder to `/kafka/ssl`, and `server.properties` to `/tmp/server.properties` (the TLS broker config). |
| `jep` | Java **event publisher** (reads the Mongo **oplog** and publishes changes to Kafka). `build.args` includes `NEXUS_REPO`, `NEXUS_USERNAME: ${NEXUS_USERNAME}`, `NEXUS_PASSWORD` – credentials to download Java artifacts at build time (taken from `.env`). Environment: `CHECK_POINT_DB_URL` (where it saves progress), `OPLOG_DB_URL` (the Mongo `local` oplog, replica set `rs0` across `rcx-mongo, mongors1n1, mongors2n1`), `MONGO_SSL_ENABLED` + trust/keystore JKS files (Java uses **JKS keystores** instead of PEM), `PARTITIONS_COUNT`, `TOPIC_NAME: member-handler-queue`, `NS_FILTER: members` (only the `members` collection), `KAFKA_*` TLS settings, `KAFKA_SECURITY_PROTOCOL: SSL`, `JAVA_OPTS: -Xms256m -Xmx512m` (JVM heap min/max). `depends_on: kafka, rcx-mongo`. Commented lines (`# GIT_URI …`) are unused options. |

---

## 6. Line-by-line: `docker-compose-multi.yml` (multi-tenant stack)

Same structure as section 5. **Only the differences and new lines** are explained – anything not listed behaves exactly as in section 5.

### 6.1 New kinds of lines
| Line | Meaning |
|---|---|
| `GITCREDS: "${GIT_USERNAME?GIT_USERNAME hasn't been set}:${GIT_PASSWORD?…}"` | Build arg composed from `.env`. `${VAR?message}` = **stop with this message if VAR is unset** – no silent empty credentials. Used so the Dockerfile can `git clone` private repos. (Some services use the plain form `"$GIT_USERNAME:$GIT_PASSWORD"` which does *not* fail on blank.) |
| `NEXUS_REPO / NEXUS_USERNAME / NEXUS_PASSWORD: "${…?… Please set this value in '.env' file and re-run}"` | Same pattern for the Nexus artifact repository (Java builds). |
| `restart: unless-stopped` (on `crud`) | Restart after crash/reboot unless manually stopped. |
| `MODE: multi` | Tells the app to run in multi-tenant mode. |
| `START_FROM: web / api / handler` | Which part of the code base this container starts (`web` = REST server, `api` = REST-compat API, `handler` = background handler). |
| `ACTIVITY_DB_URL…`, `ACTIVITY_HISTORY_MODE: Primary` | A **second database `activity`** for activity history, and which mode it runs in. |
| `…/bp-main?authSource=test&replicaSet=rs0` | Mongo URL with **replica set** `rs0`, listing all three nodes; `authSource` = which DB holds the user; **`bp-main` = the main tenant DB**. |
| `ENABLE_NEW_RELIC`, `NEW_RELIC_LICENSE_KEY: ""`, `NEW_RELIC_APP_NAME` | New Relic monitoring agent (disabled here). |
| `LOG_LEVEL: TRACE`, `LOG_TIMING`, `RCX_AUTO_INDEX: "true"`, `RCX_FOREVER: "true"` | Logging verbosity, auto-create Mongo indexes, auto-restart the Node process on crash. |
| `OKTA_ENABLED` (in `local.yml`) | Turns single sign-on off for local dev. |

### 6.2 Services (15 in this file + what they come from)
| Service | Image | Port (host→container) | What it is / key lines |
|---|---|---|---|
| `crud` | `rcx-api` | 3000→3000 | REST API, multi-tenant, `restart: unless-stopped`, replica-set Mongo URLs, `PROCESSOR_API_URL`/`CRUD_URL` self-references |
| `memberdata` | `rcx-rest-compatability` | 3001→3000 | REST **compatibility** API (`PROCFILE: API`, `START_FROM: api`, `LOG_LEVEL: TRACE`); has `MAIN_DB_*` settings = connection to the main tenant DB |
| `handler` | `rcx-api` | – | activity handler (`START_FROM: handler`, `KAFKA_MEMBER_ACTIVITY_HANDLER`, `PARALLEL_HISTORY_MODE: "false"`) |
| `mahandler` | `rcx-api` | – | **member-achievements** handler (`PROCFILE: MEMBER-ACHIEVEMENTS-HANDLER`) – new vs old file |
| `l1xform`, `l2xform`, `l2handler`, `membermerge` | `rcx-api` | – | same roles as the old file, now with `MODE: multi`, replica-set URLs, `GITCREDS` |
| `ui` | `rcx-ui` | 80→3000 | adds `ACTIVITY_HISTORY_MODE`, `AH_REST_COMPATIBILITY_URL: http://memberdata:3000`; links to `memberdata` |
| `mcp` | `rcx-mcp` | 8080→4200 | member-care portal; `PORT: 4200`, JWT secrets |
| `jmep` | `rcx-event-pub` | 9077→9091 | Java **member event publisher** (`SUB_SERVICE: member`, `NS_FILTER: test.members`, `PARTITIONS_COUNT: 3`, **Helix** cluster `HELIX_CLUSTER_NAME` for coordination, `EVENT_PUBLISHER_REST_PORT: 9091`, `ACTUATOR_*` for the Spring management endpoint). Two commented siblings `jaep`, `ahep` (all-events / activity-history publishers) are **disabled** – uncomment to use. |
| `ahs` | `rcx-activity-history-stream` | 9031→9031 | Java **activity-history stream** (Kafka Streams: `NUM_STREAM_THREADS: 2`, `RUN_PARALLEL`, input topic `member-handler-queue`, output `member-activity-handler`, calls `RCX_BASEURL: http://crud:3000`) |
| `ahr` | `rcx-activity-history-rest` | 9032→9032 | Java **activity-history REST** service; uses RabbitMQ (`RABBITMQ_HOST: rabbitmq`, `RABBITMQ_PORT: 5672`, `…SSL_ENABLED: "false"`); `depends_on: kafka, rcx-mongo, rabbitmq, crud` |
| `fx-metadata` | `rcx-fx-metadata` | 3003→3000 | feed-x metadata API (`PROCFILE: fx-metadata`) |
| `fx-ui` | `rcx-feedx-ui` | 8084→4200 | feed-x UI; `FX_METADATA_URL: http://fx-metadata:3000`, `FX_METADATA_VERSION: /api/v1` |
| *(not in this file)* | | | `zk`, `kafka`, `kafdrop`, `rabbitmq`, `mongors1n1`, `mongors2n1`, `rcx-mongo`, `q` come from the other four files |

### 6.3 The companion files (needed to run the multi stack)
**`backend-multi.yml`** – `zk` (`zookeeper:3.7.0`), `kafka` (same custom build; topic list now also has `member-activity-handler`; `depends_on: zk`), **`kafdrop`** (web UI for browsing Kafka topics at `localhost:8090`; `KAFKA_BROKERCONNECT: kafka:9092`; `KAFKA_PROPERTIES` = a base64-encoded blob of SSL client settings; `JVM_OPTS: -Xms32M -Xmx64M`; image tag `latest`), **`rabbitmq`** (`rabbitmq:3.7.8-management`, ports `5672` and web UI `15672`), and the three Mongo nodes.
**`mongo-multi.yml`** – `rcx-mongo` (`ROLE: master`, `SLAVE1/SLAVE2` names), `mongors1n1`/`mongors2n1` (`ROLE: slave`), fixed `container_name`/`hostname`, `restart: unless-stopped`, host ports `27017/27018/27019`. The master `depends_on` and `links` the two replicas so they are created first.
**`mep-single.yml`** – adds service **`q`** (`PROCFILE: MEMBER-EVENT-PUBLISHER`, the Node-based oplog→Kafka publisher) and sets extra Mongo URLs on `crud`.
**`local.yml`** – developer overrides: mounts your source folders (`$WORK_DIR/rle-ui`, `$WORK_DIR/rle-api`, …) **into** the containers so code edits show up without rebuilding, opens debugger ports `5858/5959` on `crud`, sets `LOG_LEVEL: debug`, `OKTA_ENABLED: 'false'`. Needs the shell variable **`WORK_DIR`** (✅ without it `$WORK_DIR` is blank).

---

## 7. How to execute

> I validated the YAML only (✅ `config` for the old and the multi combinations). I did **not** run `build`/`up`: the Dockerfiles pull private ECR images and need your Git/Nexus credentials, and several containers from this stack are already running on the machine.

### 7.0 Prerequisites (both stacks)
1. Docker + Compose v2 (`docker compose version`).
2. **Log in to AWS ECR** (Dockerfiles `FROM …dkr.ecr.us-west-2.amazonaws.com/…`). Per `docs/dev-setup.md`, configure an `aws` profile `docker-registry`, then log in with the **ECR token login** command your AWS CLI version supports, e.g.:
   `aws --profile docker-registry ecr get-login-password --region us-west-2 | docker login --username AWS --password-stdin 254847454774.dkr.ecr.us-west-2.amazonaws.com`
3. Fill `~/rcx/rcx-devops/docker/.env` with `NEXUS_USERNAME`, `NEXUS_PASSWORD`, `NEXUS_REPO` (e.g. `rcx-snapshots`), `GIT_USERNAME`, `GIT_PASSWORD` (personal Git credentials – required by `${VAR?…}`). **Never commit `.env`.**
4. Generate/copy the TLS certificates into `build/ssl_create/ssl` (`docs/kafka-ssl.md`, `docs/mongo-ssl.md`).
5. For `local.yml`: `export WORK_DIR=$HOME/rcx` (folder that holds `rle-ui`, `rle-api`, … repos).

### 7.1 Old stack (`docker-compose.yml` + `single.yml`)
```bash
cd ~/rcx/rcx-devops/docker
F="-f docker-compose.yml -f single.yml"
docker compose $F config -q                 # validate
docker compose $F build crud                # build ONE service (a full build takes very long)
docker compose $F up -d rcx-mongo zk kafka  # data layer first
#   wait a few minutes; load data (docs/mongo-ssl.md)
docker compose $F up -d                     # everything
docker compose $F ps
docker compose $F logs -f crud
docker compose $F down                      # stop + remove (data in volumes kept)
```
(`comp` in the Vagrant box = this command with `docker-compose` and the default files.)

### 7.2 Multi stack (the five files you already run)
```bash
cd ~/rcx/rcx-devops/docker
export WORK_DIR=$HOME/rcx
M="-f backend-multi.yml -f mep-single.yml -f docker-compose-multi.yml -f mongo-multi.yml -f local.yml"
docker compose $M config -q                       # validate (✅ passes)
docker compose $M config --services               # see the 23 merged services
docker compose $M build crud ui                   # build only what you need
docker compose $M up -d rcx-mongo mongors1n1 mongors2n1 zk kafka   # data layer first
docker compose $M up -d                            # then everything
docker compose $M ps
docker compose $M logs -f crud handler
docker compose $M restart crud                     # after config change
docker compose $M stop                             # stop all, keep containers
docker compose $M down                             # remove containers (volumes kept)
```
Order matters because `depends_on` only waits for *start*, not for Mongo to finish initialising its replica set – hence the "wait a few minutes" step in the docs.

**Useful URLs (host ports):** UI `http://localhost:80`, member portal `:8080`, feed-x UI `:8084`, API `:3000`, REST-compat `:3001`, fx-metadata `:3003`, Kafdrop `:8090`, RabbitMQ UI `:15672`, activity-history stream/rest `:9031`/`:9032`.

### 7.3 Helper scripts in `docker/bin`
`bin/go <service>` → `docker exec -it --user $(id -u) rcx_<service>_1 bash` (shell into a container; works with the compose naming `rcx_<service>_1`); `bin/clearvols` → `docker volume rm $(docker volume ls -qf dangling=true)` (⚠️ deletes unused volumes); `bin/clearlogs`. (`bin/load-demo` and `load-heroku` use old external demo databases – not part of normal start-up.)

---

## 8. Common problems

| Symptom | Cause → fix |
|---|---|
| `service "x" depends on undefined service "rcx-mongo"` | you passed only one `-f` file → add the companion files (section 2) |
| `GIT_USERNAME hasn't been set` | fill `docker/.env` |
| `pull access denied … ecr …` / `no basic auth credentials` | ECR login expired → repeat 7.0 step 2 |
| `port is already allocated` (3000, 27017, 9092, 80…) | another container/process uses it → `ss -ltn`, stop it or change the **left** port number |
| Services start but can't reach Mongo | replica set not ready yet → wait, check `docker compose $M logs rcx-mongo` |
| TLS / certificate errors | files missing in `build/ssl_create/ssl` or password mismatch |
| `the attribute 'version' is obsolete` | harmless; delete the `version:` line |
| Edits to code not visible | you didn't include `local.yml` (bind mounts) or `WORK_DIR` unset |

## 9. Honest status of this document
- ✅ Verified by running: both files fail alone with the "undefined service" errors; the old+`single.yml` and the five-file multi combinations validate and list the services shown; project `docker` on this machine uses the five-file combination.
- ✅ Read in full for structure: service lists, ports, depends_on, images, build args; the repeated Node blocks were compared, not read 8 times line by line.
- ⚠️ Not run: `build`, `up`, ECR login, data loading, any container behaviour. Roles of the services are inferred from their `PROCFILE`, topic names and URLs – confirm with your team's wiki for business meaning.
- No secret values appear in this document.
