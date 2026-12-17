# **Docker Commands – Complete Practical Reference**

This reference covers Docker commands for Ubuntu 24.04, from beginner to advanced usage.

Each command includes:

1. **Command** – Actual Docker command.
2. **Full Description** – What it does and how it works.
3. **Example** – A practical command you can execute.
4. **Expected Output** – Illustrative output assuming a successful execution.

The examples use common images such as `nginx`, `ubuntu`, `mysql`, `redis`, `postgres` and `hello-world`.

**Important:** Container IDs, image IDs, timestamps, IP addresses and generated names will differ on your machine. Expected outputs below are representative, not guaranteed exact output.

## **1. Docker installation and system information**

| Command                  | Full Description                                                                                                                             | Example                  | Expected Output (assuming successful execution)            |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------- |
| `docker --version`       | Displays the installed Docker CLI version.                                                                                                   | `docker --version`       | `Docker version 28.x.x, build abc1234`                     |
| `docker version`         | Displays both Docker Client and Docker Server versions. Useful for identifying client/server version mismatches.                             | `docker version`         | `Client: Docker Engine ... Server: Docker Engine ...`      |
| `docker info`            | Displays detailed Docker Engine information, including storage driver, container count, image count, architecture and runtime configuration. | `sudo docker info`       | `Containers: 2`<br>`Images: 5`<br>`Server Version: 28.x.x` |
| `docker system info`     | Alias for displaying Docker system information.                                                                                              | `docker system info`     | Docker Engine system details.                              |
| `docker compose version` | Displays the installed Docker Compose plugin version.                                                                                        | `docker compose version` | `Docker Compose version v2.x.x`                            |
| `docker buildx version`  | Displays the Docker Buildx version.                                                                                                          | `docker buildx version`  | `github.com/docker/buildx v0.x.x`                          |
| `docker context ls`      | Lists available Docker contexts and identifies the currently selected Docker endpoint.                                                       | `docker context ls`      | `default *`                                                |
| `docker context show`    | Displays the currently active Docker context.                                                                                                | `docker context show`    | `default`                                                  |
| `docker system df`       | Displays Docker disk usage for images, containers, volumes and build cache.                                                                  | `docker system df`       | `Images: 3.2GB`<br>`Containers: 250MB`                     |
| `docker help`            | Displays available Docker commands and general help.                                                                                         | `docker help`            | Lists Docker management commands.                          |
| `docker COMMAND --help`  | Displays detailed help for a particular Docker command.                                                                                      | `docker run --help`      | Displays all available `docker run` options.               |

## **2. Docker image management commands**

Docker images are read-only templates used to create containers.

[Understanding Docker Image Layers: Optimizing Build Performance - DEV Community](https://images.openai.com/static-rsc-4/WhWSIUhezBh3JmIhqlFVAOlX-wtYgxius2dwCbtYLVy0wT8rK8eRecNXFeF8ydw7XQZZHmp-sSfaENZQLUZlW-P-B9Oct3qx8nwIjaj9m_N-K6xXbRx2T3YHHFOGcc87M5qOD34_-acp-eqfGQZrCXWjpZT3sYVNHk3aKbUV-DQ?purpose=inline)

[Shipping an image - Docker for Serverless Applications \[Book\]](https://images.openai.com/static-rsc-4/w6iBVNMgpmX-EuqQdbfn-Bp7PvqzvDAMbe7060oVWv1qDM0l59OU9tmTJaJXphkCClNatETf-k5cQyEL09nphYhUmxX6A7WPN8lcIvNHqXldf7fGveS1GOIJOsDsEs59sfLKKmJM_Y0NC25qJkNe8w7ubec3qxa2DeWbfKYHjsA?purpose=inline)

[Docker Introduction — Techologies for Advanced Programming](https://images.openai.com/static-rsc-4/zPILkN1bzuV2Wp1A3jFj9PLz4eIvzX5B2ev_CCI46Y_I836RtK5arcSZjGExpF5HsuQqZimaWvvrqG2PKlQZAiWMl17uDX6rZJMU4IVE_pXtsprqlTlPg6FYquwBd3mzEveZ_wtO1-GY5cw5tUnruStW2XhvqxprW-bZ-VapWVc?purpose=inline)

7

| Command                   | Full Description                                                                                                       | Example                                 | Expected Output (assuming successful execution)               |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------- |
| `docker images`           | Lists locally downloaded Docker images, including repository, tag, image ID, creation date and size.                   | `docker images`                         | `REPOSITORY TAG IMAGE ID SIZE`<br>`nginx latest abc123 192MB` |
| `docker image ls`         | Alternative command for listing local Docker images.                                                                   | `docker image ls`                       | Lists all local images.                                       |
| `docker pull`             | Downloads an image from a Docker registry such as Docker Hub.                                                          | `docker pull nginx:latest`              | `Status: Downloaded newer image for nginx:latest`             |
| `docker pull IMAGE:TAG`   | Downloads a particular image version instead of relying on the latest tag.                                             | `docker pull mysql:8.4`                 | `Status: Downloaded newer image for mysql:8.4`                |
| `docker search`           | Searches Docker Hub for publicly available images matching a keyword.                                                  | `docker search redis`                   | Displays Redis repositories and descriptions.                 |
| `docker image inspect`    | Displays detailed image metadata, including layers, environment variables, exposed ports, entrypoint and architecture. | `docker image inspect nginx`            | JSON containing image configuration.                          |
| `docker image history`    | Displays the image layers and commands used to create the image.                                                       | `docker image history nginx`            | `IMAGE CREATED BY SIZE` followed by image layers.             |
| `docker tag`              | Creates another repository name or tag for an existing image without rebuilding it.                                    | `docker tag nginx:latest mynginx:v1`    | No output; new tag is created.                                |
| `docker rmi`              | Removes one or more local images. An image cannot normally be removed while referenced by a container.                 | `docker rmi mynginx:v1`                 | `Untagged: mynginx:v1`                                        |
| `docker image rm`         | Alternative syntax for removing images.                                                                                | `docker image rm nginx:latest`          | `Untagged: nginx:latest`                                      |
| `docker image prune`      | Removes dangling images that are not tagged or referenced by containers.                                               | `docker image prune`                    | `Total reclaimed space: 350MB`                                |
| `docker image prune -a`   | Removes all images not referenced by existing containers.                                                              | `docker image prune -a`                 | `Total reclaimed space: 1.5GB`                                |
| `docker save`             | Exports one or more Docker images into a TAR archive for transfer or backup.                                           | `docker save -o nginx.tar nginx:latest` | No output; `nginx.tar` is created.                            |
| `docker load`             | Imports Docker images from an archive created using `docker save`.                                                     | `docker load -i nginx.tar`              | `Loaded image: nginx:latest`                                  |
| `docker manifest inspect` | Displays multi-platform image manifest information when supported by the registry.                                     | `docker manifest inspect nginx:latest`  | Displays manifest JSON.                                       |

## **3. Docker container creation and execution commands**

A container is a running or stopped instance of an image.

[Docker Image vs Container — Explained in Simple Terms | by Moinul Hossain | Feb, 2026 | Medium](https://images.openai.com/static-rsc-4/1oo3nIv-RbVLwtK55Yl4_7fuEwXSAZCuZwYaJyyXqUKvQ7pBBQcXLCDAy49e2j-a8G21TD62CMPpJHJNuSzFOP30lm_ID080Nk4vacLRkjgZGgDjhdslShXTG8FPr_yu3k6EY7zk6RCP8ruRVq4BUqrXs3ZAznTl8llC3ImACas?purpose=inline)

[The Docker Container Lifecycle | Docker made easy #3 | by Farhim Ferdous | TechMormo | Medium](https://images.openai.com/static-rsc-4/vkBy9LrYTHv1eZBkCY1j_RNtPmrY4OUuquxFVaZaJE9yDSVnuszE5pAgdJdgKM4PCM_rU9s3e8Se3kChEaZQ4Hs903EDgn6QrL66KxBhRUUCPtusB-Ga5HLz2juRYF1ZsFQkj-01NxeNaVWuMbQXUaN25TvIl20j9bGIEafKZ8c?purpose=inline)

[PPT - Docker PowerPoint Presentation, free download - ID:8978514](https://images.openai.com/static-rsc-4/2t5jssWuEVhW6j_x1THexrkCC1KDPJptTliOhAajg9NZ2ZcbD69JVXaUdUDIvvmNp_DPmfJZ3h4cwSCZ3Qr3oSzxx24uIsjQHnvdXlwT76eQIKyvulcDpZksSO2QmaV38ze1JdWTmBYyB47k0Bt36eg-8FXh2L1RLtT_6JDiKpo?purpose=inline)

6

| Command                  | Full Description                                                                                                       | Example                                        | Expected Output (assuming successful execution)   |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------- |
| `docker run IMAGE`       | Creates and starts a new container from an image. Runs in the foreground by default.                                   | `docker run hello-world`                       | Displays `Hello from Docker!` and exits.          |
| `docker run -d IMAGE`    | Creates and starts a container in detached mode, allowing the terminal to be used for other commands.                  | `docker run -d nginx`                          | `eebf873b6fc4...`                                 |
| `docker run -it IMAGE`   | Runs a container interactively with a terminal attached.                                                               | `docker run -it ubuntu bash`                   | `root@container:/#`                               |
| `docker run --name`      | Assigns a custom name to a container instead of using an automatically generated name.                                 | `docker run -d --name my-nginx nginx`          | `a8c123...`                                       |
| `docker run -p`          | Maps a host port to a container port, making the application accessible from the host.                                 | `docker run -d -p 8080:80 nginx`               | `Container ID`                                    |
| `docker run -P`          | Publishes all ports exposed by the image to randomly allocated host ports.                                             | `docker run -d -P nginx`                       | `Container ID`                                    |
| `docker run --rm`        | Automatically removes the container after its process exits.                                                           | `docker run --rm hello-world`                  | Displays Hello from Docker; container is removed. |
| `docker run --restart`   | Configures the container restart policy. Supported policies include `no`, `always`, `unless-stopped` and `on-failure`. | `docker run -d --restart unless-stopped nginx` | `Container ID`                                    |
| `docker run -e`          | Passes environment variables into a container.                                                                         | `docker run -d -e APP_ENV=development nginx`   | `Container ID`                                    |
| `docker run --env-file`  | Loads environment variables from a specified file.                                                                     | `docker run -d --env-file .env nginx`          | `Container ID`                                    |
| `docker run -v`          | Mounts a host directory or Docker volume into the container.                                                           | `docker run -d -v mydata:/data nginx`          | `Container ID`                                    |
| `docker run --network`   | Connects the container to a specified Docker network.                                                                  | `docker run -d --network mynetwork nginx`      | `Container ID`                                    |
| `docker run --memory`    | Limits the maximum memory available to a container.                                                                    | `docker run -d --memory=512m nginx`            | `Container ID`                                    |
| `docker run --cpus`      | Limits the CPU resources available to a container.                                                                     | `docker run -d --cpus=1.5 nginx`               | `Container ID`                                    |
| `docker create`          | Creates a container without starting it. The container remains in the created state.                                   | `docker create --name test-nginx nginx`        | `Container ID`                                    |
| `docker start`           | Starts an existing stopped or created container.                                                                       | `docker start test-nginx`                      | `test-nginx`                                      |
| `docker restart`         | Stops and starts an existing container.                                                                                | `docker restart test-nginx`                    | `test-nginx`                                      |
| `docker stop`            | Gracefully stops a running container by sending its configured stop signal and waiting for the timeout.                | `docker stop test-nginx`                       | `test-nginx`                                      |
| `docker kill`            | Immediately sends a signal to terminate a container, using SIGKILL by default.                                         | `docker kill test-nginx`                       | `test-nginx`                                      |
| `docker pause`           | Suspends all processes running inside a container.                                                                     | `docker pause test-nginx`                      | `test-nginx`                                      |
| `docker unpause`         | Resumes processes previously suspended using `docker pause`.                                                           | `docker unpause test-nginx`                    | `test-nginx`                                      |
| `docker rename`          | Changes the name of an existing container.                                                                             | `docker rename test-nginx production-nginx`    | No output; container renamed.                     |
| `docker rm`              | Removes a stopped container.                                                                                           | `docker rm test-nginx`                         | `test-nginx`                                      |
| `docker rm -f`           | Forcefully removes a container, stopping it first if necessary.                                                        | `docker rm -f test-nginx`                      | `test-nginx`                                      |
| `docker container prune` | Removes all stopped containers.                                                                                        | `docker container prune`                       | `Total reclaimed space: 120MB`                    |

## **4. Docker container monitoring and inspection commands**

These commands help you understand container status, resource consumption, configuration and application output.

| Command                    | Full Description                                                                                                                                | Example                                          | Expected Output (assuming successful execution)                                                      |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `docker ps`                | Lists currently running containers. Exited and stopped containers are not displayed.                                                            | `docker ps`                                      | `CONTAINER ID IMAGE STATUS PORTS NAMES`<br>`a8c123 nginx Up 5 minutes 0.0.0.0:8080->80/tcp my-nginx` |
| `docker ps -a`             | Lists all containers, including running, stopped, created and exited containers.                                                                | `docker ps -a`                                   | `my-nginx Up 5 minutes`<br>`hello-world Exited (0)`                                                  |
| `docker ps -q`             | Displays only the IDs of running containers.                                                                                                    | `docker ps -q`                                   | `a8c123...`                                                                                          |
| `docker ps -aq`            | Displays only the IDs of all containers.                                                                                                        | `docker ps -aq`                                  | `a8c123...`<br>`b9d456...`                                                                           |
| `docker inspect`           | Displays detailed configuration and runtime information about a container, including network settings, mounts, state and environment variables. | `docker inspect my-nginx`                        | JSON containing container configuration.                                                             |
| `docker inspect -f`        | Extracts a particular property from container inspection data using Go templates.                                                               | `docker inspect -f '{{.State.Status}}' my-nginx` | `running`                                                                                            |
| `docker logs`              | Displays the standard output and standard error logs generated by a container.                                                                  | `docker logs my-nginx`                           | Nginx startup and access logs, if generated.                                                         |
| `docker logs -f`           | Continuously follows container logs in real time.                                                                                               | `docker logs -f my-nginx`                        | New log entries appear as they are generated.                                                        |
| `docker logs --tail`       | Displays only the last specified number of log lines.                                                                                           | `docker logs --tail 20 my-nginx`                 | Last 20 log lines.                                                                                   |
| `docker logs --since`      | Displays logs generated after a specified timestamp or duration.                                                                                | `docker logs --since 10m my-nginx`               | Logs from the last 10 minutes.                                                                       |
| `docker stats`             | Displays real-time resource usage of running containers, including CPU, memory, network and disk I/O.                                           | `docker stats`                                   | `CONTAINER CPU % MEM USAGE / LIMIT NET I/O`                                                          |
| `docker stats --no-stream` | Displays a single resource usage snapshot instead of continuously updating.                                                                     | `docker stats --no-stream`                       | One-time CPU and memory statistics.                                                                  |
| `docker top`               | Displays the processes running inside a particular container.                                                                                   | `docker top my-nginx`                            | `UID PID PPID CMD`                                                                                   |
| `docker port`              | Displays published host-to-container port mappings.                                                                                             | `docker port my-nginx`                           | `80/tcp -> 0.0.0.0:8080`                                                                             |
| `docker diff`              | Displays filesystem changes made inside a container compared with its original image.                                                           | `docker diff my-nginx`                           | `A /var/log/test.log`<br>`C /etc`                                                                    |
| `docker wait`              | Waits for a container to stop and returns its exit code.                                                                                        | `docker wait my-container`                       | `0`                                                                                                  |
| `docker events`            | Displays real-time Docker Engine events, such as container creation, start, stop, image pull and deletion.                                      | `docker events`                                  | `container start`, `container die`, etc.                                                             |
| `docker events --since`    | Displays Docker events from a specified time.                                                                                                   | `docker events --since 10m`                      | Recent Docker events.                                                                                |

## **5. Docker interactive execution commands**

These commands are particularly useful when debugging applications running inside containers.

| Command                         | Full Description                                                                                          | Example                                                 | Expected Output (assuming successful execution) |
| ------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------- |
| `docker exec`                   | Executes a command inside an already running container without restarting it.                             | `docker exec my-nginx ls`                               | Lists files and directories.                    |
| `docker exec -it`               | Opens an interactive terminal inside a running container.                                                 | `docker exec -it my-nginx bash`                         | `root@a8c123:/#`                                |
| `docker exec -it ... sh`        | Opens a shell when Bash is not installed in the container.                                                | `docker exec -it my-nginx sh`                           | `/ #`                                           |
| `docker exec -u`                | Executes a command as a specified user inside the container.                                              | `docker exec -u root my-nginx whoami`                   | `root`                                          |
| `docker exec -w`                | Executes a command from a specified working directory inside the container.                               | `docker exec -w /usr/share/nginx/html my-nginx pwd`     | `/usr/share/nginx/html`                         |
| `docker attach`                 | Attaches your terminal to the main process of an existing container.                                      | `docker attach my-container`                            | Shows the main process output.                  |
| `docker cp`                     | Copies files or directories between the host machine and a container.                                     | `docker cp index.html my-nginx:/usr/share/nginx/html/`  | No output; file copied.                         |
| `docker cp` (container to host) | Copies files from inside a container to the host machine.                                                 | `docker cp my-nginx:/etc/nginx/nginx.conf ./nginx.conf` | No output; file copied.                         |
| `docker export`                 | Exports a container's filesystem as a TAR archive. It does not preserve image history or volume contents. | `docker export my-container -o container.tar`           | No output; archive created.                     |
| `docker import`                 | Creates a new image from an exported filesystem archive.                                                  | `docker import container.tar my-custom-image:v1`        | `sha256:...`                                    |

**Important difference:&#x20;**`docker exec`**&#x20;vs&#x20;**`docker attach`

- `docker exec`: Starts a new process inside an existing running container. For example, opening a separate Bash terminal.
- `docker attach`: Connects your terminal to the container's existing main process.

For application debugging, `docker exec -it container_name bash` or `sh` is generally more useful.

## **6. Docker networking commands**

Docker networking allows containers to communicate with one another and with external networks.

[Containers vs Virtual Machines (VMs): See the Difference | Wiz](https://images.openai.com/static-rsc-4/isBLz70a_x__9FFmCgpEDXPBIMM-2UWd1IG6kuVPfwJ9xqh8QFsO3bOiZFxN3TTCkyv_uwxpdIEQW_qCwQe-o04e-dDSsth-DoWf01qR5cfIV_mjwoDR-nuZ26NmqZedZhg47qEqRxGiKfRAn-S44zNvRoYw8QSlSUfsXdIKXIk?purpose=inline)

[wiz.io](https://www.wiz.io/academy/container-security/containers-vs-vms?utm_source=chatgpt.com)

| Command                         | Full Description                                                                                   | Example                                        | Expected Output (assuming successful execution)     |
| ------------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------- | --------------------------------------------------- |
| `docker network ls`             | Lists all Docker networks available on the machine.                                                | `docker network ls`                            | `bridge`, `host`, `none`                            |
| `docker network create`         | Creates a new user-defined Docker network.                                                         | `docker network create mynetwork`              | `Network ID`                                        |
| `docker network inspect`        | Displays detailed information about a network, including connected containers, subnet and gateway. | `docker network inspect mynetwork`             | JSON with network configuration.                    |
| `docker network connect`        | Connects an existing container to an additional Docker network.                                    | `docker network connect mynetwork my-nginx`    | No output; network connected.                       |
| `docker network disconnect`     | Disconnects a container from a specified network.                                                  | `docker network disconnect mynetwork my-nginx` | No output; network disconnected.                    |
| `docker network rm`             | Removes a user-defined network that is no longer in use.                                           | `docker network rm mynetwork`                  | `mynetwork`                                         |
| `docker network prune`          | Removes unused custom networks.                                                                    | `docker network prune`                         | `Deleted Networks: ...`                             |
| `docker run --network bridge`   | Runs a container using Docker's default bridge network.                                            | `docker run -d --network bridge nginx`         | Container ID.                                       |
| `docker run --network host`     | Runs a container using the host's network namespace. Port publishing is not needed and is ignored. | `docker run -d --network host nginx`           | Container ID.                                       |
| `docker run --network none`     | Runs a container without external network connectivity.                                            | `docker run -d --network none nginx`           | Container ID.                                       |
| `docker network inspect bridge` | Examines the default bridge network and its connected containers.                                  | `docker network inspect bridge`                | Network subnet and connected container information. |

## **7. Docker volume and storage commands**

Volumes provide persistent storage. Data stored in a named volume can survive container deletion.

[Docker Volumes vs Bind Mounts in Production | Raff](https://images.openai.com/static-rsc-4/DwG9vdU0UH5ieR7-rM8Mu1MoBWKE68rv_t9MxCuHT0PmnEck8ROBmmfHKCz3fK5ecuspw9ZzGIDa_FqOXVxLUgtgLlHaEBG73sV_Xz5IyG_XCf0hIbg6j9RB5azWpmllAlA9w6WVrSGG0m61s_3kHIMNzXy_OTwRdBoz1WPPOwY?purpose=inline)

[rafftechnologies.com](https://rafftechnologies.com/learn/guides/docker-volumes-vs-bind-mounts-production?utm_source=chatgpt.com)

| Command                 | Full Description                                                                                    | Example                                                      | Expected Output (assuming successful execution)             |
| ----------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------- |
| `docker volume ls`      | Lists all Docker volumes available on the system.                                                   | `docker volume ls`                                           | `DRIVER VOLUME NAME`<br>`local mysql-data`                  |
| `docker volume create`  | Creates a named Docker volume for persistent data storage.                                          | `docker volume create mysql-data`                            | `mysql-data`                                                |
| `docker volume inspect` | Displays volume details, including driver and mount location on the host.                           | `docker volume inspect mysql-data`                           | JSON containing `/var/lib/docker/volumes/mysql-data/_data`. |
| `docker volume rm`      | Removes a volume that is not being used by a container.                                             | `docker volume rm mysql-data`                                | `mysql-data`                                                |
| `docker volume prune`   | Removes unused anonymous and named local volumes, subject to the selected filters and confirmation. | `docker volume prune`                                        | `Total reclaimed space: 500MB`                              |
| `docker run -v`         | Mounts a named volume or host directory into a container.                                           | `docker run -d -v mysql-data:/var/lib/mysql mysql:8.4`       | Container ID.                                               |
| `docker run --mount`    | Provides an explicit and more structured way to configure volume, bind and other mounts.            | `docker run -d --mount source=mysql-data,target=/data nginx` | Container ID.                                               |

**Difference between volume and bind mount**

| Volume                                               | Bind mount                                      |
| ---------------------------------------------------- | ----------------------------------------------- |
| Managed by Docker.                                   | Managed using a host filesystem path.           |
| Created using `docker volume create`.                | Uses an existing host directory or file.        |
| Example: `-v mysql-data:/var/lib/mysql`              | Example: `-v ~/mysql-data:/var/lib/mysql`       |
| Useful for persistent application and database data. | Useful for source-code sharing and development. |

## **8. Dockerfile and image-building commands**

A Dockerfile contains instructions for building a custom Docker image.

Example Dockerfile:

```
FROM nginx:latest

WORKDIR /usr/share/nginx/html

COPY index.html .

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

| Command                    | Full Description                                                          | Example                                              | Expected Output (assuming successful execution) |
| -------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------- |
| `docker build`             | Builds a Docker image using a Dockerfile and the specified build context. | `docker build -t my-nginx:v1 .`                      | `Successfully tagged my-nginx:v1`               |
| `docker build -f`          | Specifies a custom Dockerfile name or location.                           | `docker build -f Dockerfile.dev -t myapp:dev .`      | Image successfully built.                       |
| `docker build --no-cache`  | Builds an image without reusing previously cached build layers.           | `docker build --no-cache -t myapp:v1 .`              | Build steps execute without cache.              |
| `docker build --build-arg` | Passes build-time arguments to a Dockerfile using `ARG`.                  | `docker build --build-arg APP_ENV=dev -t myapp:v1 .` | Image successfully built.                       |
| `docker build --target`    | Builds only a specified stage in a multi-stage Dockerfile.                | `docker build --target builder -t myapp:builder .`   | Builder-stage image created.                    |
| `docker image history`     | Displays the image's build-layer history.                                 | `docker image history my-nginx:v1`                   | Lists Dockerfile-related layers.                |
| `docker commit`            | Creates a new image from the current state of an existing container.      | `docker commit my-container my-custom-image:v1`      | `sha256:...`                                    |
| `docker save`              | Saves an image into an archive for distribution or backup.                | `docker save -o myapp.tar myapp:v1`                  | Archive created.                                |
| `docker load`              | Loads a previously saved Docker image archive.                            | `docker load -i myapp.tar`                           | `Loaded image: myapp:v1`                        |

**Important:** Prefer Dockerfiles and repeatable builds over `docker commit` for application development.

## **9. Docker Compose commands**

Docker Compose is used to manage multiple containers as a single application.

For example, an e-commerce application may have:

- React frontend
- Node.js backend
- MySQL database
- Redis cache

Instead of starting each container separately, Docker Compose can start all services together.

[🐳 Simplifying WordPress & MySQL Setup with Docker Compose on RHEL | by Om Prakash kumar | Medium](https://images.openai.com/static-rsc-4/kGzgN3NzCO1NpQ3sri9H6kSTFScYiv_PA_3u4Q9kbhpXpvYXFxcRYSDoDPg5ph_n02RvDl9t2Jgd96LM4CbIJ6S0h56ECdNWkVNYk-H4C57ClU79q-8r2gdvVZTq9FmrazgiCyJGsweVauXx-ywUzgyLCyfPbFaw0DAJbMIVKkU?purpose=inline)

[medium.com](https://medium.com/%40omjsr29/simplifying-wordpress-mysql-setup-with-docker-compose-on-rhel-813b2d1eae64?utm_source=chatgpt.com)

Example `compose.yaml`:

```
services:
  nginx:
    image: nginx:latest
    container_name: my-nginx
    ports:
      - "8080:80"

  redis:
    image: redis:latest
    container_name: my-redis
    ports:
      - "6379:6379"
```

| Command                            | Full Description                                                                                        | Example                                  | Expected Output (assuming successful execution) |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ----------------------------------------------- |
| `docker compose version`           | Displays the installed Compose version.                                                                 | `docker compose version`                 | `Docker Compose version v2.x.x`                 |
| `docker compose up`                | Creates and starts all services defined in the Compose file in the foreground.                          | `docker compose up`                      | Displays container creation and startup logs.   |
| `docker compose up -d`             | Starts all services in detached mode.                                                                   | `docker compose up -d`                   | `Container my-nginx Started`                    |
| `docker compose down`              | Stops and removes containers and networks created by Compose. Named volumes are preserved by default.   | `docker compose down`                    | `Container my-nginx Removed`                    |
| `docker compose down -v`           | Removes Compose containers, networks and associated declared named and anonymous volumes.               | `docker compose down -v`                 | Containers, networks and volumes removed.       |
| `docker compose start`             | Starts previously created stopped Compose containers without recreating them.                           | `docker compose start`                   | `Container my-nginx Started`                    |
| `docker compose stop`              | Stops all running services without removing their containers.                                           | `docker compose stop`                    | `Container my-nginx Stopped`                    |
| `docker compose restart`           | Restarts all services in the Compose project.                                                           | `docker compose restart`                 | `Container my-nginx Restarted`                  |
| `docker compose ps`                | Displays containers belonging to the current Compose project and their status.                          | `docker compose ps`                      | `my-nginx running`<br>`my-redis running`        |
| `docker compose logs`              | Displays logs from all services.                                                                        | `docker compose logs`                    | Nginx and Redis logs.                           |
| `docker compose logs -f`           | Continuously displays logs from all services.                                                           | `docker compose logs -f`                 | Live application logs.                          |
| `docker compose logs nginx`        | Displays logs for a specific service.                                                                   | `docker compose logs nginx`              | Nginx logs.                                     |
| `docker compose exec`              | Executes a command inside a running Compose service container.                                          | `docker compose exec nginx sh`           | `/ #`                                           |
| `docker compose run`               | Creates and runs a one-off container for a specified service.                                           | `docker compose run --rm nginx nginx -v` | `nginx version: nginx/1.x.x`                    |
| `docker compose build`             | Builds or rebuilds images for services that have build configurations.                                  | `docker compose build`                   | `Successfully built ...`                        |
| `docker compose pull`              | Downloads or updates images specified by Compose services.                                              | `docker compose pull`                    | `Pulled nginx`                                  |
| `docker compose push`              | Pushes service images to their configured registries.                                                   | `docker compose push`                    | `Pushed myapp:latest`                           |
| `docker compose config`            | Validates and displays the resolved Compose configuration, including variable substitutions.            | `docker compose config`                  | Displays normalized YAML.                       |
| `docker compose config --services` | Displays service names defined in the Compose configuration.                                            | `docker compose config --services`       | `nginx`<br>`redis`                              |
| `docker compose top`               | Displays processes running inside the Compose service containers.                                       | `docker compose top`                     | Process information.                            |
| `docker compose stats`             | Displays resource usage for Compose containers.                                                         | `docker compose stats`                   | CPU and memory statistics.                      |
| `docker compose rm`                | Removes stopped service containers.                                                                     | `docker compose rm`                      | `Going to remove my-nginx`                      |
| `docker compose up --build`        | Builds service images before starting the services.                                                     | `docker compose up --build -d`           | Images built and containers started.            |
| `docker compose watch`             | Watches configured source files and synchronizes or rebuilds services according to Compose Watch rules. | `docker compose watch`                   | Displays file synchronization activity.         |

## **10. Docker Registry and Docker Hub commands**

Docker Registry stores and distributes Docker images.

Docker Hub is a commonly used public image registry.

| Command                   | Full Description                                                 | Example                                 | Expected Output (assuming successful execution)              |
| ------------------------- | ---------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------ |
| `docker login`            | Authenticates with Docker Hub or another supported registry.     | `docker login`                          | `Login Succeeded`                                            |
| `docker login REGISTRY`   | Authenticates with a specified private registry.                 | `docker login registry.example.com`     | `Login Succeeded`                                            |
| `docker logout`           | Logs out from the default registry.                              | `docker logout`                         | `Removing login credentials for https://index.docker.io/v1/` |
| `docker push`             | Uploads a locally available image to a registry.                 | `docker push username/myapp:v1`         | `v1: digest: sha256:...`                                     |
| `docker pull`             | Downloads an image from a registry.                              | `docker pull username/myapp:v1`         | `Downloaded newer image`                                     |
| `docker tag`              | Tags an image with a registry repository name before pushing it. | `docker tag myapp:v1 username/myapp:v1` | No output.                                                   |
| `docker search`           | Searches Docker Hub for publicly available images.               | `docker search mysql`                   | Displays matching repositories.                              |
| `docker manifest inspect` | Inspects the image manifest published in a registry.             | `docker manifest inspect nginx:latest`  | Manifest JSON.                                               |

**Typical workflow for pushing your application image:**

```
# 1. Login
docker login

# 2. Build image
docker build -t myapp:v1 .

# 3. Tag image
docker tag myapp:v1 username/myapp:v1

# 4. Push image
docker push username/myapp:v1

# 5. Pull image from another machine
docker pull username/myapp:v1

# 6. Run application
docker run -d -p 8080:80 username/myapp:v1
```

Replace `username` with your Docker Hub username.

## **11. Docker system maintenance and cleanup commands**

These commands help manage disk space and remove unused Docker resources.

| Command                         | Full Description                                                                     | Example                         | Expected Output (assuming successful execution) |
| ------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------- | ----------------------------------------------- |
| `docker system df`              | Displays Docker disk usage.                                                          | `docker system df`              | Image, container, volume and build-cache sizes. |
| `docker system df -v`           | Displays detailed disk usage, including individual images and volumes.               | `docker system df -v`           | Detailed storage report.                        |
| `docker system prune`           | Removes stopped containers, unused networks, dangling images and unused build cache. | `docker system prune`           | `Total reclaimed space: 1GB`                    |
| `docker system prune -a`        | Also removes all unused images not referenced by existing containers.                | `docker system prune -a`        | Unused images removed.                          |
| `docker system prune --volumes` | Also removes unused anonymous volumes.                                               | `docker system prune --volumes` | Unused resources and anonymous volumes removed. |
| `docker builder prune`          | Removes unused build cache.                                                          | `docker builder prune`          | `Total reclaimed space: 500MB`                  |
| `docker builder prune -a`       | Removes all unused build cache, including cache that is not dangling.                | `docker builder prune -a`       | Build cache removed.                            |
| `docker container prune`        | Removes all stopped containers.                                                      | `docker container prune`        | Stopped containers removed.                     |
| `docker image prune`            | Removes dangling images.                                                             | `docker image prune`            | Dangling images removed.                        |
| `docker network prune`          | Removes unused custom networks.                                                      | `docker network prune`          | Unused networks removed.                        |
| `docker volume prune`           | Removes unused local volumes.                                                        | `docker volume prune`           | Unused volumes removed.                         |

Be careful with cleanup commands

Do not execute `docker system prune -a --volumes` without understanding its impact. It can delete unused images, containers, networks, build cache and volumes. A volume containing important database data can be lost.

## **12. Docker service management commands (Ubuntu/Linux)**

These are Linux systemd commands rather than Docker CLI commands, but they are important when managing Docker on Ubuntu.

| Command                                   | Full Description                                                | Example                                   | Expected Output (assuming successful execution) |
| ----------------------------------------- | --------------------------------------------------------------- | ----------------------------------------- | ----------------------------------------------- |
| `sudo systemctl start docker`             | Starts the Docker daemon.                                       | `sudo systemctl start docker`             | No output.                                      |
| `sudo systemctl stop docker`              | Stops the Docker daemon.                                        | `sudo systemctl stop docker`              | No output.                                      |
| `sudo systemctl restart docker`           | Restarts the Docker daemon.                                     | `sudo systemctl restart docker`           | No output.                                      |
| `sudo systemctl status docker`            | Displays the current Docker service status.                     | `sudo systemctl status docker`            | `Active: active (running)`                      |
| `sudo systemctl enable docker`            | Configures Docker to start automatically during system startup. | `sudo systemctl enable docker`            | `Created symlink ...`                           |
| `sudo systemctl disable docker`           | Prevents Docker from automatically starting at boot.            | `sudo systemctl disable docker`           | `Removed ... symlink`                           |
| `sudo systemctl is-active docker`         | Checks whether the Docker service is running.                   | `sudo systemctl is-active docker`         | `active`                                        |
| `sudo journalctl -u docker`               | Displays Docker daemon logs.                                    | `sudo journalctl -u docker`               | Docker daemon log entries.                      |
| `sudo journalctl -u docker -f`            | Continuously follows Docker daemon logs.                        | `sudo journalctl -u docker -f`            | Live daemon logs.                               |
| `sudo journalctl -u docker --since today` | Displays Docker daemon logs generated today.                    | `sudo journalctl -u docker --since today` | Today's Docker service logs.                    |

## **13. Docker security and resource management commands**

| Command                     | Full Description                                                                                        | Example                                                             | Expected Output (assuming successful execution) |
| --------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------- |
| `docker run --read-only`    | Makes the container root filesystem read-only. Writable temporary storage can be configured separately. | `docker run -d --read-only nginx`                                   | Container ID.                                   |
| `docker run --user`         | Runs a container process using a specified user or UID.                                                 | `docker run --user 1000:1000 ubuntu id`                             | `uid=1000 gid=1000`                             |
| `docker run --cap-drop`     | Removes Linux capabilities from the container process.                                                  | `docker run --cap-drop ALL nginx`                                   | Container ID.                                   |
| `docker run --cap-add`      | Adds a specified Linux capability to the container.                                                     | `docker run --cap-add NET_ADMIN ubuntu`                             | Container ID.                                   |
| `docker run --security-opt` | Configures additional security options, such as security profiles and no-new-privileges.                | `docker run --security-opt no-new-privileges nginx`                 | Container ID.                                   |
| `docker run --pids-limit`   | Limits the maximum number of processes that can run inside a container.                                 | `docker run --pids-limit 100 nginx`                                 | Container ID.                                   |
| `docker run --memory-swap`  | Sets the combined memory and swap limit for a container.                                                | `docker run -d --memory=512m --memory-swap=1g nginx`                | Container ID.                                   |
| `docker run --ulimit`       | Sets resource limits for the container process, such as the maximum number of open files.               | `docker run --ulimit nofile=1024:2048 nginx`                        | Container ID.                                   |
| `docker inspect --format`   | Extracts selected security or runtime information from a container.                                     | `docker inspect --format '{{.HostConfig.ReadonlyRootfs}}' my-nginx` | `false`                                         |
| `docker update`             | Changes resource limits and restart policies of an existing container without recreating it.            | `docker update --memory 512m my-nginx`                              | `my-nginx`                                      |

# **14. Important Docker concepts and practical differences**

These differences are particularly important when working with real projects.

### **A.&#x20;**`docker run`**&#x20;vs&#x20;**`docker start`

| `docker run`                                       | `docker start`                   |
| -------------------------------------------------- | -------------------------------- |
| Creates a new container and starts it.             | Starts an existing container.    |
| Uses an image.                                     | Uses a container name or ID.     |
| Creates a new container every time you execute it. | Reuses the same container.       |
| Example: `docker run -d nginx`                     | Example: `docker start my-nginx` |

### **B.&#x20;**`docker ps`**&#x20;vs&#x20;**`docker ps -a`

| `docker ps`                              | `docker ps -a`                                           |
| ---------------------------------------- | -------------------------------------------------------- |
| Shows running containers only.           | Shows all containers.                                    |
| Exited containers are hidden.            | Exited containers are visible.                           |
| Useful for checking active applications. | Useful for debugging and container lifecycle management. |

### **C. Why does&#x20;**`hello-world`**&#x20;exit but Nginx keeps running?**

This is an important Docker concept.

**hello-world container lifecycle**

1. Docker creates the container from the image.
2. Container executes the `hello` program.
3. Displays the welcome message.
4. The program finishes execution.
5. Exited (0)

   Container stops because its main process has finished.

**Nginx container lifecycle**

1. Docker creates the container from the Nginx image.
2. Nginx starts as the main foreground process.
3. Nginx continues listening for HTTP requests.
4. Up

   Container remains running until stopped or terminated.

Try these commands:

```
# Run hello-world
docker run hello-world

# Check running containers
docker ps

# Check all containers
docker ps -a

# Start Nginx in detached mode
docker run -d --name nginx-demo -p 8080:80 nginx

# Check running containers
docker ps

# Stop Nginx
docker stop nginx-demo

# Start the same container again
docker start nginx-demo

# Remove container
docker rm -f nginx-demo
```

### **D. Docker image vs container vs volume**

| Concept    | Meaning                                       | Example        |
| ---------- | --------------------------------------------- | -------------- |
| Image      | Template used to create containers.           | `nginx:latest` |
| Container  | Running or stopped instance of an image.      | `my-nginx`     |
| Volume     | Persistent storage managed by Docker.         | `mysql-data`   |
| Network    | Enables communication between containers.     | `my-network`   |
| Dockerfile | Instructions to build an image.               | `Dockerfile`   |
| Compose    | Configuration for managing multiple services. | `compose.yaml` |
| Registry   | Stores and distributes images.                | Docker Hub     |

# **15. Practice: Execute these Docker commands on Ubuntu 24.04**

This exercise combines image management, containers, networking, storage and Compose.

**Docker hands-on checklist**

0/15 completed

**1. Check Docker installation**

docker --version

**2. Download Nginx image**

docker pull nginx

**3. List downloaded images**

docker images

**4. Create a Docker network**

docker network create practice-network

**5. Create a persistent volume**

docker volume create practice-data

**6. Run Nginx container**

docker run -d --name practice-nginx -p 8080:80 --network practice-network -v practice-data:/data nginx

**7. Check running containers**

docker ps

**8. Check Nginx logs**

docker logs practice-nginx

**9. Check container resources**

docker stats --no-stream practice-nginx

**10. Open Nginx in browser**

http\://localhost:8080

**11. Stop container**

docker stop practice-nginx

**12. Start container**

docker start practice-nginx

**13. Remove container**

docker rm -f practice-nginx

**14. Remove network**

docker network rm practice-network

**15. Remove volume**

docker volume rm practice-data

Reset checklist

**Note:** The final cleanup commands intentionally delete the practice container, network and volume. Run them only after completing the exercise.

## **16. Official Docker documentation**

| Topic                | Documentation                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Docker CLI reference | [Docker CLI](https://docs.docker.com/reference/cli/docker/?utm_source=chatgpt.com)                                              |
| Docker images        | [Docker Images](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-an-image/?utm_source=chatgpt.com)        |
| Docker containers    | [Docker Containers](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/?utm_source=chatgpt.com) |
| Docker networking    | [Docker Networking](https://docs.docker.com/engine/network/?utm_source=chatgpt.com)                                             |
| Docker volumes       | [Docker Volumes](https://docs.docker.com/engine/storage/volumes/?utm_source=chatgpt.com)                                        |
| Dockerfile           | [Dockerfile Reference](https://docs.docker.com/reference/dockerfile/?utm_source=chatgpt.com)                                    |
| Docker Compose       | [Docker Compose](https://docs.docker.com/compose/?utm_source=chatgpt.com)                                                       |
| Docker security      | [Docker Security](https://docs.docker.com/engine/security/?utm_source=chatgpt.com)                                              |

**Recommended learning order:** Images → Containers → Container lifecycle → Ports → Volumes → Networks → Dockerfile → Compose → Registry → Security.

This covers the main Docker CLI commands you'll need for day-to-day development of .NET, Java Spring Boot, Node.js, React and microservices applications.

















----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------




# **Linux Commands – Complete Practical Reference (Ubuntu 24.04)**

Below is a comprehensive Linux command reference in the same four-column format as the Docker reference:

1. **Command**
2. **Full Description**
3. **Example**
4. **Expected Output** (assuming successful execution)

The commands are intended primarily for **Ubuntu 24.04 LTS**, and cover beginner, intermediate and advanced Linux administration and development tasks.

Examples use a sample Linux username `user`, home directory `/home/user`, and illustrative file names. Actual output may differ.

# **1. Basic Linux and system information commands**

| Command               | Full Description                                                                                   | Example               | Expected Output                                               |
| --------------------- | -------------------------------------------------------------------------------------------------- | --------------------- | ------------------------------------------------------------- |
| `whoami`              | Displays the username of the currently logged-in user.                                             | `whoami`              | `user`                                                        |
| `id`                  | Displays the current user's UID, primary GID and group memberships.                                | `id`                  | `uid=1000(user) gid=1000(user) groups=1000(user),27(sudo)`    |
| `hostname`            | Displays the system's hostname.                                                                    | `hostname`            | `ubuntu-machine`                                              |
| `hostnamectl`         | Displays detailed hostname and operating system information, and can also configure the hostname.  | `hostnamectl`         | `Static hostname: ubuntu-machine`                             |
| `uname`               | Displays basic kernel information.                                                                 | `uname`               | `Linux`                                                       |
| `uname -a`            | Displays complete kernel and system architecture information.                                      | `uname -a`            | `Linux ubuntu-machine 6.x.x-generic x86_64 GNU/Linux`         |
| `uname -r`            | Displays the currently running Linux kernel version.                                               | `uname -r`            | `6.8.0-xx-generic`                                            |
| `uname -m`            | Displays the machine hardware architecture.                                                        | `uname -m`            | `x86_64`                                                      |
| `cat /etc/os-release` | Displays Linux distribution name, version and release information.                                 | `cat /etc/os-release` | `PRETTY_NAME="Ubuntu 24.04 LTS"`                              |
| `lsb_release -a`      | Displays Linux distribution identification information.                                            | `lsb_release -a`      | `Description: Ubuntu 24.04 LTS`                               |
| `uptime`              | Displays how long the system has been running, number of logged-in users and system load averages. | `uptime`              | `10:30:00 up 5 days, 2 users, load average: 0.20, 0.15, 0.10` |
| `date`                | Displays the current system date and time.                                                         | `date`                | `Wed Dec 16 10:30:00 IST 2026`                                |
| `cal`                 | Displays a calendar in the terminal.                                                               | `cal`                 | Displays the current month's calendar.                        |
| `timedatectl`         | Displays system time, timezone and clock synchronization details.                                  | `timedatectl`         | `Time zone: Asia/Kolkata (IST, +0530)`                        |
| `clear`               | Clears the visible terminal screen without deleting command history.                               | `clear`               | Terminal screen cleared.                                      |
| `history`             | Displays previously executed shell commands.                                                       | `history`             | `1 sudo apt update`<br>`2 docker ps`                          |
| `echo`                | Prints text or variable values to standard output.                                                 | `echo "Hello Linux"`  | `Hello Linux`                                                 |
| `man`                 | Opens the manual page for a Linux command.                                                         | `man ls`              | Displays the manual for `ls`.                                 |
| `help`                | Displays help for shell built-in commands.                                                         | `help cd`             | Displays the usage and description of `cd`.                   |
| `command -v`          | Identifies the executable or shell command used for a particular command name.                     | `command -v python3`  | `/usr/bin/python3`                                            |
| `which`               | Displays the location of an executable found in the current PATH.                                  | `which docker`        | `/usr/bin/docker`                                             |

# **2. File and directory management commands**

These commands are essential for navigating Linux directories and managing project files.

| Command              | Full Description                                                                                              | Example                             | Expected Output                                |
| -------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ---------------------------------------------- |
| `pwd`                | Displays the absolute path of the current working directory.                                                  | `pwd`                               | `/home/user/Documents`                         |
| `ls`                 | Lists files and directories in the current directory.                                                         | `ls`                                | `Documents Downloads Pictures Projects`        |
| `ls -l`              | Lists files in long format, including permissions, owner, group, size and modification date.                  | `ls -l`                             | `-rw-r--r-- 1 user user 1200 Dec 16 notes.txt` |
| `ls -a`              | Displays all files, including hidden files beginning with a dot.                                              | `ls -a`                             | `.bashrc .config Documents Downloads`          |
| `ls -lh`             | Displays file sizes in human-readable format.                                                                 | `ls -lh`                            | `2.5K notes.txt`                               |
| `ls -lt`             | Lists files sorted by modification time, newest first.                                                        | `ls -lt`                            | Recently modified files appear first.          |
| `ls -R`              | Recursively lists files and directories inside subdirectories.                                                | `ls -R Projects`                    | Displays the complete directory structure.     |
| `cd`                 | Changes the current working directory.                                                                        | `cd Documents`                      | Changes directory to `/home/user/Documents`.   |
| `cd ..`              | Moves one directory level up.                                                                                 | `cd ..`                             | Moves to the parent directory.                 |
| `cd ~`               | Navigates to the current user's home directory.                                                               | `cd ~`                              | `/home/user`                                   |
| `cd -`               | Switches back to the previous working directory.                                                              | `cd -`                              | Displays previous directory path.              |
| `mkdir`              | Creates a new directory.                                                                                      | `mkdir Projects`                    | No output; directory created.                  |
| `mkdir -p`           | Creates parent directories automatically when they do not exist.                                              | `mkdir -p Projects/Java/SpringBoot` | No output; nested directories created.         |
| `rmdir`              | Removes an empty directory.                                                                                   | `rmdir OldFolder`                   | No output; directory removed.                  |
| `touch`              | Creates an empty file or updates the file's access and modification timestamps.                               | `touch app.py`                      | No output; `app.py` created.                   |
| `cp`                 | Copies a file from one location to another.                                                                   | `cp app.py backup.py`               | No output; file copied.                        |
| `cp -r`              | Recursively copies a directory and its contents.                                                              | `cp -r Projects ProjectsBackup`     | No output; directory copied.                   |
| `cp -i`              | Prompts before overwriting an existing destination file.                                                      | `cp -i app.py backup.py`            | `overwrite backup.py?`                         |
| `mv`                 | Moves files or directories to another location.                                                               | `mv app.py Projects/`               | No output; file moved.                         |
| `mv old.txt new.txt` | Renames a file or directory.                                                                                  | `mv old.txt updated.txt`            | No output; file renamed.                       |
| `rm`                 | Deletes a file.                                                                                               | `rm notes.txt`                      | No output; file deleted.                       |
| `rm -r`              | Recursively deletes a directory and its contents.                                                             | `rm -r OldProject`                  | No output; directory deleted.                  |
| `rm -f`              | Forcefully deletes a file without prompting and ignores nonexistent files.                                    | `rm -f temp.txt`                    | No output.                                     |
| `rm -rf`             | Recursively and forcefully removes a directory and its contents without prompting.                            | `rm -rf OldProject`                 | No output.                                     |
| `file`               | Identifies a file's type based on its contents.                                                               | `file app.py`                       | `app.py: Python script, ASCII text executable` |
| `stat`               | Displays detailed file or directory metadata, including size, ownership, permissions and timestamps.          | `stat app.py`                       | Displays file information.                     |
| `basename`           | Extracts the filename from a full file path.                                                                  | `basename /home/user/app/main.py`   | `main.py`                                      |
| `dirname`            | Extracts the directory portion of a file path.                                                                | `dirname /home/user/app/main.py`    | `/home/user/app`                               |
| `tree`               | Displays directories and files in a hierarchical tree structure. Requires installation of the `tree` package. | `tree Projects`                     | Displays nested folders and files.             |
| `realpath`           | Resolves a file path into its absolute canonical path.                                                        | `realpath app.py`                   | `/home/user/Documents/app.py`                  |

**Useful combination:**

```
mkdir -p Documents/PROJECTS_TECKSTACK/Java_Projects/HR_Portal_API

cd Documents/PROJECTS_TECKSTACK/Java_Projects/HR_Portal_API

touch README.md application.properties

ls -lah
```

# **3. File reading and content manipulation commands**

These commands are useful when reading configuration files, application logs, JSON files, YAML files and source code.

\| Command | Full Description | Example | Expected Output |\
\|---|---|---|---|\
\| `cat` | Displays the entire contents of a file. | `cat notes.txt` | Displays all file contents. |\
\| `cat -n` | Displays file contents with line numbers. | `cat -n app.py` | `1 print("Hello")` |\
\| `less` | Opens a file in an interactive viewer, allowing forward and backward navigation without loading the entire file into the terminal at once. | `less application.log` | Opens log content. |\
\| `more` | Displays file content one screen at a time. | `more application.log` | Displays the first screen of the file. |\
\| `head` | Displays the first 10 lines of a file by default. | `head app.log` | First 10 lines. |\
\| `head -n` | Displays a specified number of initial lines. | `head -n 20 app.log` | First 20 lines. |\
\| `tail` | Displays the last 10 lines of a file by default. | `tail app.log` | Last 10 lines. |\
\| `tail -n` | Displays a specified number of final lines. | `tail -n 50 app.log` | Last 50 lines. |\
\| `tail -f` | Continuously displays new lines appended to a file. Commonly used for monitoring application logs. | `tail -f application.log` | New log entries appear in real time. |\
\| `tail -F` | Follows a log file by name and can continue following it even when the file is rotated or recreated. | `tail -F application.log` | Continues following the log. |\
\| `grep` | Searches for lines containing a particular text or regular expression. | `grep "ERROR" app.log` | Lines containing `ERROR`. |\
\| `grep -i` | Searches without considering uppercase or lowercase differences. | `grep -i "error" app.log` | Matches `ERROR`, `Error`, `error`. |\
\| `grep -r` | Recursively searches files inside a directory. | `grep -r "TODO" src/` | Matching file paths and lines. |\
\| `grep -n` | Displays matching lines with their line numbers. | `grep -n "main" app.py` | `10:def main():` |\
\| `grep -v` | Displays lines that do not match the given pattern. | `grep -v "DEBUG" app.log` | Lines excluding DEBUG. |\
\| `grep -E` | Searches using extended regular expressions. | `grep -E "ERROR|WARN" app.log` | ERROR and WARN lines. |\
\| `find` | Searches for files and directories by name, type, time, size and other criteria. | `find . -name "*.py"` | Lists Python files. |\
\| `find -type f` | Searches only for regular files. | `find . -type f` | Lists files. |\
\| `find -type d` | Searches only for directories. | `find . -type d` | Lists directories. |\
\| `find -mtime` | Searches for files based on modification time in days. | `find . -mtime -7` | Files modified within the last seven 24-hour periods. |\
\| `find -size` | Searches files based on their size. | `find . -size +100M` | Files larger than 100 MB. |\
\| `wc` | Counts lines, words and bytes in a file. | `wc app.log` | `100 500 6000 app.log` |\
\| `wc -l` | Counts the number of lines in a file. | `wc -l app.log` | `100 app.log` |\
\| `sort` | Sorts lines in a file alphabetically or numerically. | `sort names.txt` | Sorted names. |\
\| `sort -n` | Sorts lines numerically rather than alphabetically. | `sort -n numbers.txt` | `1 2 10 20` |\
\| `uniq` | Removes adjacent duplicate lines. Typically used with `sort`. | `sort names.txt \| uniq` | Unique sorted lines. |\
\| `cut` | Extracts selected columns or fields from text. | `cut -d',' -f1 users.csv` | First CSV column. |\
\| `tr` | Translates or deletes individual characters. | `echo "hello" \| tr 'a-z' 'A-Z'` | `HELLO` |\
\| `sed` | Performs text substitutions and other stream-editing operations. | `sed 's/dev/prod/g' config.txt` | Displays text with replacements. |\
\| `awk` | Processes structured text and extracts or calculates data from fields. | `awk '{print $1}' users.txt` | Displays the first field of each line. |\
\| `diff` | Compares two files and displays their differences. | `diff old.txt new.txt` | Displays changed lines. |\
\| `tee` | Writes command output to both the terminal and a file. | `echo "Hello" \| tee output.txt` | `Hello`; also writes to `output.txt`. |\
\| `xargs` | Converts standard input into arguments for another command. | `printf 'a.txt\nb.txt\n' \| xargs ls -l` | Displays details of both files. |

# **4. File permissions and ownership commands**

Linux uses permissions to control who can read, write and execute files and directories.

There are three permission categories:

- `u` – Owner (user)
- `g` – Group
- `o` – Others

Permission values:

| Permission | Symbol | Numeric value | Description                                      |
| ---------- | ------ | ------------- | ------------------------------------------------ |
| Read       | `r`    | 4             | Read file contents or list directory entries.    |
| Write      | `w`    | 2             | Modify files or create/delete directory entries. |
| Execute    | `x`    | 1             | Execute a file or traverse a directory.          |

| Command            | Full Description                                                                                           | Example                                   | Expected Output                                             |
| ------------------ | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ----------------------------------------------------------- |
| `ls -l`            | Displays file permissions and ownership.                                                                   | `ls -l app.py`                            | `-rw-r--r-- 1 user user 1200 app.py`                        |
| `chmod`            | Changes file or directory permissions using symbolic or numeric notation.                                  | `chmod 755 app.sh`                        | No output; permissions updated.                             |
| `chmod +x`         | Adds execute permission without changing other existing permissions.                                       | `chmod +x app.sh`                         | No output; executable permission added.                     |
| `chmod -x`         | Removes execute permission.                                                                                | `chmod -x app.sh`                         | No output; execute permission removed.                      |
| `chmod 777`        | Gives read, write and execute permissions to owner, group and others. Avoid using this on sensitive files. | `chmod 777 app.sh`                        | No output; permissions updated.                             |
| `chmod 755`        | Gives full permissions to owner and read/execute permissions to group and others.                          | `chmod 755 app.sh`                        | `-rwxr-xr-x`                                                |
| `chmod 644`        | Gives read/write permission to owner and read-only permission to group and others.                         | `chmod 644 config.txt`                    | `-rw-r--r--`                                                |
| `chmod 600`        | Gives read/write permission only to the owner. Useful for private keys and secrets.                        | `chmod 600 private.key`                   | `-rw-------`                                                |
| `chmod -R`         | Recursively changes permissions of files and directories. Use carefully.                                   | `chmod -R 755 scripts/`                   | No output; permissions updated.                             |
| `chmod u+x`        | Adds execute permission to the file owner only.                                                            | `chmod u+x deploy.sh`                     | No output.                                                  |
| `chmod go-w`       | Removes write permission from group and others.                                                            | `chmod go-w config.txt`                   | No output.                                                  |
| `chown`            | Changes the owner of a file or directory.                                                                  | `sudo chown user app.py`                  | No output; ownership changed.                               |
| `chown user:group` | Changes both file owner and group.                                                                         | `sudo chown user:developers app.py`       | No output; ownership updated.                               |
| `chown -R`         | Recursively changes ownership of a directory and its contents.                                             | `sudo chown -R user:developers Projects/` | No output.                                                  |
| `chgrp`            | Changes the group ownership of a file or directory.                                                        | `sudo chgrp developers app.py`            | No output; group changed.                                   |
| `umask`            | Displays or configures the default permission mask for newly created files and directories.                | `umask`                                   | `0022`                                                      |
| `umask 027`        | Sets the default permission mask to restrict group and other access.                                       | `umask 027`                               | No output; new files normally get `640`, directories `750`. |
| `getfacl`          | Displays file and directory Access Control Lists (ACLs), including additional user/group permissions.      | `getfacl app.py`                          | Displays owner, group and ACL entries.                      |
| `setfacl`          | Adds or modifies ACL permissions for a specific user or group.                                             | `sudo setfacl -m u:john:r app.py`         | No output; ACL updated.                                     |
| `sudo`             | Executes a command with elevated privileges, subject to the user's sudo permissions.                       | `sudo apt update`                         | Package lists updated.                                      |
| `sudo -i`          | Opens an interactive root login shell.                                                                     | `sudo -i`                                 | `root@ubuntu-machine:~#`                                    |
| `su`               | Switches to another user account, normally requesting that user's password.                                | `su - user2`                              | `user2@ubuntu-machine:~$`                                   |

**Understanding chmod numerically:**

```
chmod 755 app.sh
```

- Owner: 7 = 4 + 2 + 1 = read + write + execute.
- Group: 5 = 4 + 1 = read + execute.
- Others: 5 = 4 + 1 = read + execute.

Useful for installing and running scripts, managing SSH keys and configuring project directories.

# **5. User and group management commands**

These commands are primarily used by Linux administrators to manage user accounts and permissions.

| Command                      | Full Description                                                              | Example                                | Expected Output                                           |
| ---------------------------- | ----------------------------------------------------------------------------- | -------------------------------------- | --------------------------------------------------------- |
| `who`                        | Displays users currently logged into the system.                              | `who`                                  | `user pts/0 2026-12-16 09:30`                             |
| `w`                          | Displays logged-in users and their current activities.                        | `w`                                    | Shows username, terminal, login time and running command. |
| `users`                      | Displays usernames of currently logged-in users.                              | `users`                                | `user john`                                               |
| `groups`                     | Displays the groups associated with the current user.                         | `groups`                               | `user sudo docker`                                        |
| `groups username`            | Displays group memberships of a specified user.                               | `groups user`                          | `user : user sudo docker`                                 |
| `getent passwd`              | Displays user account information from configured system account databases.   | `getent passwd user`                   | `user:x:1000:1000:User:/home/user:/bin/bash`              |
| `getent group`               | Displays group information.                                                   | `getent group docker`                  | `docker:x:999:user`                                       |
| `sudo adduser`               | Creates a new user account through an interactive setup.                      | `sudo adduser developer`               | `Adding user developer ...`                               |
| `sudo useradd`               | Creates a user account using lower-level account management options.          | `sudo useradd -m developer`            | No output; user created.                                  |
| `sudo passwd`                | Sets or changes a user's password.                                            | `sudo passwd developer`                | `password updated successfully`                           |
| `sudo usermod -aG`           | Adds a user to additional groups without removing existing group memberships. | `sudo usermod -aG docker user`         | No output; group membership updated.                      |
| `sudo deluser`               | Deletes a user account without necessarily deleting its home directory.       | `sudo deluser developer`               | `Removing user developer ...`                             |
| `sudo deluser --remove-home` | Deletes a user and the user's home directory.                                 | `sudo deluser --remove-home developer` | User and home directory removed.                          |
| `sudo groupadd`              | Creates a new group.                                                          | `sudo groupadd developers`             | No output; group created.                                 |
| `sudo groupdel`              | Deletes an existing group, provided it is not a primary group of a user.      | `sudo groupdel developers`             | No output; group deleted.                                 |
| `sudo gpasswd -a`            | Adds a user to a specified group.                                             | `sudo gpasswd -a user developers`      | `Adding user user to group developers`                    |
| `sudo gpasswd -d`            | Removes a user from a specified supplementary group.                          | `sudo gpasswd -d user developers`      | `Removing user user from group developers`                |
| `id username`                | Displays a user's UID, GID and group memberships.                             | `id developer`                         | `uid=1001(developer) gid=1001(developer)`                 |
| `last`                       | Displays recent login history from the system's login records.                | `last`                                 | Lists recent login sessions.                              |
| `lastlog`                    | Displays the most recent login information for user accounts.                 | `lastlog`                              | Shows latest login details.                               |

# **6. Process management commands**

A process is an executing instance of a program or application.

These commands are particularly useful when VS Code, Docker, Java, Node.js or Python applications become unresponsive.

| Command          | Full Description                                                                                     | Example                                 | Expected Output                                      |
| ---------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------- | ---------------------------------------------------- |
| `ps`             | Displays processes associated with the current terminal session.                                     | `ps`                                    | `PID TTY TIME CMD`                                   |
| `ps -ef`         | Displays all running processes with full-format information, including PID, PPID, owner and command. | `ps -ef`                                | Lists all system processes.                          |
| `ps aux`         | Displays all processes with CPU and memory usage information.                                        | `ps aux`                                | `USER PID %CPU %MEM COMMAND`                         |
| `ps -u username` | Displays processes owned by a particular user.                                                       | `ps -u user`                            | Lists user's processes.                              |
| `ps -p PID`      | Displays details about a particular process ID.                                                      | `ps -p 1234`                            | Shows process information for PID 1234.              |
| `pgrep`          | Searches for process IDs by process name.                                                            | `pgrep nginx`                           | `1234`                                               |
| `pgrep -a`       | Displays matching process IDs along with their command lines.                                        | `pgrep -a java`                         | `1234 java -jar app.jar`                             |
| `pidof`          | Returns the process IDs of a running program.                                                        | `pidof nginx`                           | `1234 1235`                                          |
| `top`            | Displays real-time process activity, CPU usage, memory usage and system load.                        | `top`                                   | Interactive process monitor.                         |
| `htop`           | Provides an interactive and user-friendly process monitoring interface. Requires installation.       | `htop`                                  | Displays CPU, RAM and process information.           |
| `kill PID`       | Sends SIGTERM by default, requesting a process to terminate gracefully.                              | `kill 1234`                             | No output; termination requested.                    |
| `kill -9 PID`    | Sends SIGKILL to forcefully terminate a process. Use only when graceful termination fails.           | `kill -9 1234`                          | No output.                                           |
| `kill -15 PID`   | Sends SIGTERM explicitly to request graceful termination.                                            | `kill -15 1234`                         | No output.                                           |
| `killall`        | Sends a signal to processes matching a specified process name.                                       | `killall firefox`                       | Matching processes terminated.                       |
| `pkill`          | Sends a signal to processes matching a name or pattern.                                              | `pkill -f "app.jar"`                    | Matching process terminated.                         |
| `nice`           | Starts a process with a specified scheduling priority adjustment.                                    | `nice -n 10 python3 app.py`             | Application starts with adjusted priority.           |
| `renice`         | Changes the scheduling priority of an already running process.                                       | `sudo renice 10 -p 1234`                | `1234 (process ID) old priority ... new priority 10` |
| `jobs`           | Displays background and suspended jobs started by the current shell.                                 | `jobs`                                  | `[1]+ Running python3 app.py &`                      |
| `bg`             | Resumes a suspended job in the background.                                                           | `bg %1`                                 | `[1]+ python3 app.py &`                              |
| `fg`             | Brings a background or suspended job to the foreground.                                              | `fg %1`                                 | Process returns to foreground.                       |
| `nohup`          | Runs a command immune to terminal hangup signals, allowing it to continue after terminal closure.    | `nohup python3 app.py > app.log 2>&1 &` | `[1] 1234`                                           |
| `&`              | Starts a command in the background.                                                                  | `python3 app.py &`                      | `[1] 1234`                                           |
| `wait`           | Waits for background processes started by the current shell to finish.                               | `wait`                                  | Returns after background jobs complete.              |
| `timeout`        | Runs a command with a maximum execution duration.                                                    | `timeout 10s ping 127.0.0.1`            | Command terminates after 10 seconds.                 |
| `time`           | Measures how long a command takes to execute.                                                        | `time ls -R`                            | Displays real, user and sys time.                    |
| `watch`          | Repeatedly executes a command and displays its changing output.                                      | `watch -n 2 docker ps`                  | Refreshes Docker container list every 2 seconds.     |

**Practical example: Find and stop a running Java application**

```
ps aux | grep java

pgrep -af java

kill -15 1234

ps -p 1234
```

Replace `1234` with the actual process ID.

# **7. Package management commands (APT and DPKG)**

APT is Ubuntu's package management tool. It is used to install, update and remove applications.

| Command                 | Full Description                                                                                                                                    | Example                    | Expected Output                                  |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ------------------------------------------------ |
| `sudo apt update`       | Downloads the latest package index information from configured repositories. It does not upgrade installed applications.                            | `sudo apt update`          | `Reading package lists... Done`                  |
| `sudo apt upgrade`      | Installs available updates for installed packages without removing packages or installing new dependencies that require removing existing packages. | `sudo apt upgrade`         | `All packages are up to date.`                   |
| `sudo apt full-upgrade` | Performs a more comprehensive upgrade, allowing packages to be installed or removed when necessary to complete the upgrade.                         | `sudo apt full-upgrade`    | Packages upgraded successfully.                  |
| `sudo apt install`      | Installs a package and its required dependencies.                                                                                                   | `sudo apt install git`     | `Setting up git ...`                             |
| `sudo apt install -y`   | Installs packages and automatically confirms installation prompts.                                                                                  | `sudo apt install curl -y` | `Setting up curl ...`                            |
| `sudo apt remove`       | Removes a package but generally leaves its system-wide configuration files.                                                                         | `sudo apt remove nginx`    | `Removing nginx ...`                             |
| `sudo apt purge`        | Removes a package and its associated system-wide configuration files managed by the package manager.                                                | `sudo apt purge nginx`     | `Purging configuration files for nginx ...`      |
| `sudo apt autoremove`   | Removes automatically installed dependencies that are no longer required.                                                                           | `sudo apt autoremove`      | Unnecessary packages removed.                    |
| `sudo apt clean`        | Removes downloaded package archive files from the local APT cache.                                                                                  | `sudo apt clean`           | No output.                                       |
| `sudo apt autoclean`    | Removes outdated package archive files that can no longer be downloaded.                                                                            | `sudo apt autoclean`       | No output.                                       |
| `apt search`            | Searches configured repositories for packages matching a search term.                                                                               | `apt search python3`       | Lists matching packages.                         |
| `apt show`              | Displays package information, including version, dependencies, size and description.                                                                | `apt show nginx`           | Displays Nginx package details.                  |
| `apt list --installed`  | Lists packages currently installed on the system.                                                                                                   | `apt list --installed`     | Lists installed packages.                        |
| `apt list --upgradable` | Displays installed packages that have available upgrades.                                                                                           | `apt list --upgradable`    | Lists upgradable packages.                       |
| `apt policy`            | Displays installed and candidate package versions and their repository sources.                                                                     | `apt policy docker-ce`     | Installed and candidate version information.     |
| `sudo dpkg -i`          | Installs a local Debian `.deb` package file.                                                                                                        | `sudo dpkg -i package.deb` | Package installed or dependency error displayed. |
| `sudo dpkg -r`          | Removes a package installed through Debian package management.                                                                                      | `sudo dpkg -r nginx`       | Package removed.                                 |
| `dpkg -l`               | Lists installed Debian packages.                                                                                                                    | `dpkg -l \\| grep docker`  | Displays matching Docker packages.               |
| `dpkg -L`               | Lists files installed by a particular Debian package.                                                                                               | `dpkg -L curl`             | Displays installed file paths.                   |
| `dpkg -S`               | Identifies which installed package owns a specified file.                                                                                           | `dpkg -S /usr/bin/curl`    | `curl: /usr/bin/curl`                            |

**Typical Ubuntu software installation workflow:**

```
sudo apt update

sudo apt install git curl wget vim -y

git --version
curl --version
wget --version
```

# **8. Network and connectivity commands**

These commands are useful for checking internet connectivity, IP addresses, DNS, ports, firewalls and application connectivity.

| Command                 | Full Description                                                                                      | Example                                                                                                 | Expected Output                                    |
| ----------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `ip addr`               | Displays network interfaces and their IP addresses.                                                   | `ip addr`                                                                                               | Shows `eth0`, `wlan0`, IP addresses, etc.          |
| `ip a`                  | Short form of `ip addr`.                                                                              | `ip a`                                                                                                  | Displays network interfaces.                       |
| `ip link`               | Displays network interface status and link-layer information.                                         | `ip link`                                                                                               | Shows interface state such as `UP` or `DOWN`.      |
| `ip route`              | Displays the routing table and default gateway.                                                       | `ip route`                                                                                              | `default via 192.168.1.1 dev wlp2s0`               |
| `ip route get 8.8.8.8`  | Determines the route the system would use to reach a destination IP.                                  | `ip route get 8.8.8.8`                                                                                  | Displays selected interface and source IP.         |
| `hostname -I`           | Displays IP addresses assigned to the host.                                                           | `hostname -I`                                                                                           | `192.168.1.100`                                    |
| `ping`                  | Sends ICMP echo requests to test network reachability and measure latency.                            | `ping -c 4 google.com`                                                                                  | `4 packets transmitted, 4 received`                |
| `curl`                  | Transfers data to or from a URL. Commonly used to test APIs and web services.                         | `curl https://example.com`                                                                              | Returns HTTP response content.                     |
| `curl -I`               | Requests response headers without downloading the full response body.                                 | `curl -I https://example.com`                                                                           | `HTTP/2 200`                                       |
| `curl -v`               | Displays detailed connection, TLS and HTTP request/response information.                              | `curl -v https://example.com`                                                                           | Connection and HTTP details.                       |
| `curl -X GET`           | Sends an HTTP GET request.                                                                            | `curl -X GET http://localhost:8080/api/users`                                                           | API response, such as JSON.                        |
| `curl -X POST`          | Sends an HTTP POST request, often used to create a resource.                                          | `curl -X POST http://localhost:8080/api/users -H "Content-Type: application/json" -d '{"name":"John"}'` | API response, often HTTP 201.                      |
| `wget`                  | Downloads files from HTTP, HTTPS or FTP URLs.                                                         | `wget https://example.com/file.zip`                                                                     | `file.zip saved`                                   |
| `nslookup`              | Queries DNS servers to resolve domain names.                                                          | `nslookup google.com`                                                                                   | Displays IP address records.                       |
| `dig`                   | Performs detailed DNS queries. Requires `dnsutils`.                                                   | `dig google.com`                                                                                        | DNS answer section with IP addresses.              |
| `getent hosts`          | Resolves hostnames using the system's configured name-service databases.                              | `getent hosts google.com`                                                                               | Displays resolved IP addresses.                    |
| `traceroute`            | Displays network hops taken to reach a destination. Requires installation of `traceroute`.            | `traceroute google.com`                                                                                 | Lists intermediate network hops.                   |
| `tracepath`             | Traces the network path to a destination without requiring root privileges in typical configurations. | `tracepath google.com`                                                                                  | Displays hop information.                          |
| `ss -tuln`              | Displays listening TCP and UDP sockets, including their local ports.                                  | `sudo ss -tuln`                                                                                         | Shows listening ports.                             |
| `ss -tulpn`             | Displays listening TCP/UDP sockets along with process information where permissions allow.            | `sudo ss -tulpn`                                                                                        | `LISTEN 0 511 0.0.0.0:8080 ...`                    |
| `netstat -tulnp`        | Displays listening ports and process information. Legacy alternative to `ss`; requires `net-tools`.   | `sudo netstat -tulnp`                                                                                   | Lists active listening ports.                      |
| `lsof -i`               | Lists open network sockets and the processes using them.                                              | `sudo lsof -i :8080`                                                                                    | Displays the process listening on port 8080.       |
| `nc -zv`                | Tests whether a TCP port on a host is reachable.                                                      | `nc -zv localhost 8080`                                                                                 | `Connection to localhost 8080 port succeeded`      |
| `ip neigh`              | Displays the local neighbor table, commonly containing IP-to-MAC address mappings.                    | `ip neigh`                                                                                              | Shows local network neighbors.                     |
| `nmcli`                 | Manages and inspects network connections using NetworkManager.                                        | `nmcli device status`                                                                                   | Lists network devices and states.                  |
| `nmcli connection show` | Lists saved NetworkManager connections.                                                               | `nmcli connection show`                                                                                 | Displays Wi-Fi and Ethernet connections.           |
| `sudo ufw status`       | Displays the status of Ubuntu's Uncomplicated Firewall.                                               | `sudo ufw status`                                                                                       | `Status: active` or `inactive`.                    |
| `sudo ufw allow`        | Adds a firewall rule allowing incoming traffic on a port.                                             | `sudo ufw allow 8080/tcp`                                                                               | `Rule added`                                       |
| `sudo ufw deny`         | Adds a firewall rule denying incoming traffic on a port.                                              | `sudo ufw deny 8080/tcp`                                                                                | `Rule added`                                       |
| `sudo ufw delete allow` | Deletes an existing allow rule.                                                                       | `sudo ufw delete allow 8080/tcp`                                                                        | `Rule deleted`                                     |
| `sudo ufw enable`       | Enables the UFW firewall. Check SSH access before enabling it on a remote server.                     | `sudo ufw enable`                                                                                       | `Firewall is active and enabled on system startup` |
| `sudo ufw disable`      | Disables UFW firewall filtering.                                                                      | `sudo ufw disable`                                                                                      | `Firewall stopped`                                 |

**Important: Find which application is using a port.**

For example, if a .NET or Node.js application cannot start because port 5000 is already occupied:

```
sudo ss -tulpn | grep :5000
```

Alternative:

```
sudo lsof -i :5000
```

This helps identify the process that needs to be stopped or reconfigured.

# **9. Disk, partition and storage commands**

Useful when checking available laptop storage, Docker disk consumption and mounted drives.

| Command           | Full Description                                                                                     | Example                          | Expected Output                              |
| ----------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------- | -------------------------------------------- |
| `df`              | Displays filesystem disk space usage.                                                                | `df`                             | Filesystem and available space.              |
| `df -h`           | Displays disk usage in human-readable units such as GB and MB.                                       | `df -h`                          | `/dev/nvme0n1p2 100G 40G 60G 40% /`          |
| `df -T`           | Displays filesystem types along with disk usage.                                                     | `df -T`                          | `ext4`, `vfat`, etc.                         |
| `du`              | Calculates disk usage for files and directories.                                                     | `du Documents`                   | Directory disk usage.                        |
| `du -sh`          | Displays the total size of a directory in human-readable format.                                     | `du -sh Projects/`               | `2.5G Projects/`                             |
| `du -ah`          | Displays sizes of files and directories recursively.                                                 | `du -ah Projects/`               | Individual file and directory sizes.         |
| `du -sh *`        | Displays the size of each item in the current directory.                                             | `du -sh *`                       | `1.2G Java_Projects`                         |
| `du -xhd1 /`      | Displays first-level directory usage on the root filesystem, without crossing filesystem boundaries. | `sudo du -xhd1 /`                | Lists sizes of `/var`, `/usr`, `/home`, etc. |
| `lsblk`           | Lists block devices, partitions and mount points.                                                    | `lsblk`                          | Displays disk and partition tree.            |
| `lsblk -f`        | Displays filesystem types, UUIDs and labels of block devices.                                        | `lsblk -f`                       | Shows `ext4`, `vfat`, UUID values.           |
| `blkid`           | Displays filesystem identifiers and UUID information.                                                | `sudo blkid`                     | `/dev/sda1: UUID="..." TYPE="ext4"`          |
| `mount`           | Displays mounted filesystems or mounts a filesystem when provided with appropriate arguments.        | `mount`                          | Lists mounted filesystems.                   |
| `findmnt`         | Displays mounted filesystem information in a tree format.                                            | `findmnt`                        | Displays mount points and sources.           |
| `sudo mount`      | Mounts a filesystem to a specified directory.                                                        | `sudo mount /dev/sdb1 /mnt/data` | No output; filesystem mounted.               |
| `sudo umount`     | Unmounts a mounted filesystem safely.                                                                | `sudo umount /mnt/data`          | No output; filesystem unmounted.             |
| `free -h`         | Displays physical RAM and swap usage in human-readable units.                                        | `free -h`                        | `Mem: 31Gi 8Gi 20Gi`                         |
| `swapon --show`   | Displays configured active swap devices and files.                                                   | `swapon --show`                  | Shows swap size and usage.                   |
| `sudo fdisk -l`   | Displays disk partition tables and partition information.                                            | `sudo fdisk -l`                  | Lists available disks and partitions.        |
| `du -sh ~/.cache` | Checks the size of the current user's cache directory.                                               | `du -sh ~/.cache`                | `1.4G /home/user/.cache`                     |

# **10. Archive and compression commands**

| Command     | Full Description                                                                                | Example                               | Expected Output               |
| ----------- | ----------------------------------------------------------------------------------------------- | ------------------------------------- | ----------------------------- |
| `tar -cvf`  | Creates an uncompressed TAR archive containing specified files or directories.                  | `tar -cvf project.tar Projects/`      | Lists files being archived.   |
| `tar -xvf`  | Extracts files from an uncompressed TAR archive.                                                | `tar -xvf project.tar`                | Lists extracted files.        |
| `tar -czvf` | Creates a compressed TAR archive using gzip compression.                                        | `tar -czvf project.tar.gz Projects/`  | Lists archived files.         |
| `tar -xzvf` | Extracts a gzip-compressed TAR archive.                                                         | `tar -xzvf project.tar.gz`            | Lists extracted files.        |
| `tar -cjvf` | Creates a TAR archive using bzip2 compression.                                                  | `tar -cjvf project.tar.bz2 Projects/` | Archive created.              |
| `tar -xjvf` | Extracts a bzip2-compressed TAR archive.                                                        | `tar -xjvf project.tar.bz2`           | Files extracted.              |
| `tar -tzvf` | Lists the contents of a gzip-compressed TAR archive without extracting it.                      | `tar -tzvf project.tar.gz`            | Lists archive contents.       |
| `gzip`      | Compresses a file using gzip, normally replacing the original file with the compressed version. | `gzip application.log`                | Creates `application.log.gz`. |
| `gunzip`    | Decompresses a gzip-compressed file.                                                            | `gunzip application.log.gz`           | Restores `application.log`.   |
| `zip`       | Creates a ZIP archive. Requires the `zip` package.                                              | `zip -r project.zip Projects/`        | `adding: Projects/...`        |
| `unzip`     | Extracts files from a ZIP archive.                                                              | `unzip project.zip`                   | `inflating: Projects/...`     |
| `unzip -l`  | Lists ZIP archive contents without extracting.                                                  | `unzip -l project.zip`                | Displays filenames and sizes. |
| `7z`        | Creates and extracts archives using 7-Zip format. Requires `7zip`.                              | `7z a project.7z Projects/`           | `Everything is Ok`            |
| `xz`        | Compresses files using XZ compression.                                                          | `xz application.log`                  | Creates `application.log.xz`. |
| `unxz`      | Decompresses XZ-compressed files.                                                               | `unxz application.log.xz`             | Restores original file.       |

# **11. Service management commands (systemd)**

Linux services are background processes that provide functionality such as SSH, Docker, networking, database servers and web servers.

Ubuntu 24.04 uses `systemd` for service management.

| Command                               | Full Description                                                                     | Example                                    | Expected Output                        |
| ------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------ | -------------------------------------- |
| `systemctl`                           | Displays general systemd service and system management information.                  | `systemctl`                                | Displays loaded units.                 |
| `systemctl list-units`                | Lists currently loaded systemd units.                                                | `systemctl list-units`                     | Lists active services and other units. |
| `systemctl list-units --type=service` | Lists loaded service units.                                                          | `systemctl list-units --type=service`      | Lists services and their states.       |
| `systemctl list-unit-files`           | Lists installed unit files and their enablement status.                              | `systemctl list-unit-files --type=service` | `docker.service enabled`               |
| `sudo systemctl start`                | Starts a service.                                                                    | `sudo systemctl start docker`              | No output; service started.            |
| `sudo systemctl stop`                 | Stops a running service.                                                             | `sudo systemctl stop docker`               | No output; service stopped.            |
| `sudo systemctl restart`              | Stops and starts a service.                                                          | `sudo systemctl restart docker`            | No output; service restarted.          |
| `sudo systemctl reload`               | Requests a service to reload its configuration without a full restart, if supported. | `sudo systemctl reload nginx`              | No output; configuration reloaded.     |
| `sudo systemctl status`               | Displays service state, recent logs and process information.                         | `sudo systemctl status docker`             | `Active: active (running)`             |
| `sudo systemctl enable`               | Configures a service to start automatically during boot.                             | `sudo systemctl enable docker`             | Symlink created.                       |
| `sudo systemctl disable`              | Prevents a service from starting automatically at boot.                              | `sudo systemctl disable docker`            | Symlink removed.                       |
| `sudo systemctl enable --now`         | Enables a service at boot and starts it immediately.                                 | `sudo systemctl enable --now ssh`          | Service enabled and started.           |
| `sudo systemctl disable --now`        | Disables a service at boot and stops it immediately.                                 | `sudo systemctl disable --now nginx`       | Service disabled and stopped.          |
| `systemctl is-active`                 | Checks whether a service is currently active.                                        | `systemctl is-active docker`               | `active`                               |
| `systemctl is-enabled`                | Checks whether a service is enabled to start at boot.                                | `systemctl is-enabled docker`              | `enabled`                              |
| `systemctl is-failed`                 | Checks whether a service is in a failed state.                                       | `systemctl is-failed docker`               | `inactive` or `failed`                 |
| `sudo systemctl daemon-reload`        | Reloads systemd unit definitions after adding or modifying service files.            | `sudo systemctl daemon-reload`             | No output.                             |
| `sudo systemctl reset-failed`         | Clears recorded failed states for systemd units.                                     | `sudo systemctl reset-failed nginx`        | No output.                             |
| `journalctl`                          | Displays logs collected by the systemd journal.                                      | `journalctl`                               | System journal entries.                |
| `journalctl -u`                       | Displays logs belonging to a particular service.                                     | `journalctl -u docker`                     | Docker service logs.                   |
| `journalctl -u -f`                    | Follows logs from a specified service in real time.                                  | `journalctl -u docker -f`                  | Live Docker logs.                      |
| `journalctl -b`                       | Displays logs from the current system boot.                                          | `journalctl -b`                            | Current boot logs.                     |
| `journalctl -p err`                   | Displays journal entries with error priority.                                        | `sudo journalctl -p err`                   | Error messages.                        |
| `journalctl --since`                  | Filters journal logs based on a specified time.                                      | `journalctl --since "1 hour ago"`          | Logs from the last hour.               |

**Practical example: Check why Docker is not starting.**

```
sudo systemctl status docker

sudo journalctl -u docker -n 100 --no-pager

sudo systemctl restart docker

sudo systemctl status docker
```

# **12. SSH and remote server commands**

SSH (Secure Shell) is used to connect to and manage remote Linux machines securely.

| Command             | Full Description                                                                             | Example                                                    | Expected Output                              |
| ------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------- |
| `ssh username@host` | Establishes an SSH connection to a remote Linux machine.                                     | `ssh developer@192.168.1.50`                               | Remote shell prompt.                         |
| `ssh -p`            | Connects to an SSH server running on a non-default port.                                     | `ssh -p 2222 developer@192.168.1.50`                       | Remote shell prompt.                         |
| `ssh-keygen`        | Generates an SSH key pair for authentication.                                                | `ssh-keygen -t ed25519 -C "developer@example.com"`         | Generates private and public keys.           |
| `ssh-add`           | Adds a private key to the SSH authentication agent.                                          | `ssh-add ~/.ssh/id_ed25519`                                | `Identity added`                             |
| `ssh-add -l`        | Lists identities currently loaded into the SSH agent.                                        | `ssh-add -l`                                               | Displays loaded public-key fingerprints.     |
| `ssh-copy-id`       | Copies your public SSH key to a remote account's authorized keys file.                       | `ssh-copy-id developer@192.168.1.50`                       | `Number of key(s) added: 1`                  |
| `scp`               | Securely copies files between local and remote machines over SSH.                            | `scp app.jar developer@192.168.1.50:/home/developer/`      | File transfer progress.                      |
| `scp -r`            | Recursively copies a directory to a remote machine.                                          | `scp -r Projects/ developer@192.168.1.50:/home/developer/` | Directory transferred.                       |
| `scp remote:local`  | Copies a file from a remote machine to the local machine.                                    | `scp developer@192.168.1.50:/home/developer/app.log ./`    | File downloaded.                             |
| `sftp`              | Opens an interactive secure file transfer session.                                           | `sftp developer@192.168.1.50`                              | `sftp>`                                      |
| `ssh -v`            | Displays verbose SSH connection diagnostics.                                                 | `ssh -v developer@192.168.1.50`                            | Detailed authentication and connection logs. |
| `ssh -i`            | Specifies the private key to use for authentication.                                         | `ssh -i ~/.ssh/id_ed25519 developer@192.168.1.50`          | Remote shell prompt.                         |
| `ssh -L`            | Creates local port forwarding, allowing a local port to access a remote service through SSH. | `ssh -L 3307:localhost:3306 developer@192.168.1.50`        | SSH tunnel established.                      |
| `ssh -R`            | Creates remote port forwarding, exposing a local service through a remote machine.           | `ssh -R 8080:localhost:3000 developer@192.168.1.50`        | Remote tunnel established.                   |
| `ssh-keygen -R`     | Removes an old host key entry from the local known_hosts file.                               | `ssh-keygen -R 192.168.1.50`                               | Host entry removed.                          |

**Important security practices:**

- Never share your private SSH key.
- Use a passphrase for private keys.
- Use public-key authentication where possible.
- Verify changed host fingerprints rather than blindly deleting security warnings.

# **13. Environment variables and PATH commands**

Environment variables are commonly used to configure Java, Python, Node.js, .NET, Docker and application environments.

| Command                 | Full Description                                                                                           | Example                                 | Expected Output                                        |
| ----------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------ |
| `env`                   | Displays the environment variables available to the current process.                                       | `env`                                   | Displays variables such as `PATH`, `HOME`, `USER`.     |
| `printenv`              | Displays environment variable values.                                                                      | `printenv HOME`                         | `/home/user`                                           |
| `echo $HOME`            | Displays the current user's home directory.                                                                | `echo $HOME`                            | `/home/user`                                           |
| `echo $USER`            | Displays the current username.                                                                             | `echo $USER`                            | `user`                                                 |
| `echo $PATH`            | Displays directories searched by the shell when executing commands.                                        | `echo $PATH`                            | `/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin...` |
| `export`                | Creates or updates an environment variable in the current shell and makes it available to child processes. | `export APP_ENV=development`            | No output.                                             |
| `unset`                 | Removes an environment variable from the current shell environment.                                        | `unset APP_ENV`                         | No output.                                             |
| `export PATH`           | Adds a directory to the executable search path.                                                            | `export PATH="$PATH:$HOME/.local/bin"`  | No output; PATH updated.                               |
| `source`                | Executes a shell configuration file in the current shell rather than creating a separate shell process.    | `source ~/.bashrc`                      | No output; configuration reloaded.                     |
| `printenv JAVA_HOME`    | Displays the Java installation path if `JAVA_HOME` is configured.                                          | `printenv JAVA_HOME`                    | `/usr/lib/jvm/java-21-openjdk-amd64`                   |
| `env VAR=value command` | Runs a command with a temporary environment variable without permanently modifying the current shell.      | `env APP_ENV=production python3 app.py` | Application runs with `APP_ENV=production`.            |
| `set`                   | Displays shell variables and functions.                                                                    | `set`                                   | Lists shell variables and functions.                   |
| `export -p`             | Displays exported shell variables.                                                                         | `export -p`                             | Lists exported variables.                              |
| `type`                  | Identifies whether a command is an alias, function, builtin or executable.                                 | `type cd`                               | `cd is a shell builtin`                                |
| `alias`                 | Displays existing shell aliases or creates a shortcut for a command.                                       | `alias ll='ls -lah'`                    | No output; alias created.                              |
| `unalias`               | Removes a previously configured shell alias.                                                               | `unalias ll`                            | No output.                                             |

**Example: Configure Java environment variables permanently**

Open your Bash configuration:

```
nano ~/.bashrc
```

Add:

```
export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64
export PATH=$JAVA_HOME/bin:$PATH
```

Reload:

```
source ~/.bashrc
```

Verify:

```
echo $JAVA_HOME

java -version

which java
```

# **14. Text editors and file editing commands**

| Command               | Full Description                                                                                     | Example                                       | Expected Output                       |
| --------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------- |
| `nano`                | Opens a simple terminal-based text editor.                                                           | `nano app.py`                                 | Opens `app.py` in Nano.               |
| `vim`                 | Opens the Vim terminal editor, supporting advanced text editing operations.                          | `vim app.py`                                  | Opens file in Vim.                    |
| `vi`                  | Opens the traditional vi editor or a compatible Vim implementation.                                  | `vi app.py`                                   | Opens file in vi.                     |
| `code`                | Opens a file or directory in Visual Studio Code when the `code` command is installed and configured. | `code .`                                      | Opens current directory in VS Code.   |
| `code --new-window`   | Opens the specified project in a new VS Code window.                                                 | `code --new-window Projects/`                 | Opens another VS Code window.         |
| `code --reuse-window` | Reuses an existing VS Code window to open the requested file or folder.                              | `code --reuse-window app.py`                  | Opens file in existing window.        |
| `sed -i`              | Modifies a file directly using a specified substitution.                                             | `sed -i 's/localhost/127.0.0.1/g' config.txt` | File updated without printing output. |
| `tee`                 | Creates or overwrites a file with standard input while displaying the same content.                  | `echo "Hello" \\| tee file.txt`               | `Hello`                               |
| `tee -a`              | Appends standard input to an existing file instead of replacing its contents.                        | `echo "New entry" \\| tee -a app.log`         | `New entry`                           |

**Useful Nano shortcuts:**

| Shortcut   | Description           |
| ---------- | --------------------- |
| `Ctrl + O` | Save the file.        |
| `Ctrl + X` | Exit Nano.            |
| `Ctrl + K` | Cut the current line. |
| `Ctrl + U` | Paste the cut text.   |
| `Ctrl + W` | Search for text.      |
| `Ctrl + \` | Search and replace.   |
| `Ctrl + G` | Open help.            |

# **15. Hardware and system resource commands**

| Command                    | Full Description                                                                                                 | Example                    | Expected Output                               |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------- | -------------------------- | --------------------------------------------- |
| `lscpu`                    | Displays CPU architecture, processor count, cores, threads and other CPU details.                                | `lscpu`                    | `Architecture: x86_64`                        |
| `nproc`                    | Displays the number of available processing units.                                                               | `nproc`                    | `8`                                           |
| `free -h`                  | Displays total, used and available physical memory and swap.                                                     | `free -h`                  | `Mem: 31Gi total`                             |
| `lspci`                    | Lists PCI devices such as graphics cards, network controllers and storage controllers.                           | `lspci`                    | Displays hardware devices.                    |
| `lsusb`                    | Lists connected USB devices.                                                                                     | `lsusb`                    | Displays USB device IDs and descriptions.     |
| `sudo dmidecode`           | Displays hardware information obtained from the system's SMBIOS/DMI tables.                                      | `sudo dmidecode -t system` | Manufacturer, product and system information. |
| `sudo dmidecode -t memory` | Displays memory-module information such as capacity and speed, where reported by firmware.                       | `sudo dmidecode -t memory` | RAM slot and module details.                  |
| `sensors`                  | Displays hardware sensor readings, such as CPU temperatures and fan speeds, if supported. Requires `lm-sensors`. | `sensors`                  | `Core 0: +45.0°C`                             |
| `lsblk`                    | Lists disks, partitions and their mount points.                                                                  | `lsblk`                    | `nvme0n1`, `nvme0n1p1` etc.                   |
| `lshw`                     | Displays detailed hardware information.                                                                          | `sudo lshw -short`         | CPU, RAM, storage and network details.        |
| `inxi`                     | Displays a summarized report of hardware and system information. Requires installation.                          | `inxi -F`                  | System, CPU, graphics and storage summary.    |
| `vmstat`                   | Reports virtual memory, CPU, process and I/O statistics.                                                         | `vmstat 2 5`               | Displays five reports at 2-second intervals.  |
| `iostat`                   | Displays CPU and storage I/O statistics. Requires `sysstat`.                                                     | `iostat -xz 2`             | Disk throughput and utilization statistics.   |
| `dmesg`                    | Displays kernel ring-buffer messages, useful for diagnosing hardware and driver problems.                        | `sudo dmesg -T`            | Kernel messages with readable timestamps.     |
| `journalctl -k`            | Displays kernel logs collected by systemd.                                                                       | `sudo journalctl -k -b`    | Current boot's kernel messages.               |
| `lsmod`                    | Lists currently loaded kernel modules.                                                                           | `lsmod`                    | Displays module names and usage.              |
| `modinfo`                  | Displays information about a kernel module.                                                                      | `modinfo i915`             | Intel graphics kernel module details.         |
| `uptime`                   | Displays system uptime and load averages.                                                                        | `uptime`                   | `up 5 days, load average: 0.20, 0.15, 0.10`   |

# **16. System shutdown, restart and session commands**

| Command                      | Full Description                                          | Example                             | Expected Output                  |
| ---------------------------- | --------------------------------------------------------- | ----------------------------------- | -------------------------------- |
| `sudo shutdown now`          | Shuts down the Linux machine immediately.                 | `sudo shutdown now`                 | System shutdown initiated.       |
| `sudo shutdown -h now`       | Requests an immediate system halt/shutdown.               | `sudo shutdown -h now`              | Shutdown initiated.              |
| `sudo shutdown -r now`       | Restarts the machine immediately.                         | `sudo shutdown -r now`              | Reboot initiated.                |
| `sudo reboot`                | Restarts the Linux system.                                | `sudo reboot`                       | System reboot initiated.         |
| `sudo poweroff`              | Powers off the machine.                                   | `sudo poweroff`                     | Power-off initiated.             |
| `sudo shutdown +10`          | Schedules a shutdown after 10 minutes.                    | `sudo shutdown +10`                 | `Shutdown scheduled for ...`     |
| `sudo shutdown -c`           | Cancels a pending shutdown request.                       | `sudo shutdown -c`                  | `Shutdown cancelled.`            |
| `logout`                     | Exits the current login shell.                            | `logout`                            | Session terminated.              |
| `exit`                       | Exits the current shell or terminal session.              | `exit`                              | Shell terminated.                |
| `loginctl list-sessions`     | Displays active login sessions managed by systemd-logind. | `loginctl list-sessions`            | Lists session IDs and usernames. |
| `loginctl terminate-session` | Terminates a specified login session.                     | `sudo loginctl terminate-session 3` | Session terminated.              |

# **17. Linux scheduling and automation commands**

Cron and scheduling tools are used to automate repetitive tasks, such as database backups, log cleanup, application execution and system maintenance.

| Command              | Full Description                                                                                               | Example                                         | Expected Output                                 |
| -------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------- |
| `crontab -l`         | Displays scheduled cron jobs for the current user.                                                             | `crontab -l`                                    | Lists scheduled jobs or `no crontab for user`.  |
| `crontab -e`         | Opens the current user's cron configuration for editing.                                                       | `crontab -e`                                    | Opens the configured text editor.               |
| `crontab -r`         | Deletes all cron jobs belonging to the current user.                                                           | `crontab -r`                                    | Crontab removed.                                |
| `crontab -u user -l` | Displays cron jobs belonging to a specified user.                                                              | `sudo crontab -u root -l`                       | Lists root's scheduled jobs.                    |
| `at`                 | Schedules a command to execute once at a specified future time. Requires the `at` package and running service. | `echo "python3 /home/user/app.py" \\| at 18:00` | `job 1 at ...`                                  |
| `atq`                | Lists pending one-time scheduled jobs.                                                                         | `atq`                                           | Displays scheduled job IDs and execution times. |
| `atrm`               | Removes a scheduled one-time job.                                                                              | `atrm 1`                                        | No output; job removed.                         |
| `sleep`              | Pauses command execution for a specified duration.                                                             | `sleep 10`                                      | Waits for 10 seconds.                           |
| `watch`              | Repeatedly executes a command at a specified interval.                                                         | `watch -n 5 free -h`                            | Refreshes memory information every 5 seconds.   |
| `systemd-run`        | Creates a transient systemd service or timer to execute a command.                                             | `systemd-run --on-active=5m /usr/bin/date`      | Transient timer created.                        |

**Example: Schedule a daily backup at 10 PM**

Open cron:

```
crontab -e
```

Add:

```
0 22 * * * tar -czf /home/user/backup.tar.gz /home/user/Documents/Projects
```

Cron expression:

| Field   | Value | Meaning               |
| ------- | ----- | --------------------- |
| Minute  | `0`   | At minute 0           |
| Hour    | `22`  | At 10 PM              |
| Day     | `*`   | Every day             |
| Month   | `*`   | Every month           |
| Weekday | `*`   | Every day of the week |

# **18. Linux security and system troubleshooting commands**

| Command                                     | Full Description                                                            | Example                                     | Expected Output                                     |
| ------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------- |
| `sudo ufw status`                           | Checks whether the Ubuntu firewall is active and displays configured rules. | `sudo ufw status verbose`                   | Firewall status and rules.                          |
| `sudo ufw allow`                            | Allows incoming connections on a specified port or service.                 | `sudo ufw allow 22/tcp`                     | `Rule added`                                        |
| `sudo ufw deny`                             | Blocks incoming connections on a specified port.                            | `sudo ufw deny 3306/tcp`                    | `Rule added`                                        |
| `sudo fail2ban-client status`               | Displays Fail2ban status, if installed and running.                         | `sudo fail2ban-client status`               | Lists active jails.                                 |
| `sudo passwd -l`                            | Locks a user's password-based login.                                        | `sudo passwd -l developer`                  | `password changed`                                  |
| `sudo passwd -u`                            | Unlocks a user's password.                                                  | `sudo passwd -u developer`                  | `password changed`                                  |
| `sudo chage -l`                             | Displays password aging and expiration information.                         | `sudo chage -l user`                        | Displays password expiry details.                   |
| `sudo visudo`                               | Safely edits the sudoers configuration with syntax validation.              | `sudo visudo`                               | Opens sudoers configuration.                        |
| `sudo aa-status`                            | Displays the status of AppArmor and loaded security profiles.               | `sudo aa-status`                            | Lists loaded profiles and enforcement modes.        |
| `sudo aa-status --enabled`                  | Checks whether AppArmor is enabled.                                         | `sudo aa-status --enabled`                  | Exit status indicates whether enabled.              |
| `sudo ufw app list`                         | Lists application profiles available to UFW.                                | `sudo ufw app list`                         | Lists profiles such as OpenSSH.                     |
| `sudo apt install unattended-upgrades`      | Installs the package responsible for automated security updates.            | `sudo apt install unattended-upgrades`      | Package installed.                                  |
| `sudo dpkg-reconfigure unattended-upgrades` | Opens the interactive configuration for unattended upgrades.                | `sudo dpkg-reconfigure unattended-upgrades` | Configuration prompt appears.                       |
| `sha256sum`                                 | Calculates a SHA-256 checksum for a file to verify its integrity.           | `sha256sum ubuntu.iso`                      | `e3b0... ubuntu.iso`                                |
| `sha512sum`                                 | Calculates a SHA-512 checksum for a file.                                   | `sha512sum package.tar.gz`                  | Displays SHA-512 hash.                              |
| `gpg --verify`                              | Verifies a digital signature using GPG and the appropriate public key.      | `gpg --verify file.sig file.tar.gz`         | Signature verification result.                      |
| `journalctl -p err -b`                      | Displays error-level journal entries from the current boot.                 | `sudo journalctl -p err -b`                 | System errors, if any.                              |
| `dmesg -T`                                  | Displays kernel messages with readable timestamps.                          | `sudo dmesg -T`                             | Kernel and hardware messages.                       |
| `systemctl --failed`                        | Displays systemd units that have failed.                                    | `systemctl --failed`                        | List of failed services or `0 loaded units listed`. |
| `apt-cache policy`                          | Displays available and installed versions of packages.                      | `apt-cache policy openssh-server`           | Package version and repository details.             |

# **19. Shell scripting and programming commands**

Since you work with Java, Python, .NET, Node.js and React, these commands are useful for automating your development workflows.

| Command              | Full Description                                                                                               | Example                                                        | Expected Output                     |
| -------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------------------------------- |
| `bash`               | Starts a Bash shell.                                                                                           | `bash`                                                         | New Bash prompt.                    |
| `bash script.sh`     | Executes a Bash script using Bash.                                                                             | `bash deploy.sh`                                               | Script output.                      |
| `chmod +x script.sh` | Adds execute permission to a shell script.                                                                     | `chmod +x deploy.sh`                                           | No output.                          |
| `./script.sh`        | Executes a script from the current directory if it has execute permission and a valid interpreter declaration. | `./deploy.sh`                                                  | Script output.                      |
| `sh script.sh`       | Executes a shell script using the system's `sh` interpreter.                                                   | `sh setup.sh`                                                  | Script output.                      |
| `bash -x script.sh`  | Executes a Bash script while printing commands as they are executed. Useful for debugging.                     | `bash -x deploy.sh`                                            | Displays commands and their output. |
| `bash -n script.sh`  | Checks Bash script syntax without executing it.                                                                | `bash -n deploy.sh`                                            | No output if syntax is valid.       |
| `read`               | Reads user input from the terminal into a shell variable.                                                      | `read name`                                                    | Waits for input.                    |
| `printf`             | Prints formatted text and variable values.                                                                     | `printf "Name: %s\n" "John"`                                   | `Name: John`                        |
| `source script.sh`   | Executes a script in the current shell, allowing it to modify current shell variables and functions.           | `source setup.sh`                                              | Executes the script.                |
| `test`               | Evaluates file, string and numeric conditions.                                                                 | `test -f app.py && echo "Exists"`                              | `Exists`                            |
| `[[ ]]`              | Performs conditional tests in Bash.                                                                            | `[[ -d Projects ]] && echo "Folder exists"`                    | `Folder exists`                     |
| `for`                | Iterates over a list of values in a shell script.                                                              | `for i in 1 2 3; do echo $i; done`                             | `1 2 3`                             |
| `if`                 | Executes commands conditionally based on a test result.                                                        | `if [ -f app.py ]; then echo "Found"; fi`                      | `Found`                             |
| `case`               | Performs multi-option pattern matching in shell scripts.                                                       | `case "$1" in start) echo Started;; stop) echo Stopped;; esac` | Depends on supplied argument.       |
| `read -p`            | Displays a prompt and reads user input.                                                                        | `read -p "Enter name: " name`                                  | `Enter name:`                       |
| `exit`               | Terminates the shell script or shell with an optional exit status.                                             | `exit 0`                                                       | Script exits successfully.          |
| `$?`                 | Returns the exit status of the most recently executed command.                                                 | `echo $?`                                                      | `0` means success.                  |
| `$1`, `$2`           | Accesses positional arguments passed to a shell script.                                                        | `echo $1`                                                      | Displays the first argument.        |
| `$#`                 | Returns the number of positional arguments passed to a script or function.                                     | `echo $#`                                                      | `2`                                 |
| `$@`                 | Expands all positional arguments as separate arguments.                                                        | `echo "$@"`                                                    | Displays supplied arguments.        |
| `$$`                 | Returns the process ID of the current shell.                                                                   | `echo $$`                                                      | `12345`                             |
| `set -e`             | Causes a Bash script to exit when certain commands return non-zero status.                                     | `set -e`                                                       | No output.                          |
| `set -x`             | Enables execution tracing for subsequent shell commands.                                                       | `set -x`                                                       | Commands printed before execution.  |
| `trap`               | Executes a specified command or function when the shell receives a signal or reaches an exit condition.        | `trap 'echo Exiting' EXIT`                                     | `Exiting` when shell exits.         |

**Example: Create an automated development setup script**

Create a file:

```
nano setup.sh
```

Add:

```
#!/bin/bash

set -e

echo "Updating Ubuntu packages..."

sudo apt update

echo "Installing development tools..."

sudo apt install -y \
    git \
    curl \
    wget \
    unzip \
    zip \
    vim \
    build-essential

echo "Checking installed tools..."

git --version
curl --version
python3 --version
java -version

echo "Development setup completed!"
```

Execute:

```
chmod +x setup.sh

./setup.sh
```

# **20. Developer-specific commands**

These commands are particularly useful when developing and debugging applications on Ubuntu.

| Command                           | Full Description                                                                                              | Example                                         | Expected Output                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------ |
| `git --version`                   | Displays the installed Git version.                                                                           | `git --version`                                 | `git version 2.x.x`                        |
| `git status`                      | Displays the current Git repository state, including modified, staged and untracked files.                    | `git status`                                    | `On branch main`                           |
| `git clone`                       | Downloads a Git repository to the local machine.                                                              | `git clone https://github.com/user/project.git` | `Cloning into 'project'...`                |
| `git pull`                        | Fetches and integrates changes from a remote branch into the current branch.                                  | `git pull origin main`                          | `Already up to date.` or updated files.    |
| `git push`                        | Uploads local commits to a remote repository.                                                                 | `git push origin main`                          | `Everything up-to-date` or pushed commits. |
| `git branch`                      | Lists local Git branches.                                                                                     | `git branch`                                    | `* main`                                   |
| `git checkout`                    | Switches branches or restores files, depending on arguments.                                                  | `git checkout main`                             | `Switched to branch 'main'`                |
| `git switch`                      | Switches between Git branches.                                                                                | `git switch main`                               | `Switched to branch 'main'`                |
| `node --version`                  | Displays the installed Node.js version.                                                                       | `node --version`                                | `v20.x.x`                                  |
| `npm --version`                   | Displays the installed npm version.                                                                           | `npm --version`                                 | `10.x.x`                                   |
| `npm install`                     | Installs dependencies specified in the Node.js project's package manifest.                                    | `npm install`                                   | Packages installed successfully.           |
| `npm run dev`                     | Executes the development script defined in `package.json`.                                                    | `npm run dev`                                   | `Local: http://localhost:5173/`            |
| `npm run build`                   | Executes the configured production build script.                                                              | `npm run build`                                 | `built in 5.2s`                            |
| `dotnet --info`                   | Displays installed .NET SDKs, runtimes and environment details.                                               | `dotnet --info`                                 | Displays SDK and runtime information.      |
| `dotnet --list-sdks`              | Lists installed .NET SDK versions.                                                                            | `dotnet --list-sdks`                            | `8.0.xxx [/usr/share/dotnet/sdk]`          |
| `dotnet --list-runtimes`          | Lists installed .NET runtimes.                                                                                | `dotnet --list-runtimes`                        | `Microsoft.NETCore.App 8.0.x`              |
| `dotnet restore`                  | Restores dependencies for a .NET project or solution.                                                         | `dotnet restore`                                | `Restore succeeded.`                       |
| `dotnet build`                    | Builds a .NET project or solution.                                                                            | `dotnet build`                                  | `Build succeeded.`                         |
| `dotnet run`                      | Builds and runs a .NET project.                                                                               | `dotnet run`                                    | `Now listening on: http://localhost:5000`  |
| `dotnet publish`                  | Produces deployment-ready application output.                                                                 | `dotnet publish -c Release`                     | `Publish succeeded.`                       |
| `java -version`                   | Displays the installed Java runtime version.                                                                  | `java -version`                                 | `openjdk version "21.x.x"`                 |
| `javac -version`                  | Displays the installed Java compiler version.                                                                 | `javac -version`                                | `javac 21.x.x`                             |
| `mvn -version`                    | Displays the Apache Maven version and Java environment.                                                       | `mvn -version`                                  | `Apache Maven 3.x.x`                       |
| `mvn clean install`               | Cleans, compiles, tests and packages a Maven project and installs its artifact in the local Maven repository. | `mvn clean install`                             | `BUILD SUCCESS`                            |
| `gradle --version`                | Displays Gradle version and runtime information.                                                              | `gradle --version`                              | `Gradle 8.x`                               |
| `python3 --version`               | Displays the Python interpreter version.                                                                      | `python3 --version`                             | `Python 3.12.x`                            |
| `python3 -m venv .venv`           | Creates a Python virtual environment in the project directory.                                                | `python3 -m venv .venv`                         | No output; environment created.            |
| `source .venv/bin/activate`       | Activates the project's Python virtual environment.                                                           | `source .venv/bin/activate`                     | `(.venv) user@ubuntu:~$`                   |
| `pip install -r requirements.txt` | Installs Python packages specified in the requirements file into the active environment.                      | `pip install -r requirements.txt`               | `Successfully installed ...`               |
| `mysql --version`                 | Displays the installed MySQL client version.                                                                  | `mysql --version`                               | `mysql Ver 8.x`                            |
| `mongosh --version`               | Displays the MongoDB Shell version, if installed.                                                             | `mongosh --version`                             | `2.x.x`                                    |
| `redis-cli --version`             | Displays the Redis command-line client version.                                                               | `redis-cli --version`                           | `redis-cli 7.x.x`                          |

# **21. Linux keyboard shortcuts**

These shortcuts can save considerable time when working with Ubuntu Terminal.

| Shortcut           | Full Description                                                        | Example / Usage                             | Expected Result                        |
| ------------------ | ----------------------------------------------------------------------- | ------------------------------------------- | -------------------------------------- |
| `Ctrl + C`         | Sends an interrupt signal to the foreground process.                    | Stop a running `ping` command.              | Process interrupted.                   |
| `Ctrl + Z`         | Suspends the foreground process.                                        | Suspend a running application.              | Process stopped temporarily.           |
| `Ctrl + D`         | Sends EOF to the current terminal input.                                | Exit an interactive shell or Python prompt. | Current shell or input session closes. |
| `Ctrl + L`         | Clears the terminal display.                                            | Press `Ctrl + L`.                           | Terminal screen cleared.               |
| `Ctrl + A`         | Moves the cursor to the beginning of the current command line.          | While typing a command.                     | Cursor moves to the beginning.         |
| `Ctrl + E`         | Moves the cursor to the end of the current command line.                | While typing a command.                     | Cursor moves to the end.               |
| `Ctrl + U`         | Deletes text from the cursor to the beginning of the line.              | Remove the beginning of a command.          | Text removed.                          |
| `Ctrl + K`         | Deletes text from the cursor to the end of the line.                    | Remove the remaining command.               | Text removed.                          |
| `Ctrl + W`         | Deletes the previous word.                                              | Remove the last word typed.                 | Previous word removed.                 |
| `Ctrl + R`         | Searches backward through shell command history.                        | Search for `docker run`.                    | Matching previous command displayed.   |
| `Ctrl + P`         | Displays the previous command in history.                               | Press `Ctrl + P`.                           | Previous command appears.              |
| `Ctrl + N`         | Displays the next command in history.                                   | Press `Ctrl + N`.                           | Next command appears.                  |
| `Tab`              | Autocompletes commands, filenames and directory names.                  | Type `cd Doc` and press Tab.                | Completes `Documents/`.                |
| `Up Arrow`         | Displays the previous command.                                          | Press Up Arrow.                             | Previous command appears.              |
| `Down Arrow`       | Displays the next command in history.                                   | Press Down Arrow.                           | Next command appears.                  |
| `Alt + .`          | Inserts the last argument from the previous command.                    | Reuse a previous filename.                  | Last argument inserted.                |
| `!!`               | Repeats the previous command.                                           | `sudo !!`                                   | Executes previous command with sudo.   |
| `Ctrl + Shift + C` | Copies selected terminal text in common Ubuntu terminal configurations. | Select text and press shortcut.             | Text copied.                           |
| `Ctrl + Shift + V` | Pastes copied text into the terminal.                                   | Press shortcut.                             | Text pasted.                           |

# **22. Important Linux directories**

Understanding the Linux filesystem is just as important as learning commands.

| Directory    | Full Description                                                                                  | Example                 |
| ------------ | ------------------------------------------------------------------------------------------------- | ----------------------- |
| `/`          | Root directory; the top-level directory of the entire Linux filesystem.                           | `/home`, `/etc`, `/usr` |
| `/home`      | Stores personal directories for normal users.                                                     | `/home/user`            |
| `/root`      | Home directory of the root administrator.                                                         | `/root/.bashrc`         |
| `/etc`       | Stores system-wide configuration files.                                                           | `/etc/ssh/sshd_config`  |
| `/var`       | Stores variable data such as logs, caches and application state.                                  | `/var/log/syslog`       |
| `/var/log`   | Stores system and application log files.                                                          | `/var/log/auth.log`     |
| `/usr`       | Stores many user-space applications, libraries and shared resources.                              | `/usr/bin/python3`      |
| `/usr/bin`   | Contains many executable programs.                                                                | `/usr/bin/git`          |
| `/usr/local` | Common location for software installed locally by administrators.                                 | `/usr/local/bin`        |
| `/opt`       | Common location for optional third-party software.                                                | `/opt/google/chrome`    |
| `/tmp`       | Stores temporary files, often cleaned automatically.                                              | `/tmp/temp-file`        |
| `/dev`       | Contains device files representing hardware and virtual devices.                                  | `/dev/null`, `/dev/sda` |
| `/proc`      | Virtual filesystem exposing kernel and process information.                                       | `/proc/cpuinfo`         |
| `/sys`       | Virtual filesystem exposing device, driver and kernel information.                                | `/sys/class/net`        |
| `/boot`      | Contains bootloader and kernel-related files.                                                     | `/boot/vmlinuz-*`       |
| `/mnt`       | Common temporary mount point for filesystems.                                                     | `/mnt/backup`           |
| `/media`     | Common mount location for removable devices.                                                      | `/media/user/USB`       |
| `/run`       | Stores runtime system information that generally does not persist across reboots.                 | `/run/docker`           |
| `/snap`      | Stores mounted Snap package content.                                                              | `/snap/firefox`         |
| `/lib`       | Contains essential shared libraries and kernel modules; on Ubuntu it may be linked to `/usr/lib`. | `/lib/modules`          |

# **23. Useful packages to install on a fresh Ubuntu 24.04 machine**

Since you have recently reinstalled Ubuntu, these packages are useful for everyday development and system troubleshooting.

| Package         | Installation Command                                | Purpose                                                |
| --------------- | --------------------------------------------------- | ------------------------------------------------------ |
| Git             | `sudo apt install git -y`                           | Source control and GitHub integration.                 |
| Curl            | `sudo apt install curl -y`                          | API requests, downloads and connectivity checks.       |
| Wget            | `sudo apt install wget -y`                          | Download files from URLs.                              |
| Vim             | `sudo apt install vim -y`                           | Terminal-based text editor.                            |
| Nano            | `sudo apt install nano -y`                          | Beginner-friendly terminal editor.                     |
| Tree            | `sudo apt install tree -y`                          | Display directory structures.                          |
| Htop            | `sudo apt install htop -y`                          | Interactive process monitoring.                        |
| Net-tools       | `sudo apt install net-tools -y`                     | Legacy network tools such as `ifconfig` and `netstat`. |
| DNS Utils       | `sudo apt install dnsutils -y`                      | DNS troubleshooting using `dig` and `nslookup`.        |
| Lsof            | `sudo apt install lsof -y`                          | Identify open files and network ports.                 |
| Zip / Unzip     | `sudo apt install zip unzip -y`                     | Archive extraction and compression.                    |
| Traceroute      | `sudo apt install traceroute -y`                    | Network route troubleshooting.                         |
| Build Essential | `sudo apt install build-essential -y`               | GCC, G++, Make and development tools.                  |
| Sysstat         | `sudo apt install sysstat -y`                       | CPU and disk I/O statistics.                           |
| LM Sensors      | `sudo apt install lm-sensors -y`                    | Hardware temperature monitoring.                       |
| OpenSSH         | `sudo apt install openssh-client openssh-server -y` | Remote SSH connections and server access.              |
| jq              | `sudo apt install jq -y`                            | Process and format JSON from APIs and CLI commands.    |
| Rsync           | `sudo apt install rsync -y`                         | Efficient file and directory synchronization.          |
| 7zip            | `sudo apt install 7zip -y`                          | Advanced archive management.                           |

Install the commonly used utilities together:

```
sudo apt update

sudo apt install -y \
git \
curl \
wget \
vim \
nano \
tree \
htop \
net-tools \
dnsutils \
lsof \
zip \
unzip \
traceroute \
build-essential \
sysstat \
lm-sensors \
openssh-client \
openssh-server \
jq \
rsync
```

# **24. Linux practical exercises**

Use these exercises to practise the commands on your Ubuntu 24.04 machine.

**Linux hands-on practice**

0/36 commands

**1. Basic system information**

whoami

hostnamectl

uname -a

lsb_release -a

free -h

df -h

**2. Create and manage files**

mkdir -p LinuxPractice/Projects

cd LinuxPractice/Projects

touch app.py README.md

ls -lah

cp app.py app-backup.py

mv README.md documentation.md

**3. Permissions and ownership**

chmod 755 app.py

chmod 644 documentation.md

ls -l

stat app.py

**4. Process and port monitoring**

ps aux | head -10

top

sudo ss -tulpn

sudo lsof -i :8080

**5. Network troubleshooting**

ip addr

ip route

ping -c 4 8.8.8.8

curl -I https\://example.com

nslookup google.com

**6. Package management**

sudo apt update

apt list --upgradable

git --version

python3 --version

**7. Service management**

systemctl is-active docker

sudo systemctl status docker

sudo journalctl -u docker -n 20 --no-pager

**8. Archive and backup**

tar -czvf LinuxPractice.tar.gz LinuxPractice/

tar -tzvf LinuxPractice.tar.gz

mkdir extracted

tar -xzvf LinuxPractice.tar.gz -C extracted/

Reset progress

**Safety:** These exercises create files and archives under your home directory. The permission commands modify only the practice files. Avoid experimenting with `rm -rf`, partitioning tools, `chmod -R` on system directories or firewall changes on production machines.

# **25. Official Linux and Ubuntu documentation**

| Resource                                                                                                 | Description                                               |
| -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| [Ubuntu Server Documentation](https://ubuntu.com/server/docs?utm_source=chatgpt.com)                     | Ubuntu administration, networking, security and services. |
| [Ubuntu Manpages](https://manpages.ubuntu.com/?utm_source=chatgpt.com)                                   | Detailed documentation for Linux commands.                |
| [GNU Bash Manual](https://www.gnu.org/software/bash/manual/?utm_source=chatgpt.com)                      | Bash scripting, variables, functions and shell commands.  |
| [Linux Kernel Documentation](https://www.kernel.org/doc/html/latest/?utm_source=chatgpt.com)             | Linux kernel architecture and technical details.          |
| [Systemd Documentation](https://www.freedesktop.org/software/systemd/man/latest/?utm_source=chatgpt.com) | Services, timers, logging and system management.          |
| [GNU Coreutils Manual](https://www.gnu.org/software/coreutils/manual/?utm_source=chatgpt.com)            | File, directory and system utility commands.              |

## **Recommended Linux learning order**

For day-to-day software development and Linux administration, I recommend learning in this sequence:

| Level        | Topics                 | Important commands                            |
| ------------ | ---------------------- | --------------------------------------------- |
| Beginner     | Navigation and files   | `pwd`, `ls`, `cd`, `mkdir`, `cp`, `mv`, `rm`  |
| Beginner     | File operations        | `cat`, `less`, `grep`, `find`, `head`, `tail` |
| Beginner     | Permissions            | `chmod`, `chown`, `sudo`, `umask`             |
| Intermediate | Processes              | `ps`, `top`, `htop`, `kill`, `jobs`           |
| Intermediate | Package management     | `apt`, `dpkg`                                 |
| Intermediate | Networking             | `ip`, `ping`, `curl`, `ss`, `lsof`, `ufw`     |
| Intermediate | Storage                | `df`, `du`, `lsblk`, `mount`                  |
| Intermediate | Services and logs      | `systemctl`, `journalctl`                     |
| Advanced     | SSH and remote access  | `ssh`, `scp`, `sftp`, `ssh-keygen`            |
| Advanced     | Shell scripting        | `bash`, `if`, `for`, `case`, `trap`           |
| Advanced     | Scheduling             | `cron`, `at`, `systemd-run`                   |
| Advanced     | Security               | AppArmor, UFW, ACL, GPG                       |
| Advanced     | System troubleshooting | `dmesg`, `journalctl`, `vmstat`, `iostat`     |

**My recommendation:** Learn Linux commands alongside your Docker, Java, .NET, Python and React development. In particular, become comfortable with process management, file permissions, networking, ports, systemd services, environment variables and log troubleshooting. These are the Linux skills you'll use most frequently in real-world development and deployment.












----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------












# **Python Commands – Complete Practical Reference**

This is a comprehensive Python command reference for **Ubuntu 24.04**, covering Python installation, interpreter commands, virtual environments, package management, scripts, debugging, development, project execution and troubleshooting.

The reference uses Python 3.12 as the primary example because Ubuntu 24.04 ships with Python 3.12 by default.

The tables follow your requested four-column format:

1. **Command**
2. **Full Description**
3. **Example**
4. **Expected Output** (assuming successful execution)

# **1. Python installation and version commands**

| Command                | Full Description                                                                               | Example                              | Expected Output                                             |
| ---------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------ | ----------------------------------------------------------- |
| `python3 --version`    | Displays the installed Python 3 version.                                                       | `python3 --version`                  | `Python 3.12.x`                                             |
| `python --version`     | Displays the Python version associated with the `python` command, if configured.               | `python --version`                   | `Python 3.12.x` or command not found.                       |
| `which python3`        | Displays the location of the Python 3 executable found in PATH.                                | `which python3`                      | `/usr/bin/python3`                                          |
| `command -v python3`   | Identifies how the shell resolves the Python 3 command.                                        | `command -v python3`                 | `/usr/bin/python3`                                          |
| `whereis python3`      | Searches standard locations for the Python executable, source and manual files.                | `whereis python3`                    | `python3: /usr/bin/python3 /usr/lib/python3`                |
| `python3 -V`           | Short form of the Python version command.                                                      | `python3 -V`                         | `Python 3.12.x`                                             |
| `python3 -c`           | Executes a Python statement directly from the terminal without creating a script file.         | `python3 -c "print('Hello Python')"` | `Hello Python`                                              |
| `python3 -m`           | Executes a Python module as a script.                                                          | `python3 -m http.server 8000`        | `Serving HTTP on ... port 8000`                             |
| `python3 -h`           | Displays Python interpreter command-line options.                                              | `python3 -h`                         | Displays interpreter usage.                                 |
| `python3 --help`       | Displays interpreter help information.                                                         | `python3 --help`                     | Lists command-line options.                                 |
| `python3 -VV`          | Displays detailed Python version and build information.                                        | `python3 -VV`                        | `Python 3.12.x ...`                                         |
| `python3 -m site`      | Displays Python site configuration, including package directories and user site configuration. | `python3 -m site`                    | Displays `sys.path` and site-package paths.                 |
| `python3 -m sysconfig` | Displays Python build and installation configuration details.                                  | `python3 -m sysconfig`               | Displays compiler, installation and platform configuration. |
| `python3 -m platform`  | Displays platform information through Python's platform module.                                | `python3 -m platform`                | `Linux-...-x86_64-with-glibc...`                            |

# **2. Python interpreter commands**

Python provides an interactive interpreter (REPL – Read, Evaluate, Print, Loop) that allows you to execute statements directly.

| Command                   | Full Description                                                                                        | Example                                       | Expected Output                                    |
| ------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------- | -------------------------------------------------- |
| `python3`                 | Opens the interactive Python interpreter.                                                               | `python3`                                     | `>>>`                                              |
| `python3 -i app.py`       | Executes a Python file and then opens an interactive interpreter with its resulting global namespace.   | `python3 -i app.py`                           | Executes file and displays `>>>`.                  |
| `python3 -c`              | Executes a Python expression or statement from the terminal.                                            | `python3 -c "print(10 + 20)"`                 | `30`                                               |
| `python3 -c "import sys"` | Executes a Python import statement without opening the interactive interpreter.                         | `python3 -c "import sys; print(sys.version)"` | Python version details.                            |
| `python3 -q`              | Starts the interactive interpreter without the standard introductory banner.                            | `python3 -q`                                  | `>>>`                                              |
| `python3 -S`              | Starts Python without automatically importing the `site` module.                                        | `python3 -S`                                  | `>>>`                                              |
| `python3 -B`              | Prevents Python from writing `.pyc` bytecode files.                                                     | `python3 -B app.py`                           | Executes script without generating bytecode files. |
| `python3 -O`              | Runs Python with optimization enabled, including removal of assert statements.                          | `python3 -O app.py`                           | Script executes in optimized mode.                 |
| `python3 -OO`             | Enables optimization and removes docstrings from generated bytecode.                                    | `python3 -OO app.py`                          | Script executes with higher optimization.          |
| `python3 -u`              | Runs Python with unbuffered stdout and stderr streams. Useful for containers and live application logs. | `python3 -u app.py`                           | Prints output without normal stream buffering.     |
| `python3 -X dev`          | Enables Python development mode with additional runtime checks and warnings.                            | `python3 -X dev app.py`                       | Runs with development checks.                      |
| `exit()`                  | Exits the interactive Python interpreter.                                                               | `exit()`                                      | Returns to the Linux terminal.                     |
| `quit()`                  | Another way to exit the interactive interpreter.                                                        | `quit()`                                      | Returns to the Linux terminal.                     |

**Example:**

```
python3
```

Execute the following inside the interpreter:

```
>>> a = 10>>> b = 20>>> print(a + b)30>>> name = "Python">>> print(f"Hello {name}")Hello Python>>> exit()
```

# **3. Python file and script execution commands**

| Command                                          | Full Description                                                               | Example                                              | Expected Output                           |
| ------------------------------------------------ | ------------------------------------------------------------------------------ | ---------------------------------------------------- | ----------------------------------------- |
| `python3 app.py`                                 | Executes a Python script using the Python 3 interpreter.                       | `python3 app.py`                                     | Output defined inside `app.py`.           |
| `python3 main.py`                                | Executes the application's main Python file.                                   | `python3 main.py`                                    | Application output.                       |
| `python3 -u app.py`                              | Executes a Python script with unbuffered standard output and error.            | `python3 -u app.py`                                  | Immediate log output.                     |
| `python3 -m py_compile app.py`                   | Compiles a Python file to bytecode to check its syntax.                        | `python3 -m py_compile app.py`                       | No output if compilation succeeds.        |
| `python3 -m compileall .`                        | Recursively compiles Python source files in the current directory.             | `python3 -m compileall .`                            | `Listing '.'...` and compilation results. |
| `python3 -m pdb app.py`                          | Executes a Python script under the built-in Python debugger.                   | `python3 -m pdb app.py`                              | Displays debugger prompt.                 |
| `python3 -m trace --trace app.py`                | Executes a Python script while displaying detailed line execution traces.      | `python3 -m trace --trace app.py`                    | Displays executed source lines.           |
| `python3 -m timeit`                              | Measures the execution time of a small Python statement.                       | `python3 -m timeit "sum(range(100))"`                | Displays execution time per loop.         |
| `python3 -m unittest`                            | Discovers and executes tests using Python's built-in unittest framework.       | `python3 -m unittest`                                | Test execution summary.                   |
| `python3 -m doctest`                             | Executes examples embedded in Python docstrings as tests.                      | `python3 -m doctest app.py`                          | No output if all examples pass.           |
| `python3 -m json.tool`                           | Formats and validates JSON input using Python's JSON module.                   | `python3 -m json.tool data.json`                     | Pretty-printed JSON.                      |
| `python3 -m http.server`                         | Starts a basic HTTP server serving files from the current directory.           | `python3 -m http.server 8000`                        | `Serving HTTP on 0.0.0.0 port 8000`       |
| `python3 -m http.server 8080 --directory public` | Starts an HTTP server on port 8080 serving files from the specified directory. | `python3 -m http.server 8080 --directory public`     | Server starts on port 8080.               |
| `python3 -m zipfile -c`                          | Creates a ZIP archive containing specified files.                              | `python3 -m zipfile -c project.zip app.py README.md` | Archive created.                          |
| `python3 -m zipfile -e`                          | Extracts a ZIP archive to a specified directory.                               | `python3 -m zipfile -e project.zip extracted/`       | Files extracted.                          |

# **4. Python package management commands (PIP)**

PIP (Pip Installs Packages) is Python's package installer. It is used to install, upgrade, remove and manage third-party Python libraries.

| Command                                         | Full Description                                                                                        | Example                                       | Expected Output                               |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------- |
| `pip --version`                                 | Displays the installed pip version and its Python installation location.                                | `pip --version`                               | `pip 24.x from ... (python 3.12)`             |
| `pip3 --version`                                | Displays the pip version associated with the Python 3 installation.                                     | `pip3 --version`                              | `pip 24.x ...`                                |
| `python3 -m pip --version`                      | Runs pip using the specified Python interpreter, avoiding ambiguity between Python installations.       | `python3 -m pip --version`                    | `pip 24.x ...`                                |
| `python3 -m pip install package`                | Installs a Python package from the configured package index.                                            | `python3 -m pip install requests`             | `Successfully installed requests...`          |
| `python3 -m pip install requests flask`         | Installs multiple Python packages in one command.                                                       | `python3 -m pip install requests flask`       | Packages installed successfully.              |
| `python3 -m pip install package==version`       | Installs a specific version of a package.                                                               | `python3 -m pip install django==5.1`          | `Successfully installed Django-5.1`           |
| `python3 -m pip install --upgrade package`      | Upgrades an existing package to the latest compatible version.                                          | `python3 -m pip install --upgrade requests`   | Package upgraded.                             |
| `python3 -m pip uninstall package`              | Removes an installed Python package.                                                                    | `python3 -m pip uninstall requests`           | `Successfully uninstalled requests`           |
| `python3 -m pip uninstall -y package`           | Uninstalls a package without asking for confirmation.                                                   | `python3 -m pip uninstall -y requests`        | Package removed.                              |
| `python3 -m pip list`                           | Displays all installed Python packages and versions in the current environment.                         | `python3 -m pip list`                         | `Package Version`                             |
| `python3 -m pip list --outdated`                | Displays installed packages that have newer versions available.                                         | `python3 -m pip list --outdated`              | Lists outdated packages.                      |
| `python3 -m pip show package`                   | Displays detailed information about an installed package.                                               | `python3 -m pip show requests`                | Name, version, location and dependencies.     |
| `python3 -m pip freeze`                         | Displays installed packages in requirements-file format.                                                | `python3 -m pip freeze`                       | `requests==2.x.x`                             |
| `python3 -m pip freeze > requirements.txt`      | Exports installed package versions to a requirements file.                                              | `python3 -m pip freeze > requirements.txt`    | File created.                                 |
| `python3 -m pip install -r requirements.txt`    | Installs all packages listed in a requirements file.                                                    | `python3 -m pip install -r requirements.txt`  | Dependencies installed.                       |
| `python3 -m pip check`                          | Checks whether installed packages have compatible dependencies.                                         | `python3 -m pip check`                        | `No broken requirements found.`               |
| `python3 -m pip cache info`                     | Displays information about pip's local download and wheel cache.                                        | `python3 -m pip cache info`                   | Displays cache size and entries.              |
| `python3 -m pip cache purge`                    | Removes all cached files managed by pip.                                                                | `python3 -m pip cache purge`                  | `Files removed: ...`                          |
| `python3 -m pip download package`               | Downloads a package and its dependencies without installing them.                                       | `python3 -m pip download requests`            | Downloads package files.                      |
| `python3 -m pip install --no-cache-dir package` | Installs a package without using pip's local cache.                                                     | `python3 -m pip install --no-cache-dir flask` | Package installed.                            |
| `python3 -m pip install -e .`                   | Installs the current local Python project in editable mode, when its project configuration supports it. | `python3 -m pip install -e .`                 | `Successfully installed my-project`           |
| `python3 -m pip install --user package`         | Installs a package into the current user's user-site package directory.                                 | `python3 -m pip install --user requests`      | Package installed in user site, if permitted. |

**Important Ubuntu 24.04 note:** Ubuntu manages its system Python environment through APT and may mark it as externally managed (PEP 668). You may see an `externally-managed-environment` error when installing packages globally using pip. Use a virtual environment for application dependencies rather than forcing installation with `--break-system-packages`.

# **5. Python virtual environment commands (VENV)**

A virtual environment creates an isolated Python environment for each project.

This is particularly important when working on multiple projects that require different versions of Python packages.

For example:

- Project A requires Django 5.1.
- Project B requires Django 4.2.
- Project C requires Flask.

Virtual environments allow these dependencies to remain separate.

| Command                                     | Full Description                                                                                             | Example                                     | Expected Output                             |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------- | ------------------------------------------- |
| `python3 -m venv .venv`                     | Creates a virtual environment named `.venv` in the current directory.                                        | `python3 -m venv .venv`                     | No output; environment created.             |
| `python3 -m venv venv`                      | Creates a virtual environment named `venv`.                                                                  | `python3 -m venv venv`                      | No output.                                  |
| `source .venv/bin/activate`                 | Activates the virtual environment in the current Bash shell.                                                 | `source .venv/bin/activate`                 | `(.venv) user@ubuntu:~$`                    |
| `deactivate`                                | Exits the currently activated virtual environment.                                                           | `deactivate`                                | Returns to normal terminal prompt.          |
| `which python`                              | Displays the Python executable being used in the active environment.                                         | `which python`                              | `/home/user/project/.venv/bin/python`       |
| `which pip`                                 | Displays the pip executable associated with the active environment.                                          | `which pip`                                 | `/home/user/project/.venv/bin/pip`          |
| `python --version`                          | Displays the Python version used by the active environment.                                                  | `python --version`                          | `Python 3.12.x`                             |
| `python -m pip install flask`               | Installs Flask inside the active virtual environment.                                                        | `python -m pip install flask`               | `Successfully installed Flask...`           |
| `python -m pip list`                        | Lists packages installed in the active virtual environment.                                                  | `python -m pip list`                        | Displays package names and versions.        |
| `python -m pip freeze`                      | Displays all installed packages in requirements-file format.                                                 | `python -m pip freeze`                      | `Flask==3.x.x`                              |
| `python -m pip freeze > requirements.txt`   | Saves the environment's installed package versions into a requirements file.                                 | `python -m pip freeze > requirements.txt`   | `requirements.txt` created.                 |
| `python -m pip install -r requirements.txt` | Installs all dependencies from the requirements file.                                                        | `python -m pip install -r requirements.txt` | Dependencies installed.                     |
| `python -m pip uninstall flask`             | Uninstalls Flask from the active environment.                                                                | `python -m pip uninstall flask`             | `Successfully uninstalled Flask`            |
| `python -m venv --upgrade .venv`            | Upgrades the environment's installed Python executables and scripts to the currently running Python version. | `python3 -m venv --upgrade .venv`           | Environment updated.                        |
| `python -m site`                            | Displays the package installation directories used by the active environment.                                | `python -m site`                            | Displays virtual environment package paths. |

**Practical project structure:**

```
Python_Ecommerce/
│
├── .venv/
│
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── models.py
│   └── services.py
│
├── requirements.txt
├── .gitignore
└── README.md
```

Typical execution:

```
cd Python_Ecommerce

python3 -m venv .venv

source .venv/bin/activate

python -m pip install flask requests sqlalchemy

python -m pip freeze > requirements.txt

python app/main.py

deactivate
```

**Important:** Do not commit `.venv/` to Git. Add it to `.gitignore`.

# **6. Python package and module commands**

Python provides several built-in commands and modules for inspecting, importing and managing packages.

| Command                                                   | Full Description                                                                | Example                                         | Expected Output                          |
| --------------------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------- |
| `python -m pip list`                                      | Lists all packages installed in the active environment.                         | `python -m pip list`                            | Package list.                            |
| `python -m site`                                          | Displays Python package directories and site configuration.                     | `python -m site`                                | Site-package locations.                  |
| `python -c "import sys; print(sys.path)"`                 | Displays directories Python searches when importing modules.                    | `python -c "import sys; print(sys.path)"`       | List of Python import paths.             |
| `python -c "import os; print(os.getcwd())"`               | Displays the current working directory from Python.                             | `python -c "import os; print(os.getcwd())"`     | `/home/user/project`                     |
| `python -c "import sys; print(sys.executable)"`           | Displays the exact Python executable currently running.                         | `python -c "import sys; print(sys.executable)"` | `/usr/bin/python3`                       |
| `python -c "import sys; print(sys.version)"`              | Displays detailed Python version information.                                   | `python -c "import sys; print(sys.version)"`    | Python version and build details.        |
| `python -c "import platform; print(platform.platform())"` | Displays operating system and platform information.                             | Same command                                    | `Linux-...`                              |
| `python -c "import math; print(math.sqrt(64))"`           | Executes a calculation using Python's built-in math module.                     | Same command                                    | `8.0`                                    |
| `python -m pydoc module`                                  | Displays documentation for a Python module.                                     | `python -m pydoc json`                          | JSON module documentation.               |
| `python -m pydoc -k database`                             | Searches available Python documentation for a keyword.                          | `python -m pydoc -k database`                   | Matching module names and descriptions.  |
| `python -m pydoc -p 8081`                                 | Starts a local HTTP documentation server for installed Python modules.          | `python -m pydoc -p 8081`                       | `Server ready at http://localhost:8081/` |
| `python -m ensurepip --version`                           | Displays the version of pip bundled with the Python installation, if available. | `python -m ensurepip --version`                 | `pip x.x`                                |
| `python -m zipapp`                                        | Creates executable Python ZIP applications.                                     | `python -m zipapp myapp -o myapp.pyz`           | Creates `myapp.pyz`.                     |
| `python -m tokenize`                                      | Displays the tokens generated from Python source code.                          | `python -m tokenize app.py`                     | Displays token information.              |
| `python -m ast`                                           | Parses Python source code into an abstract syntax tree.                         | `python -m ast app.py`                          | Displays AST representation.             |
| `python -m dis`                                           | Disassembles Python bytecode.                                                   | `python -m dis app.py`                          | Displays bytecode instructions.          |

# **7. Python debugging and troubleshooting commands**

These commands help identify syntax errors, runtime exceptions, performance problems and application failures.

| Command                                   | Full Description                                                                                                | Example                                                                                        | Expected Output                                       |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `python -m pdb app.py`                    | Starts the built-in Python debugger for a script.                                                               | `python -m pdb app.py`                                                                         | `(Pdb)` debugger prompt.                              |
| `python -m pdb -c continue app.py`        | Starts debugging and immediately continues execution until a breakpoint or program termination.                 | `python -m pdb -c continue app.py`                                                             | Program execution starts.                             |
| `python -m trace --trace app.py`          | Displays detailed execution traces for Python source lines.                                                     | `python -m trace --trace app.py`                                                               | Prints executed source lines.                         |
| `python -m trace --count app.py`          | Runs a script and reports which source lines were executed.                                                     | `python -m trace --count app.py`                                                               | Line execution counts.                                |
| `python -m timeit "sum(range(1000))"`     | Measures execution time for a Python statement.                                                                 | Same command                                                                                   | `10000 loops, best of 5: ...`                         |
| `python -m cProfile app.py`               | Profiles a Python script and reports function execution statistics.                                             | `python -m cProfile app.py`                                                                    | Function calls, execution times and cumulative time.  |
| `python -m cProfile -s cumulative app.py` | Sorts profiler results by cumulative execution time.                                                            | Same command                                                                                   | Slowest cumulative functions displayed first.         |
| `python -X dev app.py`                    | Runs the script in development mode with additional checks and warnings.                                        | Same command                                                                                   | Application output and relevant warnings.             |
| `python -W default app.py`                | Enables default warning display.                                                                                | Same command                                                                                   | Displays applicable Python warnings.                  |
| `python -W error app.py`                  | Converts Python warnings into exceptions.                                                                       | Same command                                                                                   | Raises an exception when a warning occurs.            |
| `python -W ignore app.py`                 | Suppresses Python warnings.                                                                                     | Same command                                                                                   | Warnings are not displayed.                           |
| `python -X faulthandler app.py`           | Enables traceback reporting for certain fatal errors and crashes.                                               | Same command                                                                                   | Displays diagnostic traceback when supported.         |
| `python -X tracemalloc app.py`            | Enables Python memory allocation tracing.                                                                       | Same command                                                                                   | Application executes with allocation tracing enabled. |
| `python -m compileall app/`               | Compiles Python files to check syntax throughout a directory.                                                   | Same command                                                                                   | Compilation results.                                  |
| `python -m py_compile app.py`             | Checks whether a Python file can be compiled successfully.                                                      | Same command                                                                                   | No output if successful.                              |
| `python -m pip check`                     | Identifies incompatible or missing installed package dependencies.                                              | Same command                                                                                   | `No broken requirements found.`                       |
| `python -m logging`                       | Does not provide a standard command-line logging runner; use Python's `logging` module inside application code. | `python -c "import logging; logging.basicConfig(level=logging.INFO); logging.info('Started')"` | `INFO:root:Started`                                   |

**Example: Debug a Python application**

Create `app.py`:

```
def calculate_total(price, quantity):    return price * quantitydef main():    price = 100    quantity = 5    total = calculate_total(price, quantity)    print("Total:", total)if __name__ == "__main__":    main()
```

Run:

```
python -m pdb app.py
```

Useful debugger commands:

| Debugger Command | Description                                                           |
| ---------------- | --------------------------------------------------------------------- |
| `l`              | Displays source code around the current execution line.               |
| `n`              | Executes the next line without entering function calls.               |
| `s`              | Steps into a function call.                                           |
| `c`              | Continues execution until the next breakpoint or program termination. |
| `b 5`            | Sets a breakpoint at line 5.                                          |
| `p total`        | Prints the value of variable `total`.                                 |
| `pp total`       | Pretty-prints the variable.                                           |
| `w`              | Displays the current stack trace.                                     |
| `a`              | Displays the arguments of the current function.                       |
| `q`              | Exits the debugger.                                                   |

# **8. Python testing commands**

Python supports built-in testing through `unittest` and several third-party testing frameworks, particularly `pytest`.

| Command                               | Full Description                                                                                     | Example                       | Expected Output             |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------- | --------------------------- |
| `python -m unittest`                  | Automatically discovers and executes unittest test cases.                                            | `python -m unittest`          | `Ran 5 tests ... OK`        |
| `python -m unittest discover`         | Searches the project for test files and executes discovered tests.                                   | `python -m unittest discover` | Test execution summary.     |
| `python -m unittest tests.test_users` | Executes a specific unittest module.                                                                 | Same command                  | Results from `test_users`.  |
| `python -m unittest -v`               | Executes tests with verbose output showing individual test names.                                    | `python -m unittest -v`       | `test_login ... ok`         |
| `pytest`                              | Discovers and executes tests using the pytest framework. Requires installation.                      | `pytest`                      | `5 passed in 0.2s`          |
| `pytest -v`                           | Executes tests with detailed names and statuses.                                                     | `pytest -v`                   | Individual test results.    |
| `pytest -q`                           | Executes tests with reduced output.                                                                  | `pytest -q`                   | `5 passed`                  |
| `pytest -x`                           | Stops test execution after the first failure.                                                        | `pytest -x`                   | Displays first failed test. |
| `pytest -k login`                     | Executes tests whose names match the given expression.                                               | `pytest -k login`             | Matching tests executed.    |
| `pytest tests/`                       | Executes tests from a specified directory.                                                           | `pytest tests/`               | Test summary.               |
| `pytest --collect-only`               | Discovers tests without executing them.                                                              | `pytest --collect-only`       | Lists collected tests.      |
| `pytest --tb=short`                   | Displays shortened traceback information when tests fail.                                            | `pytest --tb=short`           | Short failure traceback.    |
| `pytest --maxfail=2`                  | Stops execution after two failures.                                                                  | `pytest --maxfail=2`          | Stops after second failure. |
| `pytest --cov=app`                    | Executes tests and generates code coverage information for the `app` package. Requires `pytest-cov`. | `pytest --cov=app`            | Coverage summary.           |
| `python -m doctest app.py`            | Tests code examples contained in module docstrings.                                                  | Same command                  | No output if successful.    |
| `python -m compileall .`              | Checks Python source files for compilation errors without executing application tests.               | Same command                  | Compilation results.        |

# **9. Python code formatting and linting commands**

These tools help maintain readable, consistent and maintainable Python code.

| Command                 | Full Description                                                              | Example                | Expected Output                                  |
| ----------------------- | ----------------------------------------------------------------------------- | ---------------------- | ------------------------------------------------ |
| `black app.py`          | Formats Python code automatically according to Black's formatting rules.      | `black app.py`         | `reformatted app.py` or `1 file left unchanged`. |
| `black .`               | Formats all supported Python files in the current directory recursively.      | `black .`              | Formatting summary.                              |
| `black --check .`       | Checks whether files already follow Black formatting without modifying them.  | `black --check .`      | `All done!` or formatting failures.              |
| `isort app.py`          | Sorts and organizes import statements.                                        | `isort app.py`         | Import statements updated.                       |
| `isort --check-only .`  | Checks import ordering without modifying files.                               | `isort --check-only .` | `SUCCESS: All imports are sorted.`               |
| `ruff check .`          | Checks Python files for linting issues using Ruff.                            | `ruff check .`         | `All checks passed!` or diagnostics.             |
| `ruff check --fix .`    | Automatically fixes supported linting issues.                                 | `ruff check --fix .`   | Fix summary.                                     |
| `ruff format .`         | Formats Python files using Ruff's formatter.                                  | `ruff format .`        | Files formatted.                                 |
| `ruff format --check .` | Checks whether Python files follow Ruff formatting rules.                     | Same command           | Formatting status.                               |
| `mypy app.py`           | Performs static type checking using MyPy.                                     | `mypy app.py`          | `Success: no issues found`                       |
| `pylint app.py`         | Performs static code analysis and reports coding issues.                      | `pylint app.py`        | Diagnostic messages and score.                   |
| `flake8 app.py`         | Checks Python code for style violations and common programming errors.        | `flake8 app.py`        | No output if no issues are found.                |
| `pyflakes app.py`       | Detects common programming errors such as unused imports and undefined names. | `pyflakes app.py`      | No output if no issues are found.                |

Install common development tools inside your virtual environment:

```
python -m pip install black isort ruff mypy pylint flake8 pytest pytest-cov
```

Example workflow:

```
ruff check .

ruff format .

mypy app/

pytest -v
```

# **10. Python environment variables and configuration commands**

Environment variables are useful for database credentials, API keys, connection strings, application environments and configuration settings.

| Command                                              | Full Description                                                                        | Example                                              | Expected Output                               |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------- | --------------------------------------------- |
| `echo $PYTHONPATH`                                   | Displays the configured Python module search path environment variable.                 | `echo $PYTHONPATH`                                   | Displays configured paths or an empty value.  |
| `export PYTHONPATH`                                  | Configures additional directories where Python searches for modules.                    | `export PYTHONPATH="$PYTHONPATH:/home/user/project"` | No output.                                    |
| `echo $VIRTUAL_ENV`                                  | Displays the path of the currently active virtual environment.                          | `echo $VIRTUAL_ENV`                                  | `/home/user/project/.venv`                    |
| `echo $PATH`                                         | Displays executable search directories.                                                 | `echo $PATH`                                         | Colon-separated paths.                        |
| `export APP_ENV`                                     | Sets an application environment variable for the current shell and its child processes. | `export APP_ENV=development`                         | No output.                                    |
| `printenv APP_ENV`                                   | Displays the value of the specified environment variable.                               | `printenv APP_ENV`                                   | `development`                                 |
| `unset APP_ENV`                                      | Removes an environment variable from the current shell.                                 | `unset APP_ENV`                                      | No output.                                    |
| `env APP_ENV=production python app.py`               | Executes a Python application with a temporary environment variable.                    | Same command                                         | Application runs in production configuration. |
| `python -c "import os; print(os.getenv('APP_ENV'))"` | Reads an environment variable from Python using `os.getenv()`.                          | Same command                                         | `development`                                 |
| `python -c "import os; print(os.environ)"`           | Displays environment variables accessible to the Python process.                        | Same command                                         | Environment mapping.                          |
| `source .env`                                        | Loads shell-compatible variable assignments from a file into the current shell.         | `source .env`                                        | Variables become available in the shell.      |
| `export $(grep -v '^#' .env \\| xargs)`              | Exports simple environment-variable assignments from a `.env` file.                     | Same command                                         | Variables exported.                           |

**Important:** `source .env` and the `export` example are suitable only for simple shell-compatible environment files. For Python applications, use `python-dotenv` when you need to load `.env` files directly.

Example:

```
python -m pip install python-dotenv
```

`.env`:

```
APP_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_NAME=ecommerce
```

Python:

```
import osfrom dotenv import load_dotenvload_dotenv()app_env = os.getenv("APP_ENV")db_host = os.getenv("DB_HOST")db_port = os.getenv("DB_PORT")print(app_env)print(db_host)print(db_port)
```

Expected output:

```
development
localhost
3306
```

Never commit `.env` files containing passwords, tokens or other secrets.

# **11. Python file handling and data processing commands**

Python has built-in modules for handling files, directories, JSON, CSV, XML and other data formats.

| Command                                       | Full Description                                                          | Example      | Expected Output              |
| --------------------------------------------- | ------------------------------------------------------------------------- | ------------ | ---------------------------- |
| `python -m json.tool data.json`               | Validates and formats a JSON file with indentation.                       | Same command | Pretty-printed JSON.         |
| `python -m json.tool data.json output.json`   | Formats JSON and writes the result into another file.                     | Same command | Creates `output.json`.       |
| `python -c "import csv"`                      | Imports Python's built-in CSV module.                                     | Same command | No output if successful.     |
| `python -c "import json"`                     | Imports the built-in JSON module.                                         | Same command | No output if successful.     |
| `python -c "import os"`                       | Imports the operating system interface module.                            | Same command | No output.                   |
| `python -c "import pathlib"`                  | Imports the object-oriented filesystem path module.                       | Same command | No output.                   |
| `python -c "import shutil"`                   | Imports utilities for copying, moving and deleting files and directories. | Same command | No output.                   |
| `python -c "import glob"`                     | Imports the module for finding files using wildcard patterns.             | Same command | No output.                   |
| `python -m zipfile -l archive.zip`            | Lists files inside a ZIP archive.                                         | Same command | Displays archived filenames. |
| `python -m zipfile -e archive.zip extracted/` | Extracts a ZIP archive into a directory.                                  | Same command | Files extracted.             |
| `python -m zipfile -t archive.zip`            | Tests the integrity of a ZIP archive.                                     | Same command | `Done testing`               |
| `python -m tarfile -l archive.tar`            | Lists the contents of a TAR archive.                                      | Same command | Lists archive entries.       |
| `python -m tarfile -e archive.tar extracted/` | Extracts files from a TAR archive.                                        | Same command | Files extracted.             |

Useful Python file-processing example:

```
import osimport jsonimport csvimport shutilfrom pathlib import Path# Current working directoryprint(os.getcwd())# Create directoryPath("data").mkdir(exist_ok=True)# Create a text filePath("data/example.txt").write_text("Hello Python")# Read filecontent = Path("data/example.txt").read_text()print(content)# Create JSON filedata = {"name": "John", "age": 30}with open("data/user.json", "w") as file:    json.dump(data, file, indent=4)# Read JSONwith open("data/user.json") as file:    user = json.load(file)print(user)# Copy fileshutil.copy("data/example.txt", "data/example-backup.txt")
```

# **12. Python web development commands**

These commands are useful for developing REST APIs, backend applications and web applications using Flask, Django and FastAPI.

| Command                                       | Full Description                                                                               | Example      | Expected Output                                         |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------ | ------------------------------------------------------- |
| `python -m pip install flask`                 | Installs Flask, a lightweight Python web framework.                                            | Same command | Flask installed.                                        |
| `python -m pip install django`                | Installs Django, a full-featured Python web framework.                                         | Same command | Django installed.                                       |
| `python -m pip install fastapi`               | Installs FastAPI for building APIs with Python type hints.                                     | Same command | FastAPI installed.                                      |
| `python -m pip install "uvicorn[standard]"`   | Installs Uvicorn and its standard optional dependencies for running ASGI applications.         | Same command | Uvicorn installed.                                      |
| `python -m pip install requests`              | Installs the Requests library for making HTTP requests.                                        | Same command | Requests installed.                                     |
| `python -m pip install httpx`                 | Installs HTTPX for synchronous and asynchronous HTTP requests.                                 | Same command | HTTPX installed.                                        |
| `python -m pip install sqlalchemy`            | Installs SQLAlchemy for database connectivity and ORM operations.                              | Same command | SQLAlchemy installed.                                   |
| `python -m pip install alembic`               | Installs Alembic for database schema migrations with SQLAlchemy.                               | Same command | Alembic installed.                                      |
| `python -m pip install pydantic`              | Installs Pydantic for data validation and settings management.                                 | Same command | Pydantic installed.                                     |
| `python -m pip install python-multipart`      | Installs multipart form-data parsing support, often needed for FastAPI file uploads and forms. | Same command | Package installed.                                      |
| `python -m pip install gunicorn`              | Installs Gunicorn, a WSGI application server commonly used to deploy Python web applications.  | Same command | Gunicorn installed.                                     |
| `python manage.py runserver`                  | Starts Django's development server using the default address and port.                         | Same command | `Starting development server at http://127.0.0.1:8000/` |
| `python manage.py runserver 0.0.0.0:8000`     | Starts Django's development server listening on all available IPv4 interfaces.                 | Same command | Server listening on port 8000.                          |
| `python manage.py migrate`                    | Applies pending Django database migrations.                                                    | Same command | `Applying ... OK`                                       |
| `python manage.py makemigrations`             | Generates Django migration files based on model changes.                                       | Same command | `Migrations for ...`                                    |
| `python manage.py createsuperuser`            | Creates a Django administrator account.                                                        | Same command | Superuser created.                                      |
| `python manage.py shell`                      | Opens Django's interactive shell with project configuration loaded.                            | Same command | Interactive Python prompt.                              |
| `python manage.py showmigrations`             | Displays Django migrations and their applied status.                                           | Same command | Lists migrations with `[X]` or `[ ]`.                   |
| `python manage.py collectstatic`              | Collects static files from configured Django applications into the static root directory.      | Same command | `... static files copied.`                              |
| `uvicorn main:app --reload`                   | Starts a FastAPI ASGI application and automatically reloads it when source files change.       | Same command | `Uvicorn running on http://127.0.0.1:8000`              |
| `uvicorn main:app --host 0.0.0.0 --port 8000` | Starts the FastAPI application on all IPv4 interfaces at port 8000.                            | Same command | Uvicorn listening on port 8000.                         |
| `gunicorn app:app`                            | Starts a WSGI application using Gunicorn.                                                      | Same command | Gunicorn server starts.                                 |
| `flask --app app run --debug`                 | Starts a Flask development server with debug mode enabled.                                     | Same command | `Running on http://127.0.0.1:5000`                      |

**Example: Start a FastAPI application**

Install:

```
python -m pip install fastapi "uvicorn[standard]"
```

Create `main.py`:

```
from fastapi import FastAPIapp = FastAPI()@app.get("/")def home():    return {"message": "Welcome to FastAPI"}@app.get("/users/{user_id}")def get_user(user_id: int):    return {        "user_id": user_id,        "name": "John"    }
```

Run:

```
uvicorn main:app --reload
```

Test:

```
curl http://localhost:8000/
```

Expected response:

```
{
  "message": "Welcome to FastAPI"
}
```

FastAPI also provides interactive API documentation:

- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
- OpenAPI JSON: `http://localhost:8000/openapi.json`

# **13. Python database connectivity commands**

Python applications commonly connect to MySQL, PostgreSQL, SQL Server, MongoDB and Redis.

| Command                                        | Full Description                                                                                    | Example      | Expected Output                                         |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------ | ------------------------------------------------------- |
| `python -m pip install mysql-connector-python` | Installs the official MySQL Connector/Python package for connecting to MySQL.                       | Same command | Package installed.                                      |
| `python -m pip install pymysql`                | Installs PyMySQL, a pure-Python MySQL client.                                                       | Same command | Package installed.                                      |
| `python -m pip install psycopg2-binary`        | Installs a prebuilt PostgreSQL database adapter for Python.                                         | Same command | Package installed.                                      |
| `python -m pip install psycopg`                | Installs Psycopg 3, a modern PostgreSQL adapter.                                                    | Same command | Package installed.                                      |
| `python -m pip install pyodbc`                 | Installs Python ODBC connectivity support for databases such as Microsoft SQL Server.               | Same command | Package installed, subject to ODBC driver availability. |
| `python -m pip install pymongo`                | Installs the MongoDB Python driver.                                                                 | Same command | Package installed.                                      |
| `python -m pip install redis`                  | Installs the Redis Python client.                                                                   | Same command | Package installed.                                      |
| `python -m pip install sqlalchemy`             | Installs SQLAlchemy for SQL database access and ORM.                                                | Same command | Package installed.                                      |
| `python -m pip install alembic`                | Installs database migration tooling.                                                                | Same command | Package installed.                                      |
| `python -m pip install motor`                  | Installs the Motor asynchronous MongoDB driver. It is deprecated in favor of the PyMongo Async API. | Same command | Package installed, if available.                        |

**Example: Connect Python to MySQL**

```
import mysql.connectorconnection = mysql.connector.connect(    host="localhost",    user="root",    password="your_password",    database="ecommerce")cursor = connection.cursor()cursor.execute("SELECT * FROM products")for row in cursor.fetchall():    print(row)cursor.close()connection.close()
```

Run:

```
python mysql_connection.py
```

Expected output:

```
(1, 'Laptop', 50000)
(2, 'Mobile', 25000)
(3, 'Keyboard', 1500)
```

# **14. Python data science and AI/ML commands**

These packages are particularly important when working with data science, machine learning, artificial intelligence, NLP, LLMs and generative AI.

| Command                                       | Full Description                                                                             | Example      | Expected Output                                            |
| --------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------ | ---------------------------------------------------------- |
| `python -m pip install numpy`                 | Installs NumPy for numerical computations and multidimensional arrays.                       | Same command | NumPy installed.                                           |
| `python -m pip install pandas`                | Installs Pandas for data manipulation and analysis.                                          | Same command | Pandas installed.                                          |
| `python -m pip install matplotlib`            | Installs Matplotlib for plotting and data visualization.                                     | Same command | Matplotlib installed.                                      |
| `python -m pip install seaborn`               | Installs Seaborn for statistical data visualization.                                         | Same command | Seaborn installed.                                         |
| `python -m pip install scipy`                 | Installs SciPy for scientific and mathematical computations.                                 | Same command | SciPy installed.                                           |
| `python -m pip install scikit-learn`          | Installs Scikit-learn for machine learning algorithms and model evaluation.                  | Same command | Scikit-learn installed.                                    |
| `python -m pip install jupyterlab`            | Installs JupyterLab, an interactive development environment for notebooks.                   | Same command | JupyterLab installed.                                      |
| `python -m pip install notebook`              | Installs the classic Jupyter Notebook interface.                                             | Same command | Notebook installed.                                        |
| `python -m pip install ipykernel`             | Installs the Python kernel used by Jupyter notebooks and other notebook interfaces.          | Same command | IPython kernel installed.                                  |
| `python -m pip install nltk`                  | Installs Natural Language Toolkit for natural language processing.                           | Same command | NLTK installed.                                            |
| `python -m pip install spacy`                 | Installs spaCy for industrial-strength NLP processing.                                       | Same command | spaCy installed.                                           |
| `python -m pip install transformers`          | Installs Hugging Face Transformers for working with pretrained language and other AI models. | Same command | Transformers installed.                                    |
| `python -m pip install torch`                 | Installs PyTorch for deep learning and tensor computations.                                  | Same command | PyTorch installed.                                         |
| `python -m pip install tensorflow`            | Installs TensorFlow for machine learning and deep learning.                                  | Same command | TensorFlow installed, subject to platform compatibility.   |
| `python -m pip install keras`                 | Installs Keras for building and training deep learning models.                               | Same command | Keras installed.                                           |
| `python -m pip install langchain`             | Installs LangChain for developing applications powered by language models.                   | Same command | LangChain installed.                                       |
| `python -m pip install langchain-community`   | Installs community integrations for LangChain.                                               | Same command | Package installed.                                         |
| `python -m pip install langchain-openai`      | Installs OpenAI integrations for LangChain.                                                  | Same command | Package installed.                                         |
| `python -m pip install chromadb`              | Installs Chroma, a vector database used in AI and RAG applications.                          | Same command | ChromaDB installed.                                        |
| `python -m pip install faiss-cpu`             | Installs CPU-based FAISS for similarity search and vector indexing.                          | Same command | FAISS installed, subject to Python/platform compatibility. |
| `python -m pip install sentence-transformers` | Installs libraries for generating sentence and document embeddings.                          | Same command | Package installed.                                         |
| `python -m pip install openai`                | Installs the OpenAI Python SDK.                                                              | Same command | OpenAI SDK installed.                                      |
| `python -m pip install ollama`                | Installs the Ollama Python client library.                                                   | Same command | Package installed.                                         |

**Start JupyterLab:**

```
jupyter lab
```

Expected output:

```
Jupyter Server is running at:
http://localhost:8888/lab
```

**Start Jupyter Notebook:**

```
jupyter notebook
```

Expected output:

```
http://localhost:8888/tree
```

**Verify installed data science packages:**

```
python -c "import numpy, pandas, sklearn; print('All libraries loaded successfully')"
```

Expected output:

```
All libraries loaded successfully
```

Note: TensorFlow, PyTorch and Transformers may require additional platform-specific configuration, model downloads or GPU dependencies. Installing a package does not automatically provide GPU acceleration.

# **15. Python concurrency and asynchronous programming commands**

Python supports multiple approaches to executing tasks concurrently.

| Command                         | Full Description                                                                                      | Example                      | Expected Output          |
| ------------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------- | ------------------------ |
| `python -m pip install asyncio` | Not required for normal asynchronous programming; `asyncio` is included in Python's standard library. | `python -c "import asyncio"` | No output.               |
| `python -m pip install aiohttp` | Installs an asynchronous HTTP client/server library.                                                  | Same command                 | Package installed.       |
| `python -m pip install httpx`   | Installs an HTTP client supporting synchronous and asynchronous operations.                           | Same command                 | Package installed.       |
| `python -m pip install celery`  | Installs Celery for distributed background task execution.                                            | Same command                 | Celery installed.        |
| `python -m pip install redis`   | Installs Redis support, commonly used as a Celery broker or result backend.                           | Same command                 | Redis package installed. |
| `python -m pip install gevent`  | Installs a coroutine-based concurrency framework using greenlets.                                     | Same command                 | Gevent installed.        |
| `python -m pip install uvloop`  | Installs an alternative high-performance asyncio event loop where supported.                          | Same command                 | Uvloop installed.        |

Python's standard concurrency modules include:

| Module               | Purpose                                                 | Example                                             |
| -------------------- | ------------------------------------------------------- | --------------------------------------------------- |
| `threading`          | Runs multiple threads within a process.                 | `import threading`                                  |
| `multiprocessing`    | Executes work using multiple processes.                 | `import multiprocessing`                            |
| `asyncio`            | Supports asynchronous and concurrent I/O operations.    | `import asyncio`                                    |
| `concurrent.futures` | Provides thread and process executor interfaces.        | `from concurrent.futures import ThreadPoolExecutor` |
| `queue`              | Provides thread-safe queue structures.                  | `import queue`                                      |
| `subprocess`         | Starts and manages external operating system processes. | `import subprocess`                                 |

Example:

```
import asyncioasync def fetch_user():    print("Fetching user...")    await asyncio.sleep(2)    print("User fetched")async def main():    await asyncio.gather(        fetch_user(),        fetch_user()    )asyncio.run(main())
```

Execute:

```
python async_example.py
```

Expected output:

```
Fetching user...
Fetching user...
User fetched
User fetched
```

# **16. Python packaging and distribution commands**

These commands are useful when converting Python applications into reusable packages or distributing them to other developers.

| Command                               | Full Description                                                                   | Example      | Expected Output                                        |
| ------------------------------------- | ---------------------------------------------------------------------------------- | ------------ | ------------------------------------------------------ |
| `python -m pip install build`         | Installs the Python build frontend.                                                | Same command | Build package installed.                               |
| `python -m build`                     | Builds source and wheel distributions using the project's packaging configuration. | Same command | Creates `dist/` containing `.tar.gz` and `.whl` files. |
| `python -m pip install wheel`         | Installs the wheel packaging library.                                              | Same command | Wheel installed.                                       |
| `python -m pip install setuptools`    | Installs setuptools for Python package building and distribution.                  | Same command | Setuptools installed.                                  |
| `python -m pip install twine`         | Installs Twine for uploading Python distributions to package repositories.         | Same command | Twine installed.                                       |
| `python -m twine check dist/*`        | Validates package distribution metadata and README rendering.                      | Same command | `PASSED`                                               |
| `python -m twine upload dist/*`       | Uploads distributions to a configured Python package repository.                   | Same command | Upload progress and success.                           |
| `python -m zipapp myapp -o myapp.pyz` | Creates a ZIP-based executable Python application.                                 | Same command | `myapp.pyz` created.                                   |
| `python myapp.pyz`                    | Executes a Python ZIP application when it has an appropriate `__main__.py`.        | Same command | Application output.                                    |
| `python -m pip install -e .`          | Installs the current package in editable mode.                                     | Same command | Package installed in editable mode.                    |
| `python -m pip wheel . -w dist/`      | Builds a wheel for the current project and writes it into the specified directory. | Same command | Wheel created in `dist/`.                              |

Typical project structure for a distributable package:

```
my_package/
│
├── pyproject.toml
│
├── README.md
│
├── src/
│   └── my_package/
│       ├── __init__.py
│       └── main.py
│
└── tests/
```

# **17. Python documentation and help commands**

| Command                      | Full Description                                                               | Example                            | Expected Output                    |
| ---------------------------- | ------------------------------------------------------------------------------ | ---------------------------------- | ---------------------------------- |
| `help()`                     | Opens Python's interactive help system.                                        | `python3` then `help()`            | `help>` prompt.                    |
| `help(str)`                  | Displays documentation for Python's string type.                               | Inside interpreter: `help(str)`    | String method documentation.       |
| `help(list)`                 | Displays documentation for Python's list type.                                 | Inside interpreter: `help(list)`   | List documentation.                |
| `help(dict)`                 | Displays documentation for Python's dictionary type.                           | Inside interpreter: `help(dict)`   | Dictionary documentation.          |
| `help(module)`               | Displays documentation for a module or object.                                 | `help(json)` after importing JSON. | Module documentation.              |
| `dir(object)`                | Lists available attributes and methods of an object.                           | `dir("Python")`                    | String attributes and methods.     |
| `type(object)`               | Returns the type or class of an object.                                        | `type(100)`                        | `<class 'int'>`                    |
| `id(object)`                 | Returns the identity value of an object during its lifetime.                   | `id("Python")`                     | An integer identity value.         |
| `vars(object)`               | Returns an object's `__dict__` when available.                                 | `vars(my_object)`                  | Dictionary of instance attributes. |
| `callable(object)`           | Checks whether an object can be called like a function.                        | `callable(print)`                  | `True`                             |
| `isinstance(object, class)`  | Checks whether an object is an instance of a particular class or its subclass. | `isinstance(10, int)`              | `True`                             |
| `issubclass(class1, class2)` | Checks whether one class inherits from another.                                | `issubclass(bool, int)`            | `True`                             |
| `repr(object)`               | Returns the developer-oriented representation of an object.                    | `repr("Hello")`                    | `"'Hello'"`                        |
| `print(object)`              | Displays an object's human-readable representation.                            | `print("Hello")`                   | `Hello`                            |
| `enumerate(iterable)`        | Produces index-value pairs while iterating over a collection.                  | `list(enumerate(["A","B"]))`       | `[(0, 'A'), (1, 'B')]`             |
| `zip(iterable1, iterable2)`  | Combines elements from multiple iterables into tuples.                         | `list(zip([1,2], ["A","B"]))`      | `[(1, 'A'), (2, 'B')]`             |

# **18. Python installation on Ubuntu 24.04**

These commands are useful when setting up Python on a newly installed Ubuntu machine.

| Command                                 | Full Description                                                                                                        | Example           | Expected Output                         |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ----------------- | --------------------------------------- |
| `sudo apt update`                       | Updates the Ubuntu package index.                                                                                       | `sudo apt update` | Package lists updated.                  |
| `sudo apt install python3 -y`           | Installs the Python 3 interpreter.                                                                                      | Same command      | Python installed.                       |
| `sudo apt install python3-pip -y`       | Installs pip for Python 3.                                                                                              | Same command      | pip installed.                          |
| `sudo apt install python3-venv -y`      | Installs support for creating Python virtual environments.                                                              | Same command      | venv installed.                         |
| `sudo apt install python3-dev -y`       | Installs Python development headers required by some packages with native extensions.                                   | Same command      | Development headers installed.          |
| `sudo apt install build-essential -y`   | Installs compiler and build tools required by some Python packages.                                                     | Same command      | GCC, G++ and Make installed.            |
| `sudo apt install python-is-python3 -y` | Configures the `python` command to point to Python 3 on Ubuntu.                                                         | Same command      | `python` command available.             |
| `sudo apt install python3-full -y`      | Installs a fuller Python environment, including additional standard-library components and virtual environment support. | Same command      | Additional Python components installed. |
| `sudo apt install idle3 -y`             | Installs IDLE, Python's basic integrated development environment.                                                       | Same command      | IDLE installed.                         |
| `sudo apt install python3-tk -y`        | Installs Tkinter support for Python GUI applications.                                                                   | Same command      | Tkinter installed.                      |
| `sudo apt install python3-gdbm -y`      | Installs GNU DBM database support for Python, if available for the selected interpreter.                                | Same command      | Package installed.                      |
| `sudo apt install python3-doc -y`       | Installs Python documentation packages available in Ubuntu repositories.                                                | Same command      | Documentation installed.                |

Recommended initial installation:

```
sudo apt update

sudo apt install -y \
python3 \
python3-pip \
python3-venv \
python3-dev \
python3-full \
build-essential \
python-is-python3 \
git \
curl \
wget
```

Verify:

```
python3 --version

python --version

pip3 --version

python3 -m venv --help

which python3

which pip3
```

**Important:** Do not replace Ubuntu's system Python or manually change `/usr/bin/python3` to another version. Ubuntu system tools may depend on the distribution's Python version.

# **19. Python and VS Code commands**

Since you use VS Code for Java, .NET, React and Angular development, these commands will also be useful for Python development.

| Command                                           | Full Description                                                               | Example        | Expected Output                       |
| ------------------------------------------------- | ------------------------------------------------------------------------------ | -------------- | ------------------------------------- |
| `code .`                                          | Opens the current Python project directory in Visual Studio Code.              | `code .`       | VS Code opens the project.            |
| `code main.py`                                    | Opens a particular Python file in VS Code.                                     | `code main.py` | Opens `main.py`.                      |
| `code --new-window .`                             | Opens the current project in a new VS Code window.                             | Same command   | New VS Code window.                   |
| `python -m pip install debugpy`                   | Installs Debug Adapter for Python, which supports Python debugging in VS Code. | Same command   | Debugpy installed.                    |
| `python -m debugpy --listen 5678 app.py`          | Starts a Python application with a debugging server listening on port 5678.    | Same command   | Application starts with debug server. |
| `python -m pip install ipykernel`                 | Installs the Python kernel required for Jupyter notebooks.                     | Same command   | IPython kernel installed.             |
| `python -m ipykernel install --user --name myenv` | Registers the current Python environment as a Jupyter kernel.                  | Same command   | `Installed kernelspec myenv`          |
| `jupyter kernelspec list`                         | Displays available Jupyter kernels.                                            | Same command   | Lists registered kernels.             |
| `python -m pip show debugpy`                      | Displays installed debugpy package information.                                | Same command   | Package details.                      |
| `python -m pip show ipykernel`                    | Displays installed IPython kernel information.                                 | Same command   | Package details.                      |

**Recommended VS Code extensions:**

- Python – Microsoft
- Pylance – Microsoft
- Python Debugger – Microsoft
- Jupyter – Microsoft
- Ruff – Python linting and formatting

Useful VS Code debugging configuration:

Create `.vscode/launch.json`:

```
{
    "version": "0.2.0",
    "configurations": [
        {
            "name": "Python: Current File",
            "type": "debugpy",
            "request": "launch",
            "program": "${file}",
            "console": "integratedTerminal",
            "justMyCode": true
        }
    ]
}
```

You can then:

1. Open your Python file.
2. Set breakpoints.
3. Press `F5`.
4. Use Step Over, Step Into and Step Out.
5. Inspect variables and the call stack.

# **20. Python commands with Docker**

These commands are useful when containerizing Python applications and running them with Docker.

| Command                                 | Full Description                                                                               | Example                                 | Expected Output                         |
| --------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------- | --------------------------------------- |
| `python --version`                      | Checks the Python version in the current environment.                                          | `python --version`                      | `Python 3.12.x`                         |
| `docker build -t python-app .`          | Builds a Docker image using the Dockerfile in the current directory.                           | Same command                            | `Successfully tagged python-app:latest` |
| `docker images`                         | Lists locally available Docker images.                                                         | `docker images`                         | Displays `python-app`.                  |
| `docker run python-app`                 | Creates and runs a container from the specified image.                                         | Same command                            | Python application output.              |
| `docker run -it python-app bash`        | Starts a container with an interactive Bash shell, if Bash is available in the image.          | Same command                            | Container shell prompt.                 |
| `docker run -d -p 8000:8000 python-app` | Runs a Python web application in detached mode and maps host port 8000 to container port 8000. | Same command                            | Container ID.                           |
| `docker ps`                             | Displays running Python application containers.                                                | `docker ps`                             | Running container details.              |
| `docker ps -a`                          | Displays all containers, including stopped Python containers.                                  | `docker ps -a`                          | Running and exited containers.          |
| `docker logs container_id`              | Displays application logs from a Python container.                                             | `docker logs python-container`          | Python application logs.                |
| `docker exec -it container_id bash`     | Opens an interactive Bash shell inside a running Python container.                             | `docker exec -it python-container bash` | Container shell prompt.                 |
| `docker stop container_id`              | Stops a running Python application container.                                                  | `docker stop python-container`          | Container ID.                           |
| `docker start container_id`             | Starts an existing stopped Python application container.                                       | `docker start python-container`         | Container ID.                           |
| `docker restart container_id`           | Restarts a Python application container.                                                       | `docker restart python-container`       | Container ID.                           |
| `docker rm container_id`                | Removes a stopped Python application container.                                                | `docker rm python-container`            | No output.                              |
| `docker rmi python-app`                 | Removes the Python application Docker image when it is not being used by containers.           | Same command                            | Image removed.                          |

Example Python Dockerfile:

```
FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["python", "main.py"]
```

Build and run:

```
docker build -t python-app .

docker run -d \
    --name python-container \
    -p 8000:8000 \
    python-app

docker ps

docker logs python-container
```

Note: Your `main.py` must start a web server listening on `0.0.0.0:8000` for this port mapping to work.

# **21. Python error and troubleshooting commands**

| Command                                                                       | Full Description                                                               | Example                    | Expected Output                             |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | -------------------------- | ------------------------------------------- |
| `python -m pip check`                                                         | Checks whether installed package dependencies are compatible.                  | Same command               | `No broken requirements found.`             |
| `python -m compileall .`                                                      | Checks Python files for compilation errors.                                    | Same command               | Compilation results.                        |
| `python -m py_compile app.py`                                                 | Checks syntax in a particular Python file.                                     | Same command               | No output if successful.                    |
| `python -X dev app.py`                                                        | Enables additional runtime checks and development warnings.                    | Same command               | Additional diagnostic information.          |
| `python -X faulthandler app.py`                                               | Enables traceback reporting for fatal errors.                                  | Same command               | Detailed diagnostics for supported crashes. |
| `python -m pdb app.py`                                                        | Starts the application in the debugger.                                        | Same command               | `(Pdb)`                                     |
| `python -m cProfile app.py`                                                   | Profiles application execution.                                                | Same command               | Execution statistics.                       |
| `python -m pip show package`                                                  | Checks whether a particular package is installed and displays its information. | `python -m pip show numpy` | Package details or warning.                 |
| `python -c "import sys; print(sys.executable)"`                               | Checks which Python interpreter is running.                                    | Same command               | Python executable path.                     |
| `python -c "import sys; print(sys.path)"`                                     | Checks Python's module search paths.                                           | Same command               | List of module directories.                 |
| `python -c "import importlib.util; print(importlib.util.find_spec('flask'))"` | Checks whether Python can locate a particular importable module.               | Same command               | Module specification or `None`.             |
| `python -c "import os; print(os.getcwd())"`                                   | Checks the current working directory.                                          | Same command               | Current directory path.                     |
| `python -m site --user-site`                                                  | Displays the user-level site-packages directory.                               | Same command               | User package directory.                     |
| `python -m pip config list`                                                   | Displays active pip configuration settings.                                    | Same command               | Configured pip options.                     |
| `python -m pip debug --verbose`                                               | Displays detailed pip environment and compatibility information.               | Same command               | Python and wheel compatibility details.     |

## **Common Python errors and their solutions**

| Error                                | Reason                                                                   | Solution                                                                |
| ------------------------------------ | ------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| `python: command not found`          | Python command is not configured or installed.                           | Use `python3` or install `python-is-python3`.                           |
| `pip: command not found`             | pip is not installed or not available in PATH.                           | Use `python3 -m pip` after installing pip.                              |
| `ModuleNotFoundError`                | Required module is not available in the active interpreter environment.  | Activate the correct virtual environment and install the package.       |
| `externally-managed-environment`     | Ubuntu protects its system-managed Python environment.                   | Create and activate a virtual environment.                              |
| `Permission denied`                  | Current user lacks the required file or directory permissions.           | Check permissions and ownership using `ls -l`, `chmod` or `chown`.      |
| `SyntaxError`                        | Python code contains invalid syntax.                                     | Inspect the indicated source line.                                      |
| `IndentationError`                   | Python indentation is inconsistent or invalid.                           | Correct indentation.                                                    |
| `ImportError`                        | A requested object or module cannot be imported as written.              | Check package version and import name.                                  |
| `Address already in use`             | Another process is using the requested application port.                 | Run `sudo ss -tulpn` and inspect the process.                           |
| `No module named venv`               | Virtual environment support is unavailable for the selected interpreter. | Install the matching Ubuntu `python3-venv` package.                     |
| `pip's dependency resolver` warnings | Package dependency versions conflict.                                    | Inspect dependencies using `pip check` and resolve version constraints. |

# **22. Python keyboard shortcuts**

These are particularly useful when working in the Python interactive interpreter, IDLE and VS Code.

| Shortcut     | Full Description                                                                                              | Example / Usage                       | Expected Result                    |
| ------------ | ------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ---------------------------------- |
| `Ctrl + C`   | Interrupts the current Python operation.                                                                      | Stop an infinite loop.                | `KeyboardInterrupt`                |
| `Ctrl + D`   | Sends EOF in Linux terminals.                                                                                 | Exit interactive Python.              | Python interpreter closes.         |
| `Ctrl + L`   | Clears the terminal display in common Linux terminals.                                                        | Press `Ctrl + L`.                     | Terminal cleared.                  |
| `Up Arrow`   | Displays a previous command in the interactive interpreter.                                                   | Press Up Arrow.                       | Previous Python statement appears. |
| `Down Arrow` | Displays a later command in command history.                                                                  | Press Down Arrow.                     | Next history entry appears.        |
| `Tab`        | Autocompletes available names and attributes in the standard interpreter when readline completion is enabled. | Type `str.` and press Tab in IPython. | Available attributes displayed.    |
| `Ctrl + A`   | Moves to the beginning of the current terminal input line.                                                    | Edit a Python command.                | Cursor moves to the beginning.     |
| `Ctrl + E`   | Moves to the end of the current terminal input line.                                                          | Edit a Python command.                | Cursor moves to the end.           |
| `Ctrl + R`   | Searches backward through shell command history.                                                              | Search for `python app.py`.           | Matching command displayed.        |

# **23. Important Python file and folder structure**

Understanding these files and folders is important when developing professional Python applications.

| File / Folder      | Full Description                                                                              | Example                                |
| ------------------ | --------------------------------------------------------------------------------------------- | -------------------------------------- |
| `main.py`          | Common entry point for executing a Python application.                                        | `python main.py`                       |
| `__init__.py`      | Marks a directory as a regular Python package and can initialize package-level functionality. | `app/__init__.py`                      |
| `__main__.py`      | Defines what executes when a package or ZIP application is run using `python -m`.             | `python -m mypackage`                  |
| `requirements.txt` | Lists Python dependencies, often with pinned versions.                                        | `Flask==3.1.0`                         |
| `pyproject.toml`   | Stores modern Python project metadata, build-system settings and tool configurations.         | Ruff, Black, setuptools configuration. |
| `setup.py`         | Legacy Python package configuration and build script.                                         | `python setup.py`                      |
| `.venv/`           | Contains an isolated Python environment and its installed packages.                           | `.venv/bin/python`                     |
| `venv/`            | Another commonly used virtual environment directory name.                                     | `venv/bin/activate`                    |
| `.env`             | Stores application-specific environment variables.                                            | `DB_HOST=localhost`                    |
| `.gitignore`       | Defines files and folders Git should ignore.                                                  | `.venv/`, `.env`, `__pycache__/`       |
| `__pycache__/`     | Contains generated Python bytecode cache files.                                               | `main.cpython-312.pyc`                 |
| `*.pyc`            | Compiled Python bytecode files.                                                               | `app.cpython-312.pyc`                  |
| `tests/`           | Common directory for application tests.                                                       | `tests/test_users.py`                  |
| `src/`             | Common source-code directory used by Python package layouts.                                  | `src/my_package/`                      |
| `dist/`            | Contains built Python package distributions.                                                  | `my_package-1.0.0.whl`                 |
| `build/`           | Temporary build output used by Python packaging tools.                                        | `build/lib/`                           |
| `README.md`        | Contains project information and setup instructions.                                          | `README.md`                            |

Example `.gitignore`:

```
# Virtual environments
.venv/
venv/

# Environment variables
.env
.env.*

# Python cache
__pycache__/
*.py[cod]

# Build artifacts
build/
dist/
*.egg-info/

# Testing and coverage
.pytest_cache/
.coverage
htmlcov/

# IDE
.vscode/
.idea/

# Logs
*.log
```

# **24. Recommended Python development environment**

For your Python learning and development on Ubuntu 24.04, this is a useful combination.

| Category            | Recommended Tool          | Purpose                                     |
| ------------------- | ------------------------- | ------------------------------------------- |
| Language            | Python 3.12               | Primary Python development.                 |
| Package manager     | pip                       | Install Python libraries.                   |
| Environment         | venv                      | Manage isolated dependencies.               |
| IDE                 | VS Code                   | Development and debugging.                  |
| Code intelligence   | Pylance                   | Autocomplete and type analysis.             |
| Formatting          | Black / Ruff              | Consistent code formatting.                 |
| Linting             | Ruff / Pylint             | Code quality analysis.                      |
| Type checking       | MyPy                      | Static type checking.                       |
| Testing             | pytest                    | Automated testing.                          |
| API development     | FastAPI                   | REST API development.                       |
| Web development     | Django / Flask            | Backend development.                        |
| Database ORM        | SQLAlchemy                | Database operations.                        |
| Database migrations | Alembic                   | Database schema versioning.                 |
| HTTP client         | Requests / HTTPX          | Calling external APIs.                      |
| Data analysis       | Pandas / NumPy            | Data manipulation.                          |
| Visualization       | Matplotlib                | Charts and graphs.                          |
| Machine learning    | Scikit-learn              | ML algorithms.                              |
| Deep learning       | PyTorch / TensorFlow      | Neural networks and deep learning.          |
| NLP                 | spaCy / NLTK              | Natural language processing.                |
| GenAI               | OpenAI SDK / Transformers | LLM application development.                |
| RAG                 | LangChain / LlamaIndex    | Retrieval-augmented generation.             |
| Vector database     | ChromaDB / FAISS          | Embedding storage and similarity search.    |
| Containerization    | Docker                    | Package and run applications in containers. |

# **25. Python hands-on practice**

Use these exercises to practise the Python commands on your Ubuntu machine.

**Python command practice**

0/32 completed

**1. Installation and interpreter**

python3 --version

python3 -m pip --version

python3 -c "print('Hello Python')"

python3 -c "import sys; print(sys.executable)"

**2. Create a Python project**

mkdir PythonPractice

cd PythonPractice

touch main.py README.md

code .

**3. Virtual environment**

python3 -m venv .venv

source .venv/bin/activate

which python

python --version

**4. Package management**

python -m pip install requests flask

python -m pip list

python -m pip show requests

python -m pip freeze > requirements.txt

**5. Python execution**

python -m py_compile main.py

python main.py

python -m pdb main.py

python -m cProfile main.py

**6. Web API development**

python -m pip install fastapi "uvicorn[standard]"

uvicorn main:app --reload

curl http\://localhost:8000/

curl http\://localhost:8000/docs

**7. Code quality**

python -m pip install ruff black mypy

ruff check .

ruff format .

mypy .

**8. Environment cleanup**

python -m pip freeze > requirements.txt

deactivate

python --version

ls -lah

Reset progress

*Note:* The FastAPI exercise assumes you have created a `main.py` containing a FastAPI application with a `/` endpoint. Similarly, the code-quality commands assume your virtual environment is active.

## **Recommended Python learning order**

| Level        | Topics               | What to learn                                                |
| ------------ | -------------------- | ------------------------------------------------------------ |
| Beginner     | Python fundamentals  | Variables, data types, operators, conditions, loops.         |
| Beginner     | Data structures      | Lists, tuples, sets, dictionaries.                           |
| Beginner     | Functions            | Arguments, return values, lambda, recursion.                 |
| Beginner     | OOP                  | Classes, objects, inheritance, polymorphism, abstraction.    |
| Intermediate | Exception handling   | try, except, finally, custom exceptions.                     |
| Intermediate | File handling        | Text, CSV, JSON, XML, file operations.                       |
| Intermediate | Modules and packages | Imports, package structure, `__init__.py`.                   |
| Intermediate | Virtual environments | venv, pip, requirements.txt.                                 |
| Intermediate | Advanced Python      | Decorators, generators, iterators, context managers.         |
| Intermediate | Async programming    | asyncio, async/await, threading, multiprocessing.            |
| Advanced     | Backend development  | Flask, Django, FastAPI, REST APIs.                           |
| Advanced     | Databases            | MySQL, PostgreSQL, SQL Server, MongoDB, Redis.               |
| Advanced     | Testing and quality  | pytest, unittest, Ruff, Black, MyPy.                         |
| Advanced     | Data science         | NumPy, Pandas, Matplotlib, SciPy.                            |
| Advanced     | Machine learning     | Scikit-learn, feature engineering, model evaluation.         |
| Advanced     | Deep learning        | PyTorch, TensorFlow, neural networks.                        |
| Advanced     | NLP                  | NLTK, spaCy, Transformers.                                   |
| Advanced     | GenAI                | LLMs, embeddings, prompt engineering, RAG, vector databases. |
| Advanced     | Deployment           | Docker, Gunicorn, Uvicorn, Linux services, cloud deployment. |

**My recommendation:** Start with Python fundamentals, OOP, file handling, modules, virtual environments and exception handling. Then move to FastAPI, SQLAlchemy, database integration, asynchronous programming and REST APIs. After that, progress into NumPy, Pandas, Scikit-learn, NLP, LLMs and RAG.

Official documentation:

- [Python Official Documentation](https://docs.python.org/3/?utm_source=chatgpt.com)
- [Python Tutorial](https://docs.python.org/3/tutorial/?utm_source=chatgpt.com)
- [PIP Documentation](https://pip.pypa.io/en/stable/?utm_source=chatgpt.com)
- [Python Packaging Guide](https://packaging.python.org/en/latest/?utm_source=chatgpt.com)
- [FastAPI Documentation](https://fastapi.tiangolo.com/?utm_source=chatgpt.com)
- [Django Documentation](https://docs.djangoproject.com/en/stable/?utm_source=chatgpt.com)
- [Pandas Documentation](https://pandas.pydata.org/docs/?utm_source=chatgpt.com)
- [PyTorch Documentation](https://pytorch.org/docs/stable/index.html?utm_source=chatgpt.com)








----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------





# **Java Commands – Complete Reference (Core Java, Advanced Java, Spring Boot, Microservices, Kafka and More)**

This reference is designed for **Ubuntu 24.04**, covering Java development from installation to enterprise application development.

As requested, every table uses these four columns:

1. **Command** – General command syntax.
2. **Full Description** – What the command does and when to use it.
3. **Example** – A complete, executable example command (not just a placeholder).
4. **Expected Output** – Typical terminal output. Exact versions, paths, IDs and messages may vary.

The guide covers Core Java, Advanced Java, JDBC, Servlets, JSP, Maven, Gradle, Spring, Spring Boot, Spring Security, Hibernate, JPA, REST APIs, microservices, Kafka, RabbitMQ, Redis, testing, debugging, packaging and Docker.

## **1. Java installation and version commands**

Java development commonly uses a JDK (Java Development Kit). The JDK includes the Java compiler, runtime and development tools.

### **1.1 Install Java on Ubuntu 24.04**

| Command                              | Full Description                             | Example                              | Expected Output                                           |
| ------------------------------------ | -------------------------------------------- | ------------------------------------ | --------------------------------------------------------- |
| `sudo apt update`                    | Updates Ubuntu package indexes.              | `sudo apt update`                    | `Reading package lists... Done`                           |
| `apt search openjdk`                 | Lists available OpenJDK packages.            | `apt search openjdk`                 | Lists packages such as `openjdk-21-jdk`.                  |
| `sudo apt install -y openjdk-21-jdk` | Installs Java 21 JDK.                        | `sudo apt install -y openjdk-21-jdk` | `Setting up openjdk-21-jdk...`                            |
| `sudo apt install -y openjdk-11-jdk` | Installs Java 11 alongside other versions.   | `sudo apt install -y openjdk-11-jdk` | `Setting up openjdk-11-jdk...`                            |
| `java -version`                      | Displays the installed Java runtime version. | `java -version`                      | `openjdk version "21.0.x"`                                |
| `javac -version`                     | Displays the Java compiler version.          | `javac -version`                     | `javac 21.0.x`                                            |
| `which java`                         | Shows the Java executable path.              | `which java`                         | `/usr/bin/java`                                           |
| `which javac`                        | Shows the Java compiler path.                | `which javac`                        | `/usr/bin/javac`                                          |
| `readlink -f $(which java)`          | Resolves the actual Java executable path.    | `readlink -f $(which java)`          | `/usr/lib/jvm/java-21-openjdk-amd64/bin/java`             |
| `echo $JAVA_HOME`                    | Displays the configured Java home directory. | `echo $JAVA_HOME`                    | `/usr/lib/jvm/java-21-openjdk-amd64`                      |
| `ls /usr/lib/jvm`                    | Lists installed JDK directories.             | `ls /usr/lib/jvm`                    | `java-1.21.0-openjdk-amd64` and other installed versions. |

### **1.2 Manage multiple Java versions**

You can install Java 11, 17 and 21 on the same machine and switch between them.

| Command                                   | Full Description                             | Example                                   | Expected Output                                              |
| ----------------------------------------- | -------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------ |
| `sudo update-alternatives --config java`  | Selects the default Java runtime.            | `sudo update-alternatives --config java`  | Displays installed Java alternatives and asks you to choose. |
| `sudo update-alternatives --config javac` | Selects the default Java compiler.           | `sudo update-alternatives --config javac` | Displays available compiler versions.                        |
| `sudo update-alternatives --list java`    | Lists registered Java runtime alternatives.  | `sudo update-alternatives --list java`    | Lists paths to installed Java executables.                   |
| `sudo update-alternatives --list javac`   | Lists registered Java compiler alternatives. | `sudo update-alternatives --list javac`   | Lists compiler executable paths.                             |

Example Java environment configuration:

```
export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64
export PATH=$JAVA_HOME/bin:$PATH
```

To make it persistent, add the lines to `~/.bashrc`, then run:

```
source ~/.bashrc
```

## **2. Core Java – Compiler and execution commands**

Core Java includes variables, data types, operators, control statements, arrays, strings, classes, objects, inheritance, polymorphism, abstraction, interfaces, exceptions, collections, generics, streams and more.

### **2.1 Compile and run Java programs**

| Command                             | Full Description                                                            | Example                                                | Expected Output                                      |
| ----------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------- |
| `javac FileName.java`               | Compiles a Java source file into bytecode (`.class`).                       | `javac HelloWorld.java`                                | Creates `HelloWorld.class`.                          |
| `java ClassName`                    | Runs a compiled Java class containing `main()`.                             | `java HelloWorld`                                      | `Hello World`                                        |
| `java FileName.java`                | Runs a single-file Java source program without manually compiling it first. | `java HelloWorld.java`                                 | `Hello World`                                        |
| `javac -d Directory FileName.java`  | Places compiled class files in a specified output directory.                | `javac -d out HelloWorld.java`                         | Creates `out/HelloWorld.class`.                      |
| `javac -cp ClassPath FileName.java` | Compiles a program using additional classpath entries.                      | `javac -cp lib/mysql-connector-j.jar DatabaseApp.java` | Creates `DatabaseApp.class` if compilation succeeds. |
| `java -cp ClassPath ClassName`      | Runs a class using the specified classpath.                                 | `java -cp ".:lib/mysql-connector-j.jar" DatabaseApp`   | Runs the application.                                |
| `java -cp Directory ClassName`      | Runs a compiled class from a directory.                                     | `java -cp out HelloWorld`                              | `Hello World`                                        |
| `java -jar File.jar`                | Executes an executable JAR file.                                            | `java -jar target/app.jar`                             | Starts the packaged application.                     |
| `javac -parameters FileName.java`   | Preserves method parameter names in compiled bytecode.                      | `javac -parameters UserService.java`                   | Creates class files with parameter-name metadata.    |
| `javap ClassName`                   | Displays class declarations and method signatures.                          | `javap HelloWorld`                                     | Displays compiled class information.                 |
| `javap -c ClassName`                | Displays JVM bytecode instructions.                                         | `javap -c HelloWorld`                                  | Displays bytecode instructions.                      |
| `java -ea ClassName`                | Enables Java assertions while running a class.                              | `java -ea AssertionDemo`                               | Runs with assertions enabled.                        |

**Complete example – Create, compile and run a Java program**

Create a file:

```
nano HelloWorld.java
```

Add:

```
public class HelloWorld {
    public static void main(String[] args) {
        System.out.println("Hello Java 21!");
    }
}
```

Compile:

```
javac HelloWorld.java
```

Run:

```
java HelloWorld
```

Expected output:

```
Hello Java 21!
```

### **2.2 Core Java language features**

These are Java language features rather than standalone terminal commands. The table shows the Java syntax and a complete command to execute a corresponding example.

| Command                                | Full Description                                                                           | Example                                                                                                                    | Expected Output                      |
| -------------------------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `class ClassName { }`                  | Defines a class, which acts as a blueprint for objects.                                    | `jshell` then enter `class Employee { int id = 101; }`                                                                     | Class declaration accepted.          |
| `new ClassName()`                      | Creates an object of a class.                                                              | `jshell` then enter `new Employee()`                                                                                       | An `Employee` object representation. |
| `extends ParentClass`                  | Implements inheritance by deriving one class from another.                                 | `jshell` then enter `class Manager extends Employee { }`                                                                   | Class declaration accepted.          |
| `implements InterfaceName`             | Implements an interface in a class.                                                        | `jshell` then enter `class MyService implements Runnable { public void run() {} }`                                         | Class declaration accepted.          |
| `try { } catch (...) { }`              | Handles exceptions and prevents unhandled errors from terminating normal application flow. | `jshell` then enter `try { int x = 10 / 0; } catch (ArithmeticException e) { System.out.println("Handled"); }`             | `Handled`                            |
| `throw new Exception()`                | Explicitly throws an exception.                                                            | `jshell` then enter `throw new IllegalArgumentException("Invalid input");`                                                 | Exception is displayed.              |
| `throws Exception`                     | Declares exceptions a method may propagate to its caller.                                  | `jshell` then enter `void load() throws Exception { throw new Exception("Failed"); }`                                      | Method declaration accepted.         |
| `List<Type> list = new ArrayList<>();` | Creates a dynamically resizable list using Java Collections.                               | `jshell` then enter `var names = new java.util.ArrayList<String>(); names.add("Java"); System.out.println(names);`         | `[Java]`                             |
| `Map<K,V> map = new HashMap<>();`      | Stores key-value pairs.                                                                    | `jshell` then enter `var users = new java.util.HashMap<Integer,String>(); users.put(1,"Alex"); System.out.println(users);` | `{1=Alex}`                           |
| `stream().filter().map().toList()`     | Processes collection data using the Stream API.                                            | `jshell` then enter `java.util.List.of(1,2,3,4).stream().filter(n -> n % 2 == 0).toList()`                                 | `[2, 4]`                             |
| `Optional.ofNullable(value)`           | Represents an optional value and helps avoid some null-handling problems.                  | `jshell` then enter `java.util.Optional.ofNullable("Java").orElse("Default")`                                              | `"Java"`                             |
| `record Name(Type field)`              | Defines a compact data carrier class.                                                      | `jshell` then enter `record Employee(int id, String name) {} new Employee(101,"Alex")`                                     | `Employee[id=101, name=Alex]`        |
| `enum Name { ... }`                    | Defines a fixed set of named constants.                                                    | `jshell` then enter `enum Status { ACTIVE, INACTIVE }; Status.ACTIVE`                                                      | `ACTIVE`                             |

### **2.3 JShell – Interactive Java**

JShell allows you to execute Java expressions without creating a `.java` file.

| Command    | Full Description                                    | Example                                                                       | Expected Output                 |
| ---------- | --------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------- |
| `jshell`   | Opens the Java interactive shell.                   | `jshell`                                                                      | `jshell>`                       |
| `/help`    | Displays JShell help.                               | `jshell` then `/help`                                                         | Displays available commands.    |
| `/vars`    | Lists declared variables.                           | `jshell` then `int age = 35;` then `/vars`                                    | Lists `age`.                    |
| `/methods` | Lists declared methods.                             | `jshell` then `void greet() { System.out.println("Hello"); }` then `/methods` | Lists `greet()`.                |
| `/types`   | Lists declared classes, interfaces and other types. | `jshell` then `class User {}` then `/types`                                   | Lists `User`.                   |
| `/list`    | Lists entered snippets.                             | `jshell` then `int x = 10;` then `/list`                                      | Displays the entered statement. |
| `/reset`   | Resets the JShell session.                          | `jshell` then `/reset`                                                        | Session reset.                  |
| `/exit`    | Exits JShell.                                       | `jshell` then `/exit`                                                         | Returns to terminal.            |

## **3. Advanced Java – JVM and runtime commands**

Advanced Java includes JVM internals, memory management, garbage collection, multithreading, concurrency, reflection, annotations, networking, serialization and Java I/O.

### **3.1 JVM and runtime information**

| Command                                        | Full Description                                                               | Example                                          | Expected Output                                        |
| ---------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------ | ------------------------------------------------------ |
| `java -version`                                | Displays the Java runtime version.                                             | `java -version`                                  | `openjdk version "21.0.x"`                             |
| `java -XshowSettings:all -version`             | Displays JVM settings, system properties and runtime configuration.            | `java -XshowSettings:all -version`               | Displays Java runtime settings.                        |
| `java -XshowSettings:vm -version`              | Displays JVM-specific settings.                                                | `java -XshowSettings:vm -version`                | Displays heap and VM settings.                         |
| `java -XshowSettings:properties -version`      | Displays Java system properties.                                               | `java -XshowSettings:properties -version`        | Displays properties such as `java.home` and `os.name`. |
| `java -Xms256m -Xmx1g -jar app.jar`            | Starts an application with an initial heap of 256 MB and maximum heap of 1 GB. | `java -Xms256m -Xmx1g -jar target/app.jar`       | Application starts with the configured heap limits.    |
| `java -XX:+UseG1GC -jar app.jar`               | Starts an application using the G1 garbage collector.                          | `java -XX:+UseG1GC -jar target/app.jar`          | Application starts using G1 GC.                        |
| `java -XX:+PrintCommandLineFlags -version`     | Prints JVM flags selected by the runtime.                                      | `java -XX:+PrintCommandLineFlags -version`       | Displays JVM flags and Java version.                   |
| `jcmd`                                         | Lists Java processes that can be inspected.                                    | `jcmd`                                           | Displays process IDs and main class names.             |
| `jcmd PID VM.version`                          | Displays JVM version information for a running process.                        | `jcmd 12345 VM.version`                          | Displays JVM version for process `12345`.              |
| `jcmd PID VM.flags`                            | Displays JVM flags for a running process.                                      | `jcmd 12345 VM.flags`                            | Displays configured JVM flags.                         |
| `jcmd PID GC.heap_info`                        | Displays heap information for a running JVM.                                   | `jcmd 12345 GC.heap_info`                        | Displays heap capacity and usage.                      |
| `jcmd PID Thread.print`                        | Prints thread information and stack traces.                                    | `jcmd 12345 Thread.print`                        | Displays JVM thread details.                           |
| `jcmd PID GC.class_histogram`                  | Displays a histogram of classes and their object counts.                       | `jcmd 12345 GC.class_histogram`                  | Lists classes, instances and memory usage.             |
| `jstack PID`                                   | Prints thread stack traces for a Java process.                                 | `jstack 12345`                                   | Displays thread names, states and stack traces.        |
| `jmap -heap PID`                               | Displays heap configuration and usage information.                             | `jmap -heap 12345`                               | Displays heap details.                                 |
| `jmap -histo:live PID`                         | Displays a histogram of live Java objects.                                     | `jmap -histo:live 12345`                         | Lists live object counts and sizes.                    |
| `jmap -dump:live,format=b,file=heap.hprof PID` | Creates a heap dump for memory analysis.                                       | `jmap -dump:live,format=b,file=heap.hprof 12345` | Creates `heap.hprof`.                                  |
| `jstat -gc PID INTERVAL COUNT`                 | Monitors garbage collection and heap statistics.                               | `jstat -gc 12345 1000 5`                         | Displays GC statistics every second, five times.       |

**Note:** Replace `12345` with the actual Java process ID. Some diagnostic commands require the same operating-system user as the Java process or elevated permissions.

### **3.2 Garbage collection and memory troubleshooting**

| Command                                             | Full Description                                                            | Example                                                    | Expected Output                                                    |
| --------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------ |
| `java -Xlog:gc -jar app.jar`                        | Enables garbage collection logging.                                         | `java -Xlog:gc -jar target/app.jar`                        | Displays GC events in the terminal.                                |
| `java -Xlog:gc*:file=gc.log -jar app.jar`           | Writes detailed GC logs to a file.                                          | `java -Xlog:gc*:file=gc.log -jar target/app.jar`           | Creates `gc.log`.                                                  |
| `java -XX:+HeapDumpOnOutOfMemoryError -jar app.jar` | Automatically creates a heap dump when an out-of-memory error occurs.       | `java -XX:+HeapDumpOnOutOfMemoryError -jar target/app.jar` | Application runs; a heap dump is generated if an OOM error occurs. |
| `java -XX:HeapDumpPath=/tmp -jar app.jar`           | Specifies the heap dump directory.                                          | `java -XX:HeapDumpPath=/tmp -jar target/app.jar`           | Heap dumps are written to `/tmp` when generated.                   |
| `jhsdb jmap --heap --pid PID`                       | Inspects the heap of a running Java process using the Serviceability Agent. | `jhsdb jmap --heap --pid 12345`                            | Displays heap information if process access is permitted.          |
| `jfr start --name recording`                        | Starts a Java Flight Recorder recording for a running JVM.                  | `jcmd 12345 JFR.start name=recording`                      | Returns recording details.                                         |
| `jcmd PID JFR.dump filename=recording.jfr`          | Dumps an active Flight Recorder recording to a file.                        | `jcmd 12345 JFR.dump filename=recording.jfr`               | Creates `recording.jfr`.                                           |

You can inspect Java Flight Recorder files using Java Mission Control (JMC), where available.

### **3.3 Multithreading and concurrency**

These are Java APIs and constructs, not shell commands.

| Command                               | Full Description                                                                         | Example                                                                                                                                             | Expected Output                             |
| ------------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `new Thread(() -> task()).start()`    | Creates and starts a new thread.                                                         | `jshell` then `new Thread(() -> System.out.println("Worker thread")).start()`                                                                       | `Worker thread`                             |
| `synchronized (lock) { }`             | Protects a critical section so only one thread at a time can hold the same monitor lock. | `jshell` then `Object lock = new Object(); synchronized(lock) { System.out.println("Locked"); }`                                                    | `Locked`                                    |
| `executor.submit(task)`               | Submits a task to an executor service.                                                   | `jshell` then `var e = java.util.concurrent.Executors.newSingleThreadExecutor(); e.submit(() -> System.out.println("Task executed")); e.shutdown()` | `Task executed`                             |
| `CompletableFuture.supplyAsync(task)` | Executes an asynchronous task and returns a future result.                               | `jshell` then `java.util.concurrent.CompletableFuture.supplyAsync(() -> "Completed").thenAccept(System.out::println).join()`                        | `Completed`                                 |
| `new CountDownLatch(count)`           | Coordinates threads by waiting until a countdown reaches zero.                           | `jshell` then `var latch = new java.util.concurrent.CountDownLatch(1); latch.countDown(); System.out.println(latch.getCount())`                     | `0`                                         |
| `new ReentrantLock()`                 | Creates an explicit reentrant mutual-exclusion lock.                                     | `jshell` then `var lock = new java.util.concurrent.locks.ReentrantLock(); lock.lock(); System.out.println(lock.isLocked()); lock.unlock()`          | `true`                                      |
| `new Semaphore(permits)`              | Controls concurrent access to a limited number of permits.                               | `jshell` then `var semaphore = new java.util.concurrent.Semaphore(2); System.out.println(semaphore.availablePermits())`                             | `2`                                         |
| `new BlockingQueue<>()`               | Creates a queue that supports blocking producer-consumer operations.                     | `jshell` then `var q = new java.util.concurrent.ArrayBlockingQueue<String>(2); q.put("Job"); System.out.println(q.take())`                          | `Job`                                       |
| `Thread.sleep(milliseconds)`          | Pauses the current thread for a specified duration.                                      | `jshell` then `Thread.sleep(1000); System.out.println("Resumed")`                                                                                   | `Resumed` after approximately one second.   |
| `Thread.currentThread()`              | Returns the currently executing thread.                                                  | `jshell` then `System.out.println(Thread.currentThread().getName())`                                                                                | `main` or the JShell execution thread name. |

### **3.4 Java I/O, networking and serialization**

| Command                                  | Full Description                                        | Example                                                                                                                                                                                                                                                                                    | Expected Output                                    |
| ---------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| `Files.readString(Path.of(file))`        | Reads an entire text file into a string.                | `jshell` then `java.nio.file.Files.writeString(java.nio.file.Path.of("/tmp/demo.txt"), "Java"); System.out.println(java.nio.file.Files.readString(java.nio.file.Path.of("/tmp/demo.txt")))`                                                                                                | `Java`                                             |
| `Files.writeString(Path.of(file), text)` | Writes text to a file.                                  | `jshell` then `java.nio.file.Files.writeString(java.nio.file.Path.of("/tmp/output.txt"), "Hello Java")`                                                                                                                                                                                    | Creates `/tmp/output.txt`.                         |
| `Files.copy(source, target)`             | Copies a file.                                          | `jshell` then `java.nio.file.Files.copy(java.nio.file.Path.of("/tmp/output.txt"), java.nio.file.Path.of("/tmp/output-copy.txt"), java.nio.file.StandardCopyOption.REPLACE_EXISTING)`                                                                                                       | Creates the copied file.                           |
| `Files.deleteIfExists(path)`             | Deletes a file if it exists.                            | `jshell` then `java.nio.file.Files.deleteIfExists(java.nio.file.Path.of("/tmp/output-copy.txt"))`                                                                                                                                                                                          | `true` if the file was deleted.                    |
| `new URL(url).openConnection()`          | Opens a connection to a URL using Java networking APIs. | `jshell` then `new java.net.URL("https://example.com").openConnection().getContentType()`                                                                                                                                                                                                  | Returns the content type, depending on the server. |
| `HttpClient.newHttpClient()`             | Creates a Java HTTP client.                             | `jshell` then `java.net.http.HttpClient.newHttpClient()`                                                                                                                                                                                                                                   | Returns an HTTP client object.                     |
| `ObjectOutputStream.writeObject(object)` | Serializes an object to an output stream.               | `jshell` then `var bytes = new java.io.ByteArrayOutputStream(); var out = new java.io.ObjectOutputStream(bytes); out.writeObject("Java"); out.close(); System.out.println(bytes.size() > 0)`                                                                                               | `true`                                             |
| `ObjectInputStream.readObject()`         | Deserializes an object from an input stream.            | `jshell` then `var bytes = new java.io.ByteArrayOutputStream(); var out = new java.io.ObjectOutputStream(bytes); out.writeObject("Java"); out.close(); var in = new java.io.ObjectInputStream(new java.io.ByteArrayInputStream(bytes.toByteArray())); System.out.println(in.readObject())` | `Java`                                             |

Only deserialize trusted data. Java native serialization can create security risks when used with untrusted input.

## **4. Advanced Java – JDBC commands and database connectivity**

JDBC (Java Database Connectivity) allows Java applications to connect to relational databases such as MySQL, PostgreSQL and SQL Server.

### **4.1 JDBC driver dependencies**

For Maven projects, add the relevant dependency to `pom.xml`.

| Command                                                    | Full Description                                        | Example                                                           | Expected Output                           |
| ---------------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------- |
| `mvn dependency:get -Dartifact=groupId:artifactId:version` | Downloads a dependency into the local Maven repository. | `mvn dependency:get -Dartifact=com.mysql:mysql-connector-j:9.2.0` | `BUILD SUCCESS`                           |
| `mvn dependency:tree`                                      | Displays the project's dependency hierarchy.            | `mvn dependency:tree`                                             | Lists JDBC driver and other dependencies. |
| `mvn dependency:resolve`                                   | Resolves project dependencies.                          | `mvn dependency:resolve`                                          | `BUILD SUCCESS`                           |
| `gradle dependencies`                                      | Displays Gradle project dependencies.                   | `./gradlew dependencies`                                          | Lists dependencies and configurations.    |

Example Maven dependencies:

```
<dependencies>
    <dependency>
        <groupId>com.mysql</groupId>
        <artifactId>mysql-connector-j</artifactId>
        <version>9.2.0</version>
    </dependency>

    <dependency>
        <groupId>org.postgresql</groupId>
        <artifactId>postgresql</artifactId>
        <version>42.7.5</version>
    </dependency>
</dependencies>
```

Use a version compatible with your Java version and project requirements.

### **4.2 JDBC API examples**

| Command                                            | Full Description                                | Example                                                                                                                                                              | Expected Output                                                      |
| -------------------------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `DriverManager.getConnection(url, user, password)` | Establishes a database connection.              | `jshell --class-path /path/to/mysql-connector-j.jar` then enter `java.sql.DriverManager.getConnection("jdbc:mysql://localhost:3306/companydb","appuser","password")` | Returns a JDBC connection if the database and credentials are valid. |
| `connection.createStatement()`                     | Creates a SQL statement object.                 | `jshell` then enter `connection.createStatement()`                                                                                                                   | Returns a `Statement` object.                                        |
| `connection.prepareStatement(sql)`                 | Creates a parameterized SQL statement.          | `jshell` then enter `connection.prepareStatement("SELECT * FROM employees WHERE id = ?")`                                                                            | Returns a `PreparedStatement`.                                       |
| `preparedStatement.executeQuery()`                 | Executes a query and returns a `ResultSet`.     | `jshell` then enter `preparedStatement.executeQuery()`                                                                                                               | Returns query results.                                               |
| `preparedStatement.executeUpdate()`                | Executes an INSERT, UPDATE or DELETE statement. | `jshell` then enter `preparedStatement.executeUpdate()`                                                                                                              | Returns affected row count.                                          |
| `connection.commit()`                              | Commits a transaction.                          | `jshell` then enter `connection.commit()`                                                                                                                            | Transaction committed.                                               |
| `connection.rollback()`                            | Rolls back a transaction.                       | `jshell` then enter `connection.rollback()`                                                                                                                          | Transaction rolled back.                                             |
| `connection.close()`                               | Closes the database connection.                 | `jshell` then enter `connection.close()`                                                                                                                             | Connection closed.                                                   |

**Complete JDBC example**

```

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

public class JdbcExample {
    public static void main(String[] args) throws Exception {
        String url = "jdbc:mysql://localhost:3306/companydb";
        String username = "appuser";
        String password = "your_password";

        try (Connection connection =
                 DriverManager.getConnection(url, username, password)) {

            String sql = "SELECT id, name FROM employees WHERE id = ?";

            try (PreparedStatement statement =
                     connection.prepareStatement(sql)) {

                statement.setInt(1, 101);

                try (ResultSet result = statement.executeQuery()) {
                    while (result.next()) {
                        System.out.println(
                            result.getInt("id") + " " +
                            result.getString("name")
                        );
                    }
                }
            }
        }
    }
}

```

Compile and run:

```
javac -cp ".:lib/mysql-connector-j.jar" JdbcExample.java
java -cp ".:lib/mysql-connector-j.jar" JdbcExample
```

Expected output, assuming the row exists:

```
101 Alex
```

## **5. Advanced Java – Servlets, JSP and Tomcat**

Servlets handle HTTP requests and responses in Java web applications. JSP is a server-side view technology. Tomcat is a servlet container that runs servlet-based applications.

### **5.1 Tomcat installation and commands**

| Command                           | Full Description                                  | Example                           | Expected Output                                                                    |
| --------------------------------- | ------------------------------------------------- | --------------------------------- | ---------------------------------------------------------------------------------- |
| `sudo apt install tomcat10`       | Installs Tomcat 10 from Ubuntu repositories.      | `sudo apt install tomcat10`       | Installs Tomcat and related packages, if available in the configured repositories. |
| `sudo systemctl start tomcat10`   | Starts the Tomcat service.                        | `sudo systemctl start tomcat10`   | No error if started successfully.                                                  |
| `sudo systemctl stop tomcat10`    | Stops the Tomcat service.                         | `sudo systemctl stop tomcat10`    | No error if stopped successfully.                                                  |
| `sudo systemctl restart tomcat10` | Restarts Tomcat.                                  | `sudo systemctl restart tomcat10` | No error if restarted successfully.                                                |
| `sudo systemctl status tomcat10`  | Displays Tomcat service status.                   | `sudo systemctl status tomcat10`  | Shows `active (running)` when running.                                             |
| `sudo journalctl -u tomcat10 -f`  | Streams Tomcat system service logs.               | `sudo journalctl -u tomcat10 -f`  | Displays new log entries.                                                          |
| `curl http://localhost:8080`      | Sends an HTTP request to the local Tomcat server. | `curl http://localhost:8080`      | Returns the Tomcat page or configured application response.                        |

Tomcat versions and package names vary by Ubuntu repository. For a specific application, check the required Jakarta Servlet API and Tomcat compatibility before choosing a version.

### **5.2 Servlet and JSP concepts**

| Command                                               | Full Description                                    | Example                                                                                                                           | Expected Output                                  |
| ----------------------------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `@WebServlet("/path")`                                | Maps a servlet to a URL pattern.                    | `@WebServlet("/hello")`                                                                                                           | Servlet handles requests to `/hello`.            |
| `doGet(request, response)`                            | Handles HTTP GET requests.                          | `protected void doGet(HttpServletRequest req, HttpServletResponse res) throws IOException { res.getWriter().println("Hello"); }`  | HTTP response contains `Hello`.                  |
| `doPost(request, response)`                           | Handles HTTP POST requests.                         | `protected void doPost(HttpServletRequest req, HttpServletResponse res) throws IOException { res.getWriter().println("Saved"); }` | HTTP response contains `Saved`.                  |
| `request.getParameter("name")`                        | Reads a request parameter.                          | `request.getParameter("name")`                                                                                                    | Returns the submitted parameter value.           |
| `request.setAttribute("key", value)`                  | Stores request-scoped data for forwarding to a JSP. | `request.setAttribute("username", "Alex")`                                                                                        | Makes `username` available to the forwarded JSP. |
| `request.getRequestDispatcher(path).forward(req,res)` | Forwards a request to another server-side resource. | `request.getRequestDispatcher("/home.jsp").forward(request,response)`                                                             | JSP processes the forwarded request.             |
| `session.setAttribute("key", value)`                  | Stores data in an HTTP session.                     | `session.setAttribute("userId", 101)`                                                                                             | Session stores `userId`.                         |
| `response.sendRedirect(url)`                          | Sends a redirect response to the browser.           | `response.sendRedirect("/login.jsp")`                                                                                             | Browser navigates to the login page.             |

### **5.3 Build and deploy a WAR file**

| Command                      | Full Description                                      | Example                                                  | Expected Output                                        |
| ---------------------------- | ----------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------ |
| `mvn clean package`          | Compiles and packages a Maven web application.        | `mvn clean package`                                      | Creates a `.war` file under `target/`.                 |
| `cp app.war TOMCAT_WEBAPPS/` | Copies a WAR file into Tomcat's deployment directory. | `sudo cp target/employee.war /var/lib/tomcat10/webapps/` | WAR file is copied.                                    |
| `jar tf app.war`             | Lists the contents of a WAR archive.                  | `jar tf target/employee.war`                             | Lists `WEB-INF`, classes, libraries and web resources. |

## **6. Maven – Build automation and dependency management**

Maven manages Java project dependencies, compilation, testing, packaging and deployment.

### **6.1 Install Maven**

| Command                     | Full Description                                                   | Example                     | Expected Output                                     |
| --------------------------- | ------------------------------------------------------------------ | --------------------------- | --------------------------------------------------- |
| `sudo apt install -y maven` | Installs Maven on Ubuntu.                                          | `sudo apt install -y maven` | Installs Maven.                                     |
| `mvn -version`              | Displays Maven and Java versions.                                  | `mvn -version`              | Displays Maven version, Java version and Java home. |
| `mvn --help`                | Displays Maven command help.                                       | `mvn --help`                | Lists Maven options.                                |
| `mvn help:effective-pom`    | Displays the effective POM after parent and profile configuration. | `mvn help:effective-pom`    | Prints the effective `pom.xml`.                     |
| `mvn help:active-profiles`  | Lists active Maven profiles.                                       | `mvn help:active-profiles`  | Displays active profiles.                           |

### **6.2 Create and build Maven projects**

| Command                                                    | Full Description                                                                            | Example                                                                                                                                           | Expected Output                                                   |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `mvn archetype:generate`                                   | Generates a Maven project from an archetype.                                                | `mvn archetype:generate -DgroupId=com.example -DartifactId=employee-app -DarchetypeArtifactId=maven-archetype-quickstart -DinteractiveMode=false` | Creates an `employee-app` directory with Maven project structure. |
| `mvn validate`                                             | Validates project structure and POM configuration.                                          | `mvn validate`                                                                                                                                    | `BUILD SUCCESS` if valid.                                         |
| `mvn compile`                                              | Compiles main source code.                                                                  | `mvn compile`                                                                                                                                     | `BUILD SUCCESS` if compilation succeeds.                          |
| `mvn test`                                                 | Runs unit tests.                                                                            | `mvn test`                                                                                                                                        | Test summary and `BUILD SUCCESS`.                                 |
| `mvn package`                                              | Packages compiled application into JAR or WAR.                                              | `mvn package`                                                                                                                                     | Creates an artifact under `target/`.                              |
| `mvn verify`                                               | Runs verification lifecycle phases, including integration checks configured by the project. | `mvn verify`                                                                                                                                      | `BUILD SUCCESS` if all configured checks pass.                    |
| `mvn install`                                              | Installs the packaged artifact into the local Maven repository.                             | `mvn install`                                                                                                                                     | Artifact stored under `~/.m2/repository`.                         |
| `mvn clean`                                                | Removes generated build output.                                                             | `mvn clean`                                                                                                                                       | Deletes `target/`.                                                |
| `mvn clean install`                                        | Cleans, builds, tests, packages and installs the artifact locally.                          | `mvn clean install`                                                                                                                               | `BUILD SUCCESS`.                                                  |
| `mvn clean package -DskipTests`                            | Packages the application without executing tests.                                           | `mvn clean package -DskipTests`                                                                                                                   | Creates the artifact without running tests.                       |
| `mvn test -Dtest=EmployeeServiceTest`                      | Runs one specified test class.                                                              | `mvn test -Dtest=EmployeeServiceTest`                                                                                                             | Runs only `EmployeeServiceTest`.                                  |
| `mvn test -Dtest=EmployeeServiceTest#shouldCreateEmployee` | Runs one test method.                                                                       | `mvn test -Dtest=EmployeeServiceTest#shouldCreateEmployee`                                                                                        | Runs only the named test method.                                  |
| `mvn dependency:tree`                                      | Displays dependency hierarchy.                                                              | `mvn dependency:tree`                                                                                                                             | Lists direct and transitive dependencies.                         |
| `mvn dependency:analyze`                                   | Analyzes declared and used dependencies.                                                    | `mvn dependency:analyze`                                                                                                                          | Reports used and unused dependencies.                             |
| `mvn versions:display-dependency-updates`                  | Displays newer versions of dependencies.                                                    | `mvn versions:display-dependency-updates`                                                                                                         | Lists available dependency updates.                               |
| `mvn spring-boot:run`                                      | Runs a Spring Boot application through Maven.                                               | `mvn spring-boot:run`                                                                                                                             | Starts the Spring Boot application.                               |

**Important Maven lifecycle order:**

`validate → compile → test → package → verify → install → deploy`

Each lifecycle phase executes the preceding phases as needed.

### **6.3 Maven project structure**

```
employee-app/
├── pom.xml
└── src/
    ├── main/
    │   ├── java/
    │   │   └── com/example/
    │   └── resources/
    └── test/
        ├── java/
        └── resources/
```

## **7. Gradle – Build automation**

Gradle is another Java build tool. It supports Groovy DSL (`build.gradle`) and Kotlin DSL (`build.gradle.kts`).

### **7.1 Gradle commands**

| Command                                                     | Full Description                                                          | Example                                                     | Expected Output                          |
| ----------------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------- | ---------------------------------------- |
| `sudo apt install gradle`                                   | Installs the Gradle package available in Ubuntu repositories.             | `sudo apt install -y gradle`                                | Installs Gradle.                         |
| `gradle -version`                                           | Displays Gradle and JVM versions.                                         | `gradle -version`                                           | Displays Gradle version and JVM details. |
| `gradle init`                                               | Initializes a Gradle project.                                             | `gradle init --type java-application`                       | Creates a Java application project.      |
| `./gradlew tasks`                                           | Lists tasks available in a Gradle project.                                | `./gradlew tasks`                                           | Displays available tasks.                |
| `./gradlew clean`                                           | Deletes generated build output.                                           | `./gradlew clean`                                           | Deletes the `build/` directory.          |
| `./gradlew compileJava`                                     | Compiles main Java source code.                                           | `./gradlew compileJava`                                     | `BUILD SUCCESSFUL`.                      |
| `./gradlew test`                                            | Runs tests.                                                               | `./gradlew test`                                            | `BUILD SUCCESSFUL` if tests pass.        |
| `./gradlew build`                                           | Builds and tests the project.                                             | `./gradlew build`                                           | Creates artifacts under `build/`.        |
| `./gradlew jar`                                             | Creates a JAR artifact.                                                   | `./gradlew jar`                                             | Creates a JAR under `build/libs/`.       |
| `./gradlew bootRun`                                         | Runs a Spring Boot application when the Spring Boot plugin is configured. | `./gradlew bootRun`                                         | Starts the application.                  |
| `./gradlew dependencies`                                    | Displays project dependencies.                                            | `./gradlew dependencies`                                    | Lists dependencies by configuration.     |
| `./gradlew dependencyInsight --dependency jackson-databind` | Explains why a dependency is included and which version is selected.      | `./gradlew dependencyInsight --dependency jackson-databind` | Displays dependency resolution details.  |

Prefer a project's Gradle Wrapper (`./gradlew`) over a globally installed Gradle version. It ensures the project uses its configured Gradle version.

## **8. Spring Framework – Core Spring commands and concepts**

Spring Framework provides dependency injection, inversion of control, AOP, transaction management, validation, data access and web application support.

### **8.1 Core Spring annotations and APIs**

| Command                 | Full Description                                                                   | Example                                                           | Expected Output                                                                     |
| ----------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `@Component`            | Registers a class as a Spring-managed component.                                   | `@Component public class EmailService {}`                         | Spring can discover and manage the component through component scanning.            |
| `@Service`              | Marks a class as a service-layer component.                                        | `@Service public class EmployeeService {}`                        | Spring registers the service bean.                                                  |
| `@Repository`           | Marks a persistence-layer component and enables persistence exception translation. | `@Repository public class EmployeeRepository {}`                  | Spring registers the repository bean.                                               |
| `@Controller`           | Marks a class as a Spring MVC controller.                                          | `@Controller public class HomeController {}`                      | Spring registers the controller.                                                    |
| `@Autowired`            | Requests dependency injection by Spring.                                           | `@Autowired private EmployeeService employeeService;`             | Spring injects the matching bean if available.                                      |
| `@Bean`                 | Declares an object managed by the Spring container.                                | `@Bean public Clock clock() { return Clock.systemUTC(); }`        | Spring registers a `Clock` bean.                                                    |
| `@Configuration`        | Marks a class as a source of bean definitions.                                     | `@Configuration public class AppConfig {}`                        | Spring processes its bean configuration.                                            |
| `@Value("${app.name}")` | Injects a configured property value.                                               | `@Value("${app.name}") private String appName;`                   | Injects the configured application name.                                            |
| `@Transactional`        | Executes a method within a transaction managed by Spring.                          | `@Transactional public void transferMoney() {}`                   | Transaction is committed or rolled back according to the outcome and configuration. |
| `@Profile("dev")`       | Activates a bean or configuration for a particular Spring profile.                 | `@Profile("dev") @Bean public DataSource devDataSource() { ... }` | Bean is created when the `dev` profile is active.                                   |
| `ApplicationContext`    | Provides access to the Spring IoC container.                                       | `context.getBean(EmployeeService.class)`                          | Returns the managed `EmployeeService` bean.                                         |

**Recommended dependency injection style:** constructor injection.

```
@Service
public class EmployeeService {

    private final EmployeeRepository repository;

    public EmployeeService(EmployeeRepository repository) {
        this.repository = repository;
    }
}
```

## **9. Spring Boot – Application development commands**

Spring Boot simplifies Spring application configuration, dependency management, embedded servers and production-ready application features.

### **9.1 Create a Spring Boot application**

Use [Spring Initializr](https://start.spring.io/?utm_source=chatgpt.com) to generate a project.

Typical selections:

- Project: Maven
- Language: Java
- Spring Boot: compatible stable release
- Java: 21
- Dependencies: Spring Web, Spring Data JPA, Validation, Spring Security, MySQL Driver

### **9.2 Spring Boot Maven commands**

| Command                                              | Full Description                                                                    | Example                                                               | Expected Output                                                 |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------- |
| `mvn spring-boot:run`                                | Runs a Spring Boot application.                                                     | `mvn spring-boot:run`                                                 | Embedded server starts, usually on port 8080.                   |
| `mvn clean package`                                  | Builds an executable Spring Boot JAR when the Boot Maven plugin is configured.      | `mvn clean package`                                                   | Creates `target/employee-service-0.0.1-SNAPSHOT.jar`.           |
| `java -jar app.jar`                                  | Runs the packaged Spring Boot application.                                          | `java -jar target/employee-service-0.0.1-SNAPSHOT.jar`                | Starts the Spring Boot service.                                 |
| `java -jar app.jar --server.port=9090`               | Starts the application on a different port.                                         | `java -jar target/employee-service.jar --server.port=9090`            | Application starts on port 9090.                                |
| `mvn spring-boot:run -Dspring-boot.run.profiles=dev` | Runs the application with the `dev` profile.                                        | `mvn spring-boot:run -Dspring-boot.run.profiles=dev`                  | Activates the `dev` profile.                                    |
| `java -jar app.jar --spring.profiles.active=prod`    | Starts the packaged application using the `prod` profile.                           | `java -jar target/employee-service.jar --spring.profiles.active=prod` | Activates the `prod` profile.                                   |
| `mvn spring-boot:build-image`                        | Builds an OCI-compatible container image using the Spring Boot build-image goal.    | `mvn spring-boot:build-image`                                         | Creates a container image if the build environment supports it. |
| `mvn help:effective-pom`                             | Displays resolved Maven configuration, including Spring Boot dependency management. | `mvn help:effective-pom`                                              | Prints effective POM.                                           |

### **9.3 Spring Boot annotations**

| Command                   | Full Description                                                                          | Example                                                                                                             | Expected Output                                |
| ------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `@SpringBootApplication`  | Combines configuration, auto-configuration and component scanning.                        | `@SpringBootApplication public class EmployeeApplication {}`                                                        | Enables Spring Boot application configuration. |
| `@RestController`         | Defines a REST controller whose return values are written to the HTTP response body.      | `@RestController public class EmployeeController {}`                                                                | Registers a REST controller.                   |
| `@RequestMapping("/api")` | Maps a controller or method to a URL path.                                                | `@RequestMapping("/api/employees")`                                                                                 | Maps requests under `/api/employees`.          |
| `@GetMapping("/{id}")`    | Maps HTTP GET requests.                                                                   | `@GetMapping("/{id}") public Employee get(@PathVariable Long id) { ... }`                                           | Returns an employee for the requested ID.      |
| `@PostMapping`            | Maps HTTP POST requests.                                                                  | `@PostMapping public Employee create(@RequestBody Employee employee) { ... }`                                       | Creates an employee resource.                  |
| `@PutMapping("/{id}")`    | Maps HTTP PUT requests.                                                                   | `@PutMapping("/{id}") public Employee update(@PathVariable Long id, @RequestBody Employee employee) { ... }`        | Updates an employee resource.                  |
| `@PatchMapping("/{id}")`  | Maps HTTP PATCH requests.                                                                 | `@PatchMapping("/{id}") public Employee patch(@PathVariable Long id, @RequestBody Map<String,Object> data) { ... }` | Partially updates an employee resource.        |
| `@DeleteMapping("/{id}")` | Maps HTTP DELETE requests.                                                                | `@DeleteMapping("/{id}") public void delete(@PathVariable Long id) { ... }`                                         | Deletes the requested resource.                |
| `@RequestBody`            | Binds the HTTP request body to a Java object.                                             | `public Employee create(@RequestBody Employee employee)`                                                            | Converts JSON into an `Employee` object.       |
| `@PathVariable`           | Reads a value from the URL path.                                                          | `@GetMapping("/{id}") public Employee get(@PathVariable Long id)`                                                   | Reads the ID from the URL.                     |
| `@RequestParam`           | Reads query-string parameters.                                                            | `@GetMapping public List<Employee> search(@RequestParam String department)`                                         | Reads the `department` parameter.              |
| `@Valid`                  | Triggers Bean Validation on an input object.                                              | `public Employee create(@Valid @RequestBody Employee employee)`                                                     | Validates the request object.                  |
| `@ExceptionHandler`       | Handles specified exceptions in a controller.                                             | `@ExceptionHandler(RuntimeException.class)`                                                                         | Runs the matching exception handler.           |
| `@ControllerAdvice`       | Defines shared controller exception handling and other cross-cutting controller behavior. | `@RestControllerAdvice public class GlobalExceptionHandler {}`                                                      | Registers shared REST exception handling.      |

### **9.4 Test a Spring Boot REST API**

Assume the application exposes `/api/employees`.

| Command                              | Full Description                    | Example                                                                                                                                  | Expected Output                                                     |
| ------------------------------------ | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `curl URL`                           | Sends an HTTP GET request.          | `curl http://localhost:8080/api/employees`                                                                                               | Returns employee JSON if the endpoint exists.                       |
| `curl -i URL`                        | Displays response headers and body. | `curl -i http://localhost:8080/api/employees`                                                                                            | Displays HTTP status and response headers.                          |
| `curl -X POST URL -H HEADER -d BODY` | Sends a POST request with JSON.     | `curl -X POST http://localhost:8080/api/employees -H "Content-Type: application/json" -d '{"name":"Alex","department":"IT"}'`            | Returns created employee JSON if the endpoint accepts this payload. |
| `curl -X PUT URL -H HEADER -d BODY`  | Sends a PUT request.                | `curl -X PUT http://localhost:8080/api/employees/101 -H "Content-Type: application/json" -d '{"name":"Alex Updated","department":"IT"}'` | Returns updated employee JSON or configured response.               |
| `curl -X DELETE URL`                 | Sends a DELETE request.             | `curl -X DELETE http://localhost:8080/api/employees/101`                                                                                 | Returns configured deletion response, often HTTP 204.               |

## **10. Spring Data JPA and Hibernate**

JPA (Jakarta Persistence) is a specification for object-relational mapping. Hibernate is a widely used implementation of JPA.

Spring Data JPA provides repository abstractions to reduce database access boilerplate.

### **10.1 JPA and Hibernate annotations**

| Command                                             | Full Description                                       | Example                                                               | Expected Output                                |
| --------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------- | ---------------------------------------------- |
| `@Entity`                                           | Marks a Java class as a persistent database entity.    | `@Entity public class Employee {}`                                    | Hibernate maps the class to a database entity. |
| `@Table(name="employees")`                          | Specifies the database table name.                     | `@Table(name="employees")`                                            | Maps the entity to `employees`.                |
| `@Id`                                               | Marks the primary key field.                           | `@Id private Long id;`                                                | Identifies the entity primary key.             |
| `@GeneratedValue(strategy=GenerationType.IDENTITY)` | Configures database-generated primary keys.            | `@GeneratedValue(strategy=GenerationType.IDENTITY)`                   | Uses database identity generation.             |
| `@Column(name="employee_name")`                     | Maps a field to a database column.                     | `@Column(name="employee_name") private String name;`                  | Maps `name` to `employee_name`.                |
| `@OneToOne`                                         | Defines a one-to-one entity relationship.              | `@OneToOne private EmployeeProfile profile;`                          | Defines a one-to-one association.              |
| `@OneToMany`                                        | Defines a one-to-many relationship.                    | `@OneToMany(mappedBy="department") private List<Employee> employees;` | Defines a collection of related employees.     |
| `@ManyToOne`                                        | Defines a many-to-one relationship.                    | `@ManyToOne private Department department;`                           | Maps many employees to one department.         |
| `@ManyToMany`                                       | Defines a many-to-many relationship.                   | `@ManyToMany private Set<Role> roles;`                                | Maps a many-to-many association.               |
| `@JoinColumn(name="department_id")`                 | Specifies the foreign-key column for an association.   | `@JoinColumn(name="department_id")`                                   | Uses `department_id` as the join column.       |
| `@Enumerated(EnumType.STRING)`                      | Stores an enum using its name rather than its ordinal. | `@Enumerated(EnumType.STRING) private Status status;`                 | Stores values such as `ACTIVE`.                |
| `@Transient`                                        | Excludes a field from persistence mapping.             | `@Transient private String displayName;`                              | Field is not persisted as a database column.   |
| `@Version`                                          | Enables optimistic locking using a version field.      | `@Version private Long version;`                                      | Hibernate checks the version during updates.   |

### **10.2 Spring Data JPA repository methods**

| Command                                        | Full Description                                                            | Example                                                                          | Expected Output                                                      |
| ---------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `extends JpaRepository<Entity, ID>`            | Creates a repository with standard CRUD, pagination and sorting operations. | `public interface EmployeeRepository extends JpaRepository<Employee, Long> {}`   | Spring Data creates a repository implementation at runtime.          |
| `findById(id)`                                 | Finds an entity by primary key.                                             | `employeeRepository.findById(101L)`                                              | Returns `Optional<Employee>`.                                        |
| `findAll()`                                    | Retrieves all records.                                                      | `employeeRepository.findAll()`                                                   | Returns a list of employees.                                         |
| `save(entity)`                                 | Inserts or updates an entity.                                               | `employeeRepository.save(employee)`                                              | Returns the persisted entity.                                        |
| `deleteById(id)`                               | Deletes an entity by primary key.                                           | `employeeRepository.deleteById(101L)`                                            | Deletes the matching entity if present.                              |
| `existsById(id)`                               | Checks whether an entity exists.                                            | `employeeRepository.existsById(101L)`                                            | `true` or `false`.                                                   |
| `count()`                                      | Counts all entities.                                                        | `employeeRepository.count()`                                                     | Returns the record count.                                            |
| `findByName(name)`                             | Creates a query from a repository method name.                              | `employeeRepository.findByName("Alex")`                                          | Returns matching employee records.                                   |
| `findByDepartmentAndStatus(department,status)` | Creates a query with multiple conditions.                                   | `employeeRepository.findByDepartmentAndStatus("IT", Status.ACTIVE)`              | Returns matching employees.                                          |
| `@Query("SELECT e FROM Employee e")`           | Defines a custom JPQL query.                                                | `@Query("SELECT e FROM Employee e WHERE e.department = :department")`            | Executes the defined JPQL query.                                     |
| `@Modifying`                                   | Marks a repository query as an update or delete operation.                  | `@Modifying @Query("UPDATE Employee e SET e.status = :status WHERE e.id = :id")` | Executes an update query when invoked within a suitable transaction. |
| `Pageable`                                     | Requests paginated query results.                                           | `employeeRepository.findAll(PageRequest.of(0, 10))`                              | Returns the first page of up to 10 employees.                        |
| `Sort.by("name")`                              | Sorts results by a property.                                                | `employeeRepository.findAll(Sort.by("name"))`                                    | Returns employees sorted by name.                                    |

### **10.3 Hibernate configuration**

Example `application.properties`:

```
spring.datasource.url=jdbc:mysql://localhost:3306/companydb
spring.datasource.username=appuser
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

Common `ddl-auto` options:

| Value         | Description                                                      |
| ------------- | ---------------------------------------------------------------- |
| `none`        | Does not automatically change the schema.                        |
| `validate`    | Checks entity mappings against the database schema.              |
| `update`      | Attempts to update the schema to match entity mappings.          |
| `create`      | Creates the schema when the application starts.                  |
| `create-drop` | Creates the schema and drops it when the session factory closes. |

For production systems, use controlled database migration tools such as Flyway or Liquibase rather than relying on automatic schema updates.

## **11. Spring Security – Authentication and Authorization**

Spring Security provides authentication, authorization, password encoding, session security, OAuth2 and resource-server JWT support.

### **11.1 Security annotations and APIs**

| Command                                         | Full Description                                          | Example                                                                                     | Expected Output                                                               |
| ----------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `@EnableWebSecurity`                            | Enables Spring Security's web security configuration.     | `@EnableWebSecurity @Configuration public class SecurityConfig {}`                          | Activates the configured web security.                                        |
| `SecurityFilterChain`                           | Defines the HTTP security filter chain.                   | `@Bean SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception { ... }` | Registers the HTTP security configuration.                                    |
| `requestMatchers("/public/**").permitAll()`     | Allows unauthenticated access to matching paths.          | `.requestMatchers("/api/public/**").permitAll()`                                            | Public endpoints do not require authentication.                               |
| `requestMatchers("/admin/**").hasRole("ADMIN")` | Restricts matching paths to users with the ADMIN role.    | `.requestMatchers("/api/admin/**").hasRole("ADMIN")`                                        | Only authorized ADMIN users can access the path.                              |
| `anyRequest().authenticated()`                  | Requires authentication for all remaining requests.       | `.anyRequest().authenticated()`                                                             | Unauthenticated requests are denied or redirected according to configuration. |
| `@PreAuthorize("hasRole('ADMIN')")`             | Applies authorization checks before method execution.     | `@PreAuthorize("hasRole('ADMIN')") public void deleteUser(Long id) {}`                      | Method executes only when the authorization condition passes.                 |
| `PasswordEncoder.encode(password)`              | Encodes a password using the configured password encoder. | `passwordEncoder.encode("StrongPassword123!")`                                              | Returns an encoded password hash.                                             |
| `PasswordEncoder.matches(raw, encoded)`         | Checks a raw password against its stored encoded form.    | `passwordEncoder.matches("StrongPassword123!", storedHash)`                                 | Returns `true` if the password matches.                                       |
| `@EnableMethodSecurity`                         | Enables method-level authorization annotations.           | `@EnableMethodSecurity`                                                                     | Enables annotations such as `@PreAuthorize`.                                  |

### **11.2 JWT and OAuth2 configuration dependencies**

Example Maven dependencies:

```
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-oauth2-resource-server</artifactId>
</dependency>
```

Example resource-server configuration:

```
spring.security.oauth2.resourceserver.jwt.issuer-uri=https://identity.example.com
```

The identity provider must expose compatible issuer metadata and signing keys. A resource server validates incoming bearer tokens against its configured trust settings.

### **11.3 Test secured endpoints**

| Command                                     | Full Description                             | Example                                                                        | Expected Output                                                                               |
| ------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `curl -i URL`                               | Calls an endpoint without authentication.    | `curl -i http://localhost:8080/api/admin/users`                                | Typically returns `401 Unauthorized` if authentication is required.                           |
| `curl -H "Authorization: Bearer TOKEN" URL` | Calls an endpoint using a bearer token.      | `curl -H "Authorization: Bearer eyJ..." http://localhost:8080/api/admin/users` | Returns data if the token is valid and authorized.                                            |
| `curl -u USER:PASSWORD URL`                 | Sends HTTP Basic authentication credentials. | `curl -u admin:secret http://localhost:8080/api/users`                         | Returns the configured response if Basic authentication is enabled and credentials are valid. |

Never put real passwords or tokens directly into shell history or source control. Use environment variables or a secure secret manager.

## **12. Microservices – Spring Cloud and related components**

Microservices split a larger application into independently deployable services. Spring Cloud provides tools for service discovery, configuration, routing, resilience and distributed communication.

### **12.1 Common Spring Cloud components**

| Command                                   | Full Description                                                                                   | Example                                                                                       | Expected Output                                                        |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `@EnableEurekaServer`                     | Enables a Eureka service registry.                                                                 | `@EnableEurekaServer @SpringBootApplication public class DiscoveryServer {}`                  | Starts a Eureka discovery server when configured.                      |
| `@EnableDiscoveryClient`                  | Enables service discovery integration where supported by the configured discovery client.          | `@EnableDiscoveryClient @SpringBootApplication public class EmployeeService {}`               | Registers or discovers services through the configured provider.       |
| `@EnableFeignClients`                     | Enables declarative HTTP clients using Spring Cloud OpenFeign.                                     | `@EnableFeignClients @SpringBootApplication public class OrderApplication {}`                 | Enables scanning for Feign clients.                                    |
| `@FeignClient(name="employee-service")`   | Declares an HTTP client for a service.                                                             | `@FeignClient(name="employee-service") public interface EmployeeClient {}`                    | Spring creates a client proxy.                                         |
| `@LoadBalanced`                           | Enables client-side load balancing for a supported HTTP client builder.                            | `@Bean @LoadBalanced RestClient.Builder restClientBuilder() { return RestClient.builder(); }` | Configures a load-balanced builder.                                    |
| `@CircuitBreaker(name="employeeService")` | Wraps a method with circuit-breaker behavior when the configured resilience integration is active. | `@CircuitBreaker(name="employeeService", fallbackMethod="fallback")`                          | Calls the fallback when the configured circuit-breaker policy applies. |
| `@Retry(name="employeeService")`          | Applies configured retry behavior to a method.                                                     | `@Retry(name="employeeService")`                                                              | Retries according to configured policy.                                |
| `@RateLimiter(name="employeeService")`    | Limits method invocation frequency.                                                                | `@RateLimiter(name="employeeService")`                                                        | Applies configured rate-limiting rules.                                |
| `@RefreshScope`                           | Allows supported beans to refresh configuration at runtime.                                        | `@RefreshScope @Component public class AppSettings {}`                                        | Bean can be recreated during a refresh event.                          |
| `@ConfigurationProperties(prefix="app")`  | Binds a group of configuration properties to a Java object.                                        | `@ConfigurationProperties(prefix="app") public class AppProperties {}`                        | Binds matching application properties.                                 |

### **12.2 Spring Boot Actuator**

Actuator exposes application management and monitoring endpoints.

| Command                                     | Full Description                                                                                           | Example                                                       | Expected Output                            |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------ |
| `curl URL/actuator/health`                  | Retrieves application health information.                                                                  | `curl http://localhost:8080/actuator/health`                  | `{"status":"UP"}` when healthy.            |
| `curl URL/actuator/info`                    | Retrieves configured application information.                                                              | `curl http://localhost:8080/actuator/info`                    | Displays configured application metadata.  |
| `curl URL/actuator/metrics`                 | Lists available application metrics.                                                                       | `curl http://localhost:8080/actuator/metrics`                 | Lists metric names.                        |
| `curl URL/actuator/metrics/jvm.memory.used` | Retrieves JVM memory usage metrics.                                                                        | `curl http://localhost:8080/actuator/metrics/jvm.memory.used` | Returns memory measurement data.           |
| `curl URL/actuator/prometheus`              | Retrieves Prometheus-formatted metrics when the Prometheus registry is configured and endpoint is exposed. | `curl http://localhost:8080/actuator/prometheus`              | Returns metrics in Prometheus text format. |

Add the appropriate Actuator and metrics registry dependencies and explicitly configure which endpoints are exposed. Protect sensitive management endpoints.

### **12.3 Microservice communication**

| Command                                         | Full Description                                                | Example                                                                                                | Expected Output                                                                   |
| ----------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| `RestClient.create().get().uri(url).retrieve()` | Makes a synchronous HTTP GET request using Spring's RestClient. | `restClient.get().uri("http://localhost:8081/api/employees/101").retrieve().body(Employee.class)`      | Returns an `Employee` object if the remote service responds with compatible JSON. |
| `WebClient.create().get().uri(url).retrieve()`  | Makes a reactive HTTP GET request using WebClient.              | `webClient.get().uri("http://localhost:8081/api/employees/101").retrieve().bodyToMono(Employee.class)` | Returns a `Mono<Employee>`.                                                       |
| `@Async`                                        | Runs a method asynchronously when async execution is enabled.   | `@Async public CompletableFuture<Void> sendEmail() { ... }`                                            | Returns a future while the task executes asynchronously.                          |
| `@Scheduled(fixedRate=...)`                     | Schedules recurring method execution.                           | `@Scheduled(fixedRate = 5000) public void poll() {}`                                                   | Runs every five seconds after scheduling is enabled.                              |

## **13. Apache Kafka – Installation, topics, producers and consumers**

Kafka is a distributed event-streaming platform used for event-driven applications, asynchronous communication, messaging and stream processing.

### **13.1 Kafka concepts**

| Component       | Full Description                                                     |
| --------------- | -------------------------------------------------------------------- |
| Broker          | A Kafka server that stores and serves messages.                      |
| Cluster         | A group of Kafka brokers working together.                           |
| Topic           | A named stream of messages.                                          |
| Partition       | A subdivision of a topic that enables parallel processing.           |
| Producer        | Application that publishes records to Kafka.                         |
| Consumer        | Application that reads records from Kafka.                           |
| Consumer Group  | A group of consumers that share topic partitions.                    |
| Offset          | Position of a record within a partition.                             |
| Replication     | Copies of partitions maintained across brokers for resilience.       |
| Kafka Connect   | Framework for moving data between Kafka and external systems.        |
| Kafka Streams   | Java library for processing Kafka streams.                           |
| Schema Registry | A service commonly used to manage message schemas and compatibility. |

### **13.2 Install Kafka on Ubuntu**

Kafka installation and startup instructions depend on the Kafka release and whether you use KRaft or ZooKeeper-based operation. Modern Kafka releases support KRaft, which does not require a separate ZooKeeper service.

Official downloads and documentation: [Apache Kafka documentation](https://kafka.apache.org/documentation/?utm_source=chatgpt.com).

Example commands after downloading and extracting a Kafka distribution:

| Command                                                                 | Full Description                                         | Example                                                                      | Expected Output                                |
| ----------------------------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------- |
| `tar -xzf kafka_VERSION.tgz`                                            | Extracts the Kafka distribution archive.                 | `tar -xzf kafka_2.13-4.0.0.tgz`                                              | Creates the Kafka distribution directory.      |
| `cd kafka_DIRECTORY`                                                    | Changes to the Kafka installation directory.             | `cd kafka_2.13-4.0.0`                                                        | Current directory changes to the Kafka folder. |
| `bin/kafka-storage.sh random-uuid`                                      | Generates a cluster ID for KRaft storage initialization. | `bin/kafka-storage.sh random-uuid`                                           | Prints a cluster ID.                           |
| `bin/kafka-storage.sh format -t CLUSTER_ID -c config/server.properties` | Formats Kafka storage for a new KRaft cluster.           | `bin/kafka-storage.sh format -t YOUR_CLUSTER_ID -c config/server.properties` | Formats the configured storage directories.    |
| `bin/kafka-server-start.sh config/server.properties`                    | Starts a Kafka broker using the configured properties.   | `bin/kafka-server-start.sh config/server.properties`                         | Broker starts and logs server readiness.       |
| `bin/kafka-server-stop.sh`                                              | Stops the Kafka server.                                  | `bin/kafka-server-stop.sh`                                                   | Kafka server shuts down.                       |

**Important:** Run the formatting command only when initializing a new Kafka storage directory. Do not reformat an existing broker's data directory as part of routine startup.

### **13.3 Kafka topic commands**

Run these commands from the Kafka installation directory.

| Command                                                                             | Full Description                                                  | Example                                                                                                | Expected Output                       |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------- |
| `kafka-topics.sh --bootstrap-server HOST:PORT --list`                               | Lists available topics.                                           | `bin/kafka-topics.sh --bootstrap-server localhost:9092 --list`                                         | Lists topic names.                    |
| `kafka-topics.sh --bootstrap-server HOST:PORT --create --topic TOPIC`               | Creates a Kafka topic.                                            | `bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --topic employee-events`               | `Created topic employee-events.`      |
| `kafka-topics.sh --bootstrap-server HOST:PORT --describe --topic TOPIC`             | Displays topic partitions, replication and configuration details. | `bin/kafka-topics.sh --bootstrap-server localhost:9092 --describe --topic employee-events`             | Displays topic details.               |
| `kafka-topics.sh --bootstrap-server HOST:PORT --delete --topic TOPIC`               | Deletes a topic when broker configuration permits it.             | `bin/kafka-topics.sh --bootstrap-server localhost:9092 --delete --topic employee-events`               | Topic deletion is requested.          |
| `kafka-topics.sh --bootstrap-server HOST:PORT --alter --topic TOPIC --partitions N` | Increases the number of partitions.                               | `bin/kafka-topics.sh --bootstrap-server localhost:9092 --alter --topic employee-events --partitions 3` | Topic partition count increases to 3. |

### **13.4 Kafka producer and consumer commands**

| Command                                                                                                                     | Full Description                                            | Example                                                                                                                                                 | Expected Output                                                |
| --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `kafka-console-producer.sh --bootstrap-server HOST:PORT --topic TOPIC`                                                      | Opens an interactive console producer.                      | `bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic employee-events`                                                               | Displays a `>` prompt for entering messages.                   |
| `kafka-console-consumer.sh --bootstrap-server HOST:PORT --topic TOPIC`                                                      | Reads messages from a topic.                                | `bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic employee-events`                                                               | Displays incoming messages.                                    |
| `kafka-console-consumer.sh --bootstrap-server HOST:PORT --topic TOPIC --from-beginning`                                     | Reads available retained messages from the beginning.       | `bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic employee-events --from-beginning`                                              | Displays retained messages from the earliest available offset. |
| `kafka-consumer-groups.sh --bootstrap-server HOST:PORT --list`                                                              | Lists consumer groups.                                      | `bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --list`                                                                                 | Displays consumer group IDs.                                   |
| `kafka-consumer-groups.sh --bootstrap-server HOST:PORT --describe --group GROUP`                                            | Displays consumer offsets, lag and partition assignments.   | `bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group employee-group`                                                      | Displays consumer group status.                                |
| `kafka-consumer-groups.sh --bootstrap-server HOST:PORT --reset-offsets --group GROUP --topic TOPIC --to-earliest --execute` | Resets a group's offsets to the earliest available records. | `bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --reset-offsets --group employee-group --topic employee-events --to-earliest --execute` | Displays reset results.                                        |

Offset resets should be performed carefully. Stop the consumer group first and verify the topic and group before executing a reset.

### **13.5 Kafka Java dependency**

Example Maven dependency:

```
<dependency>
    <groupId>org.apache.kafka</groupId>
    <artifactId>kafka-clients</artifactId>
    <version>4.0.0</version>
</dependency>
```

Choose a Kafka client version compatible with your broker and application requirements.

### **13.6 Kafka Java producer example**

```

import org.apache.kafka.clients.producer.*;
import java.util.Properties;

public class EmployeeProducer {
    public static void main(String[] args) {
        Properties properties = new Properties();

        properties.put(
            ProducerConfig.BOOTSTRAP_SERVERS_CONFIG,
            "localhost:9092"
        );

        properties.put(
            ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG,
            "org.apache.kafka.common.serialization.StringSerializer"
        );

        properties.put(
            ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG,
            "org.apache.kafka.common.serialization.StringSerializer"
        );

        try (KafkaProducer<String, String> producer =
                 new KafkaProducer<>(properties)) {

            ProducerRecord<String, String> record =
                new ProducerRecord<>(
                    "employee-events",
                    "101",
                    "{\"id\":101,\"name\":\"Alex\"}"
                );

            RecordMetadata metadata = producer.send(record).get();

            System.out.println("Topic: " + metadata.topic());
            System.out.println("Partition: " + metadata.partition());
            System.out.println("Offset: " + metadata.offset());

        } catch (Exception exception) {
            exception.printStackTrace();
        }
    }
}

```

### **13.7 Kafka Java consumer example**

```

import org.apache.kafka.clients.consumer.*;
import java.time.Duration;
import java.util.List;
import java.util.Properties;

public class EmployeeConsumer {
    public static void main(String[] args) {
        Properties properties = new Properties();

        properties.put(
            ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG,
            "localhost:9092"
        );

        properties.put(
            ConsumerConfig.GROUP_ID_CONFIG,
            "employee-group"
        );

        properties.put(
            ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG,
            "org.apache.kafka.common.serialization.StringDeserializer"
        );

        properties.put(
            ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG,
            "org.apache.kafka.common.serialization.StringDeserializer"
        );

        properties.put(
            ConsumerConfig.AUTO_OFFSET_RESET_CONFIG,
            "earliest"
        );

        try (KafkaConsumer<String, String> consumer =
                 new KafkaConsumer<>(properties)) {

            consumer.subscribe(List.of("employee-events"));

            while (true) {
                ConsumerRecords<String, String> records =
                    consumer.poll(Duration.ofMillis(1000));

                for (ConsumerRecord<String, String> record : records) {
                    System.out.println("Key: " + record.key());
                    System.out.println("Value: " + record.value());
                }
            }
        }
    }
}

```

### **13.8 Spring Kafka annotations**

| Command                              | Full Description                                                                     | Example                                                                                                                                       | Expected Output                                                               |
| ------------------------------------ | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `KafkaTemplate.send(topic, message)` | Publishes a message using Spring Kafka.                                              | `kafkaTemplate.send("employee-events", "{\"id\":101}")`                                                                                       | Returns a future representing the send result.                                |
| `@KafkaListener(topics="...")`       | Registers a Kafka message listener.                                                  | `@KafkaListener(topics = "employee-events", groupId = "employee-group") public void consume(String message) { System.out.println(message); }` | Listener receives messages assigned to its consumer.                          |
| `@EnableKafka`                       | Enables Kafka listener annotation processing.                                        | `@EnableKafka @Configuration public class KafkaConfig {}`                                                                                     | Enables listener processing.                                                  |
| `@RetryableTopic`                    | Configures retry-topic-based handling for supported Spring Kafka listener failures.  | `@RetryableTopic(attempts = "3") @KafkaListener(topics = "employee-events") public void consume(String message) {}`                           | Failed records can be routed through retry topics according to configuration. |
| `@DltHandler`                        | Handles records arriving at a configured dead-letter topic in retry-topic workflows. | `@DltHandler public void handleDlt(String message) {}`                                                                                        | Receives dead-letter records when configured.                                 |

## **14. RabbitMQ – Messaging and queues**

RabbitMQ is a message broker commonly used for asynchronous task processing and service-to-service messaging.

### **14.1 Install RabbitMQ**

| Command                                            | Full Description                                              | Example                                            | Expected Output                          |
| -------------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------- |
| `sudo apt install rabbitmq-server`                 | Installs RabbitMQ Server from configured Ubuntu repositories. | `sudo apt install -y rabbitmq-server`              | Installs RabbitMQ and dependencies.      |
| `sudo systemctl start rabbitmq-server`             | Starts RabbitMQ.                                              | `sudo systemctl start rabbitmq-server`             | Service starts.                          |
| `sudo systemctl stop rabbitmq-server`              | Stops RabbitMQ.                                               | `sudo systemctl stop rabbitmq-server`              | Service stops.                           |
| `sudo systemctl status rabbitmq-server`            | Displays RabbitMQ status.                                     | `sudo systemctl status rabbitmq-server`            | Shows `active (running)` when running.   |
| `sudo rabbitmq-plugins enable rabbitmq_management` | Enables the RabbitMQ management plugin.                       | `sudo rabbitmq-plugins enable rabbitmq_management` | Enables the management plugin.           |
| `sudo rabbitmqctl status`                          | Displays RabbitMQ node status.                                | `sudo rabbitmqctl status`                          | Displays node and runtime information.   |
| `sudo rabbitmqctl list_queues`                     | Lists queues.                                                 | `sudo rabbitmqctl list_queues`                     | Displays queue names and message counts. |
| `sudo rabbitmqctl list_exchanges`                  | Lists exchanges.                                              | `sudo rabbitmqctl list_exchanges`                  | Displays exchange names and types.       |
| `sudo rabbitmqctl list_bindings`                   | Lists queue and exchange bindings.                            | `sudo rabbitmqctl list_bindings`                   | Displays routing bindings.               |
| `sudo rabbitmqctl list_connections`                | Lists client connections.                                     | `sudo rabbitmqctl list_connections`                | Displays active connections.             |

Management UI, when enabled, is commonly available at `http://localhost:15672`.

### **14.2 Spring AMQP annotations and APIs**

| Command                                                        | Full Description                                        | Example                                                                                                           | Expected Output                                                  |
| -------------------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `RabbitTemplate.convertAndSend(exchange, routingKey, message)` | Publishes a message to an exchange using a routing key. | `rabbitTemplate.convertAndSend("employee-exchange", "employee.created", "Employee 101 created")`                  | Message is published if broker connection and routing are valid. |
| `@RabbitListener(queues="...")`                                | Registers a method to consume messages from a queue.    | `@RabbitListener(queues = "employee-queue") public void receive(String message) { System.out.println(message); }` | Receives messages delivered to the queue.                        |
| `QueueBuilder.durable(name).build()`                           | Defines a durable queue.                                | `QueueBuilder.durable("employee-queue").build()`                                                                  | Returns a queue declaration.                                     |
| `ExchangeBuilder.directExchange(name).durable(true).build()`   | Defines a durable direct exchange.                      | `ExchangeBuilder.directExchange("employee-exchange").durable(true).build()`                                       | Returns a direct exchange declaration.                           |
| `BindingBuilder.bind(queue).to(exchange).with(key)`            | Binds a queue to an exchange using a routing key.       | `BindingBuilder.bind(queue).to(exchange).with("employee.created")`                                                | Returns a binding declaration.                                   |

## **15. Redis – Caching and data structures**

Redis is an in-memory data store used for caching, sessions, counters, queues, distributed locks and other use cases.

### **15.1 Install Redis on Ubuntu**

| Command                               | Full Description                                      | Example                               | Expected Output                                     |
| ------------------------------------- | ----------------------------------------------------- | ------------------------------------- | --------------------------------------------------- |
| `sudo apt install redis-server`       | Installs Redis Server.                                | `sudo apt install -y redis-server`    | Installs Redis.                                     |
| `sudo systemctl start redis-server`   | Starts Redis.                                         | `sudo systemctl start redis-server`   | Redis starts.                                       |
| `sudo systemctl stop redis-server`    | Stops Redis.                                          | `sudo systemctl stop redis-server`    | Redis stops.                                        |
| `sudo systemctl restart redis-server` | Restarts Redis.                                       | `sudo systemctl restart redis-server` | Redis restarts.                                     |
| `sudo systemctl status redis-server`  | Checks Redis service status.                          | `sudo systemctl status redis-server`  | Shows `active (running)` when running.              |
| `redis-cli`                           | Opens the Redis interactive command-line interface.   | `redis-cli`                           | Displays `127.0.0.1:6379>`.                         |
| `redis-cli ping`                      | Checks Redis connectivity.                            | `redis-cli ping`                      | `PONG`                                              |
| `redis-cli INFO`                      | Displays Redis server information.                    | `redis-cli INFO`                      | Displays server, memory and statistics information. |
| `redis-cli DBSIZE`                    | Displays the number of keys in the selected database. | `redis-cli DBSIZE`                    | Displays an integer.                                |
| `redis-cli FLUSHDB`                   | Deletes all keys in the selected Redis database.      | `redis-cli FLUSHDB`                   | `OK`                                                |
| `redis-cli FLUSHALL`                  | Deletes keys across all Redis databases.              | `redis-cli FLUSHALL`                  | `OK`                                                |

**Warning:** `FLUSHDB` and `FLUSHALL` delete data. Do not run them against a shared or production Redis instance unless the deletion is intentional.

### **15.2 Redis data commands**

| Command                 | Full Description                             | Example                                               | Expected Output                                            |
| ----------------------- | -------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------- |
| `SET key value`         | Stores a string value.                       | `redis-cli SET employee:101 Alex`                     | `OK`                                                       |
| `GET key`               | Retrieves a string value.                    | `redis-cli GET employee:101`                          | `"Alex"`                                                   |
| `DEL key`               | Deletes a key.                               | `redis-cli DEL employee:101`                          | `(integer) 1` if deleted.                                  |
| `EXPIRE key seconds`    | Sets a key expiration time.                  | `redis-cli EXPIRE employee:101 60`                    | `(integer) 1` if the key exists.                           |
| `TTL key`               | Displays the remaining time-to-live.         | `redis-cli TTL employee:101`                          | Remaining seconds, `-1` for no expiry, or `-2` if missing. |
| `HSET key field value`  | Stores a field in a Redis hash.              | `redis-cli HSET employee:101 name Alex department IT` | `(integer) 2` for two newly added fields.                  |
| `HGETALL key`           | Retrieves all fields and values from a hash. | `redis-cli HGETALL employee:101`                      | Displays hash fields and values.                           |
| `LPUSH key value`       | Inserts a value at the beginning of a list.  | `redis-cli LPUSH jobs job-101`                        | Returns the list length.                                   |
| `LRANGE key start stop` | Retrieves a range of list values.            | `redis-cli LRANGE jobs 0 -1`                          | Displays list values.                                      |
| `SADD key member`       | Adds a member to a set.                      | `redis-cli SADD employee-roles ADMIN`                 | `(integer) 1` if newly added.                              |
| `SMEMBERS key`          | Lists all members of a set.                  | `redis-cli SMEMBERS employee-roles`                   | Displays set members.                                      |
| `INCR key`              | Increments an integer value.                 | `redis-cli INCR page-views`                           | Returns the updated number.                                |

### **15.3 Spring Data Redis**

| Command                                            | Full Description                                           | Example                                                                                              | Expected Output                         |
| -------------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------- |
| `@EnableCaching`                                   | Enables Spring's cache abstraction.                        | `@EnableCaching @SpringBootApplication public class EmployeeApplication {}`                          | Enables cache annotations.              |
| `@Cacheable("employees")`                          | Reads from cache when available and caches method results. | `@Cacheable("employees") public Employee getEmployee(Long id) { ... }`                               | Returns a cached result on a cache hit. |
| `@CachePut("employees")`                           | Executes the method and updates the cache with its result. | `@CachePut(value="employees", key="#employee.id") public Employee update(Employee employee) { ... }` | Updates the cached value.               |
| `@CacheEvict("employees")`                         | Removes an entry from a cache.                             | `@CacheEvict(value="employees", key="#id") public void delete(Long id) { ... }`                      | Removes the matching cache entry.       |
| `StringRedisTemplate.opsForValue().set(key,value)` | Stores a string value using Spring Data Redis.             | `stringRedisTemplate.opsForValue().set("employee:101", "Alex")`                                      | Stores the value in Redis.              |
| `StringRedisTemplate.opsForValue().get(key)`       | Retrieves a string value from Redis.                       | `stringRedisTemplate.opsForValue().get("employee:101")`                                              | Returns `Alex` if present.              |

## **16. Other databases and Java integrations**

Java applications can connect to SQL Server, PostgreSQL, MongoDB and many other databases.

### **16.1 MongoDB with Spring Data MongoDB**

| Command                               | Full Description                                      | Example                                                                            | Expected Output                               |
| ------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------- | --------------------------------------------- |
| `@Document(collection="employees")`   | Maps a Java class to a MongoDB collection.            | `@Document(collection = "employees") public class Employee {}`                     | Maps the class to `employees`.                |
| `@Id`                                 | Marks the MongoDB document ID.                        | `@Id private String id;`                                                           | Maps the field to the document identifier.    |
| `extends MongoRepository<Entity, ID>` | Creates a MongoDB repository with CRUD methods.       | `public interface EmployeeRepository extends MongoRepository<Employee, String> {}` | Spring creates the repository implementation. |
| `save(document)`                      | Inserts or updates a document.                        | `employeeRepository.save(employee)`                                                | Returns the saved document.                   |
| `findById(id)`                        | Finds a document by ID.                               | `employeeRepository.findById("101")`                                               | Returns an `Optional<Employee>`.              |
| `findByDepartment(department)`        | Uses a derived query to find documents by department. | `employeeRepository.findByDepartment("IT")`                                        | Returns matching employees.                   |

### **16.2 SQL Server with Spring Boot**

Example Maven dependency:

```
<dependency>
    <groupId>com.microsoft.sqlserver</groupId>
    <artifactId>mssql-jdbc</artifactId>
    <scope>runtime</scope>
</dependency>
```

Example configuration:

```
spring.datasource.url=jdbc:sqlserver://localhost:1433;databaseName=companydb;encrypt=true;trustServerCertificate=true
spring.datasource.username=appuser
spring.datasource.password=${DB_PASSWORD}
spring.datasource.driver-class-name=com.microsoft.sqlserver.jdbc.SQLServerDriver
```

Use appropriate TLS certificate validation in production rather than disabling certificate verification.

## **17. Java testing – JUnit, Mockito and integration testing**

Testing tools help verify Java classes, Spring services, APIs, database access and application integration.

### **17.1 JUnit commands and annotations**

| Command                                     | Full Description                                         | Example                                                                                                       | Expected Output                                    |
| ------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `mvn test`                                  | Runs tests configured in a Maven project.                | `mvn test`                                                                                                    | Test summary and build result.                     |
| `mvn -Dtest=ClassName test`                 | Runs one JUnit test class through Maven Surefire.        | `mvn -Dtest=EmployeeServiceTest test`                                                                         | Executes that test class.                          |
| `@Test`                                     | Marks a method as a test method.                         | `@Test void shouldReturnEmployee() {}`                                                                        | JUnit discovers and executes the method.           |
| `@BeforeEach`                               | Runs setup logic before every test method.               | `@BeforeEach void setUp() {}`                                                                                 | Setup runs before each test.                       |
| `@AfterEach`                                | Runs cleanup logic after every test method.              | `@AfterEach void tearDown() {}`                                                                               | Cleanup runs after each test.                      |
| `@BeforeAll`                                | Runs setup once before all test methods in a test class. | `@BeforeAll static void init() {}`                                                                            | Runs once before the class's tests.                |
| `@AfterAll`                                 | Runs cleanup once after all test methods.                | `@AfterAll static void cleanup() {}`                                                                          | Runs once after the class's tests.                 |
| `assertEquals(expected, actual)`            | Verifies that two values are equal.                      | `assertEquals(10, 5 + 5)`                                                                                     | Test passes.                                       |
| `assertTrue(condition)`                     | Verifies that a condition is true.                       | `assertTrue(10 > 5)`                                                                                          | Test passes.                                       |
| `assertThrows(Exception.class, executable)` | Verifies that code throws the expected exception.        | `assertThrows(IllegalArgumentException.class, () -> { throw new IllegalArgumentException(); })`               | Test passes when the expected exception is thrown. |
| `@ParameterizedTest`                        | Runs a test multiple times with different inputs.        | `@ParameterizedTest @ValueSource(ints = {1,2,3}) void shouldBePositive(int value) { assertTrue(value > 0); }` | Executes the test three times.                     |

### **17.2 Mockito commands and annotations**

| Command                                  | Full Description                                                | Example                                                             | Expected Output                                |
| ---------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------- | ---------------------------------------------- |
| `@Mock`                                  | Creates a mock object.                                          | `@Mock EmployeeRepository repository;`                              | Mockito creates a mock repository.             |
| `@InjectMocks`                           | Creates the class under test and injects its mock dependencies. | `@InjectMocks EmployeeService service;`                             | Service receives the mock dependencies.        |
| `when(method()).thenReturn(value)`       | Configures a mock method's return value.                        | `when(repository.findById(101L)).thenReturn(Optional.of(employee))` | Mock returns the configured employee.          |
| `verify(mock).method()`                  | Verifies that a mock method was invoked.                        | `verify(repository).findById(101L)`                                 | Verification passes if the method was called.  |
| `doThrow(exception).when(mock).method()` | Configures a mock to throw an exception.                        | `doThrow(new RuntimeException()).when(repository).deleteById(101L)` | Mock throws the configured exception.          |
| `@ExtendWith(MockitoExtension.class)`    | Integrates Mockito with JUnit 5.                                | `@ExtendWith(MockitoExtension.class) class EmployeeServiceTest {}`  | Enables Mockito annotations in the test class. |

### **17.3 Spring Boot test annotations**

| Command                                 | Full Description                                                                                  | Example                                                                 | Expected Output                                                  |
| --------------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `@SpringBootTest`                       | Loads the Spring application context for an integration test.                                     | `@SpringBootTest class EmployeeIntegrationTest {}`                      | Starts the configured test application context.                  |
| `@WebMvcTest(EmployeeController.class)` | Loads a focused Spring MVC test context.                                                          | `@WebMvcTest(EmployeeController.class) class EmployeeControllerTest {}` | Loads the MVC test slice.                                        |
| `@DataJpaTest`                          | Loads a JPA-focused test context.                                                                 | `@DataJpaTest class EmployeeRepositoryTest {}`                          | Loads JPA repositories and test database configuration.          |
| `@MockBean`                             | Historically replaces a Spring bean with a Mockito mock in a test context.                        | `@MockBean EmployeeService employeeService;`                            | Replaces the bean with a mock in supported Spring Boot versions. |
| `@MockitoBean`                          | Provides Spring Framework test-context bean overriding with a Mockito mock in supported versions. | `@MockitoBean EmployeeService employeeService;`                         | Replaces the bean with a Mockito mock.                           |
| `@Testcontainers`                       | Integrates Testcontainers lifecycle with a test class.                                            | `@Testcontainers class EmployeeRepositoryIT {}`                         | Manages declared test containers during tests.                   |

## **18. Code quality, formatting and static analysis**

These tools help maintain readable, consistent and reliable Java code.

| Command                | Full Description                                                         | Example                | Expected Output                                |
| ---------------------- | ------------------------------------------------------------------------ | ---------------------- | ---------------------------------------------- |
| `mvn checkstyle:check` | Checks Java source against Checkstyle rules.                             | `mvn checkstyle:check` | `BUILD SUCCESS` if no violations are found.    |
| `mvn pmd:check`        | Runs PMD static code analysis.                                           | `mvn pmd:check`        | Reports code-quality violations.               |
| `mvn spotbugs:check`   | Runs SpotBugs analysis.                                                  | `mvn spotbugs:check`   | Reports potential bug patterns.                |
| `mvn spotless:check`   | Checks whether code follows configured formatting rules.                 | `mvn spotless:check`   | `BUILD SUCCESS` if formatting is correct.      |
| `mvn spotless:apply`   | Automatically formats source files using configured Spotless formatters. | `mvn spotless:apply`   | Updates source formatting.                     |
| `mvn jacoco:report`    | Generates a JaCoCo test coverage report when the plugin is configured.   | `mvn jacoco:report`    | Generates reports under `target/site/jacoco/`. |
| `mvn verify`           | Runs the project's configured verification checks.                       | `mvn verify`           | `BUILD SUCCESS` if all configured checks pass. |

## **19. Java debugging and troubleshooting**

### **19.1 Debugging commands**

| Command                         | Full Description                                   | Example                           | Expected Output                               |
| ------------------------------- | -------------------------------------------------- | --------------------------------- | --------------------------------------------- |
| `jdb ClassName`                 | Starts the Java Debugger for a class.              | `jdb HelloWorld`                  | Displays the `jdb` prompt.                    |
| `jdb -classpath PATH ClassName` | Starts the debugger with a custom classpath.       | `jdb -classpath out HelloWorld`   | Starts debugger for the specified class.      |
| `jstack PID`                    | Captures thread stack traces.                      | `jstack 12345`                    | Displays JVM thread stack traces.             |
| `jcmd PID Thread.print`         | Prints thread information for a process.           | `jcmd 12345 Thread.print`         | Displays thread details.                      |
| `jcmd PID GC.heap_info`         | Displays heap information.                         | `jcmd 12345 GC.heap_info`         | Displays heap usage details.                  |
| `jcmd PID VM.system_properties` | Displays JVM system properties.                    | `jcmd 12345 VM.system_properties` | Displays system properties.                   |
| `jfr summary recording.jfr`     | Displays a summary of a Java Flight Recorder file. | `jfr summary recording.jfr`       | Displays recording duration and event counts. |
| `jfr print recording.jfr`       | Prints events from a Java Flight Recorder file.    | `jfr print recording.jfr`         | Displays recorded events.                     |

### **19.2 Common Java errors**

| Error                               | Full Description                                                                       | Example                                                   | Expected Resolution                                             |
| ----------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------- |
| `javac: command not found`          | Java compiler is not installed or is missing from PATH.                                | `javac -version`                                          | Install a JDK and verify PATH.                                  |
| `UnsupportedClassVersionError`      | Application bytecode was compiled for a newer Java version than the runtime supports.  | `java -jar app.jar`                                       | Run using a compatible or newer JDK.                            |
| `ClassNotFoundException`            | A requested class cannot be found at runtime.                                          | `java -cp out Main`                                       | Check classpath and package names.                              |
| `NoClassDefFoundError`              | A required class could not be loaded during execution.                                 | `java -jar app.jar`                                       | Check packaging and runtime dependencies.                       |
| `OutOfMemoryError: Java heap space` | The JVM cannot allocate additional heap memory.                                        | `java -Xmx2g -jar app.jar`                                | Investigate memory usage and adjust heap only when appropriate. |
| `Port already in use`               | Another process is using the application's port.                                       | `sudo ss -ltnp 'sport = :8080'`                           | Identify the process and change or free the port.               |
| `Connection refused`                | The target service is not accepting connections at the requested address and port.     | `curl http://localhost:8080`                              | Check service status, host and port.                            |
| `BeanCreationException`             | Spring failed while creating or configuring a bean.                                    | `mvn spring-boot:run`                                     | Inspect the nested cause in the startup logs.                   |
| `NoSuchBeanDefinitionException`     | Spring cannot find a bean of the requested type or name.                               | `mvn spring-boot:run`                                     | Check component scanning, configuration and bean registration.  |
| `LazyInitializationException`       | Hibernate tried to access a lazy association after the persistence context was closed. | Run the API endpoint that accesses the lazy relationship. | Review transaction boundaries and fetching strategy.            |
| `SQLSyntaxErrorException`           | The database rejected SQL syntax or referenced an invalid database object.             | Run the failing JDBC query.                               | Check SQL, schema and column names.                             |

### **19.3 Ubuntu process and port commands for Java applications**

| Command                         | Full Description                                    | Example                         | Expected Output                    |
| ------------------------------- | --------------------------------------------------- | ------------------------------- | ---------------------------------- |
| `ps aux \\| grep java`          | Lists processes matching Java.                      | `ps aux \\| grep java`          | Displays Java process details.     |
| `pgrep -af java`                | Lists Java processes with their full command lines. | `pgrep -af java`                | Displays process IDs and commands. |
| `sudo ss -ltnp`                 | Lists listening TCP ports and associated processes. | `sudo ss -ltnp`                 | Displays listening sockets.        |
| `sudo ss -ltnp 'sport = :8080'` | Checks which process is listening on port 8080.     | `sudo ss -ltnp 'sport = :8080'` | Displays the listener, if present. |
| `kill PID`                      | Sends the default termination signal to a process.  | `kill 12345`                    | Requests process termination.      |
| `kill -15 PID`                  | Sends SIGTERM for graceful shutdown.                | `kill -15 12345`                | Requests graceful termination.     |
| `kill -9 PID`                   | Forcefully terminates a process.                    | `kill -9 12345`                 | Process is forcibly terminated.    |

Use `kill -9` only when normal shutdown has failed. It does not allow the application to perform its shutdown hooks or cleanup.

## **20. Java packaging, JAR, WAR and deployment commands**

| Command                                                           | Full Description                                                   | Example                                                                  | Expected Output                                                            |
| ----------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `jar --create --file app.jar ClassName.class`                     | Creates a JAR archive from files.                                  | `jar --create --file hello.jar HelloWorld.class`                         | Creates `hello.jar`.                                                       |
| `jar --list --file app.jar`                                       | Lists the contents of a JAR archive.                               | `jar --list --file hello.jar`                                            | Lists `HelloWorld.class`.                                                  |
| `jar --extract --file app.jar`                                    | Extracts files from a JAR archive.                                 | `jar --extract --file hello.jar`                                         | Extracts archive contents.                                                 |
| `jar --create --file app.jar --main-class ClassName -C classes .` | Creates an executable JAR with a main class.                       | `jar --create --file hello.jar --main-class HelloWorld -C out .`         | Creates an executable JAR.                                                 |
| `java -jar app.jar`                                               | Runs an executable JAR.                                            | `java -jar hello.jar`                                                    | Executes the main class.                                                   |
| `jpackage --name App --input DIR --main-jar FILE`                 | Packages a Java application into a platform-specific distribution. | `jpackage --name EmployeeApp --input target --main-jar employee-app.jar` | Creates a platform-specific package, subject to available packaging tools. |

## **21. Java documentation and inspection commands**

| Command                                            | Full Description                                       | Example                                            | Expected Output                             |
| -------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------- | ------------------------------------------- |
| `javadoc File.java`                                | Generates API documentation from Java source comments. | `javadoc Employee.java`                            | Generates HTML documentation.               |
| `javadoc -d docs src/main/java/com/example/*.java` | Generates documentation in a specified directory.      | `javadoc -d docs src/main/java/com/example/*.java` | Creates HTML documentation under `docs/`.   |
| `javap -public ClassName`                          | Displays public members of a compiled class.           | `javap -public Employee`                           | Lists public fields and methods.            |
| `javap -private ClassName`                         | Displays private and other declared members.           | `javap -private Employee`                          | Lists class members.                        |
| `jdeps app.jar`                                    | Analyzes class-level dependencies.                     | `jdeps target/app.jar`                             | Displays package and module dependencies.   |
| `jdeprscan app.jar`                                | Scans for deprecated Java API usage.                   | `jdeprscan target/app.jar`                         | Displays deprecated API references, if any. |
| `jdeps --jdk-internals app.jar`                    | Finds dependencies on internal JDK APIs.               | `jdeps --jdk-internals target/app.jar`             | Reports internal API usage, if found.       |

## **22. Java modules – JPMS**

The Java Platform Module System (JPMS), introduced in Java 9, allows applications to divide code into modules and explicitly declare dependencies.

### **22.1 Module commands**

| Command                                                      | Full Description                                            | Example                                                                                           | Expected Output                                                      |
| ------------------------------------------------------------ | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `java --list-modules`                                        | Lists modules available in the Java runtime.                | `java --list-modules`                                                                             | Displays modules such as `java.base`, `java.sql` and `java.logging`. |
| `java --describe-module MODULE`                              | Displays information about a module.                        | `java --describe-module java.sql`                                                                 | Displays module requirements and exported packages.                  |
| `javac --module-path PATH -d OUT SRC`                        | Compiles a module using a specified module path.            | `javac --module-path lib -d out src/module-info.java src/com/example/Main.java`                   | Compiles the module into `out/`.                                     |
| `java --module-path PATH -m MODULE/CLASS`                    | Runs a class inside a named module.                         | `java --module-path out -m employee.app/com.example.Main`                                         | Executes the module's main class.                                    |
| `jlink --module-path PATH --add-modules MODULE --output DIR` | Creates a custom runtime image containing selected modules. | `jlink --module-path "$JAVA_HOME/jmods" --add-modules java.base,java.sql --output custom-runtime` | Creates a custom runtime directory.                                  |

Example `module-info.java`:

```
module employee.app {
    requires java.sql;
    exports com.example;
}
```

## **23. Java application configuration and environment variables**

| Command                              | Full Description                                                    | Example                                               | Expected Output                                         |
| ------------------------------------ | ------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------- |
| `export JAVA_HOME=PATH`              | Sets the Java installation directory for the current shell session. | `export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64` | No output; variable is set.                             |
| `export PATH=$JAVA_HOME/bin:$PATH`   | Adds Java executables to PATH.                                      | `export PATH=$JAVA_HOME/bin:$PATH`                    | No output; Java commands become available through PATH. |
| `echo $JAVA_HOME`                    | Displays the configured Java home.                                  | `echo $JAVA_HOME`                                     | `/usr/lib/jvm/java-21-openjdk-amd64`                    |
| `java -Dproperty=value -jar app.jar` | Sets a JVM system property.                                         | `java -Dapp.environment=dev -jar target/app.jar`      | Application starts with the `app.environment` property. |
| `java -jar app.jar --property=value` | Passes an application argument to Spring Boot.                      | `java -jar target/app.jar --server.port=9090`         | Spring Boot starts on port 9090.                        |
| `printenv`                           | Displays environment variables.                                     | `printenv`                                            | Lists environment variables.                            |
| `printenv JAVA_HOME`                 | Displays a specific environment variable.                           | `printenv JAVA_HOME`                                  | Displays the configured Java home.                      |

**Difference between JVM arguments and application arguments:**

```
java -Xmx1g -Dapp.mode=dev -jar target/app.jar --server.port=9090
```

- `-Xmx1g`: JVM heap configuration.
- `-Dapp.mode=dev`: JVM system property.
- `--server.port=9090`: Spring Boot application property.

## **24. Docker commands for Java applications**

Docker allows you to package Java applications and their runtime dependencies into containers.

### **24.1 Build and run Java applications using Docker**

| Command                                           | Full Description                                                    | Example                                                               | Expected Output                         |
| ------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------- |
| `docker version`                                  | Displays Docker client and server versions.                         | `docker version`                                                      | Displays Docker version information.    |
| `docker images`                                   | Lists downloaded and locally built images.                          | `docker images`                                                       | Displays Java and other images.         |
| `docker pull eclipse-temurin:21-jdk`              | Downloads a Java 21 JDK image.                                      | `docker pull eclipse-temurin:21-jdk`                                  | Downloads the image.                    |
| `docker run --rm IMAGE java -version`             | Runs Java inside a temporary container.                             | `docker run --rm eclipse-temurin:21-jdk java -version`                | Displays Java 21 version information.   |
| `docker build -t IMAGE .`                         | Builds a Docker image from the Dockerfile in the current directory. | `docker build -t employee-service:1.0 .`                              | Builds `employee-service:1.0`.          |
| `docker run -d -p HOST_PORT:CONTAINER_PORT IMAGE` | Starts a container in detached mode and maps ports.                 | `docker run -d --name employee-api -p 8080:8080 employee-service:1.0` | Prints the container ID.                |
| `docker ps`                                       | Lists running containers.                                           | `docker ps`                                                           | Displays running Java containers.       |
| `docker ps -a`                                    | Lists running and stopped containers.                               | `docker ps -a`                                                        | Displays all containers.                |
| `docker logs CONTAINER`                           | Displays application logs.                                          | `docker logs employee-api`                                            | Displays Spring Boot logs.              |
| `docker logs -f CONTAINER`                        | Streams application logs.                                           | `docker logs -f employee-api`                                         | Displays new log entries continuously.  |
| `docker exec -it CONTAINER sh`                    | Opens a shell inside a running container.                           | `docker exec -it employee-api sh`                                     | Opens the container shell if available. |
| `docker stop CONTAINER`                           | Stops a running Java container.                                     | `docker stop employee-api`                                            | Prints the stopped container name.      |
| `docker start CONTAINER`                          | Starts an existing stopped container.                               | `docker start employee-api`                                           | Prints the container name.              |
| `docker rm CONTAINER`                             | Removes a stopped container.                                        | `docker rm employee-api`                                              | Prints the removed container name.      |
| `docker rmi IMAGE`                                | Removes a local image if it is not in use.                          | `docker rmi employee-service:1.0`                                     | Removes the image.                      |

### **24.2 Example Java Spring Boot Dockerfile**

Assume Maven creates `target/employee-service.jar`.

```

FROM eclipse-temurin:21-jre

WORKDIR /app

COPY target/employee-service.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]

```

Build:

```
docker build -t employee-service:1.0 .
```

Run:

```
docker run -d --name employee-api -p 8080:8080 employee-service:1.0
```

Check logs:

```
docker logs -f employee-api
```

Test:

```
curl http://localhost:8080/actuator/health
```

Expected response if Actuator is configured and the application is healthy:

```
{
  "status": "UP"
}
```

## **25. VS Code commands and Java development setup**

Since you are using VS Code on Ubuntu, these are useful for Java development and debugging.

### **25.1 Install VS Code extensions**

Open VS Code and install these extensions:

| Extension                  | Purpose                                                                    |
| -------------------------- | -------------------------------------------------------------------------- |
| Extension Pack for Java    | Core Java development, IntelliSense, debugging, testing and Maven support. |
| Spring Boot Extension Pack | Spring Boot project development and application support.                   |
| Maven for Java             | Maven project management.                                                  |
| Gradle for Java            | Gradle project management.                                                 |
| Debugger for Java          | Java debugging support.                                                    |
| Test Runner for Java       | JUnit test execution.                                                      |
| SonarQube for IDE          | Code quality and static analysis.                                          |

Official extension marketplace: [Visual Studio Marketplace](https://marketplace.visualstudio.com/?utm_source=chatgpt.com).

### **25.2 VS Code terminal commands**

| Command               | Full Description                                     | Example                                                   | Expected Output            |
| --------------------- | ---------------------------------------------------- | --------------------------------------------------------- | -------------------------- |
| `code .`              | Opens the current directory in VS Code.              | `code .`                                                  | Opens the current project. |
| `code File.java`      | Opens a Java file in VS Code.                        | `code Employee.java`                                      | Opens `Employee.java`.     |
| `code --new-window .` | Opens the current directory in a new VS Code window. | `code --new-window ~/Documents/Java_Projects/EmployeeApp` | Opens a new window.        |
| `mvn clean install`   | Builds the project from the VS Code terminal.        | `mvn clean install`                                       | `BUILD SUCCESS`.           |
| `mvn spring-boot:run` | Starts the Spring Boot application.                  | `mvn spring-boot:run`                                     | Application starts.        |
| `mvn test`            | Runs JUnit tests.                                    | `mvn test`                                                | Test summary is displayed. |

### **25.3 Common VS Code Java debugging shortcuts**

| Shortcut           | Description                              |
| ------------------ | ---------------------------------------- |
| `F5`               | Starts debugging.                        |
| `Ctrl + F5`        | Runs without debugging.                  |
| `F9`               | Toggles a breakpoint.                    |
| `F10`              | Steps over the current line.             |
| `F11`              | Steps into a method.                     |
| `Shift + F11`      | Steps out of the current method.         |
| `Shift + F5`       | Stops debugging.                         |
| `Ctrl + Shift + P` | Opens Command Palette.                   |
| `Ctrl + Shift + B` | Runs the configured build task.          |
| \`Ctrl + \`\`      | Opens or closes the integrated terminal. |

### **25.4 Example&#x20;**`launch.json`

Create `.vscode/launch.json`:

\<CodeBlock language="json" editable>\
{\
&#x20;   "version": "0.2.0",\
&#x20;   "configurations": [\
&#x20;       {\
&#x20;           "type": "java",\
&#x20;           "name": "Debug Employee Application",\
&#x20;           "request": "launch",\
&#x20;           "mainClass": "com.example.EmployeeApplication"\
&#x20;       }\
&#x20;   ]\
}\
\</CodeBlock>\


Change `mainClass` to your actual fully qualified application class.

## **26. Java project structure – Recommended enterprise structure**

For a Spring Boot microservices application:

```
employee-service/
│
├── pom.xml
├── Dockerfile
├── .gitignore
│
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/example/employee/
│   │   │       ├── EmployeeApplication.java
│   │   │       │
│   │   │       ├── controller/
│   │   │       ├── service/
│   │   │       ├── repository/
│   │   │       ├── entity/
│   │   │       ├── dto/
│   │   │       ├── mapper/
│   │   │       ├── exception/
│   │   │       ├── config/
│   │   │       ├── security/
│   │   │       ├── client/
│   │   │       ├── messaging/
│   │   │       └── util/
│   │   │
│   │   └── resources/
│   │       ├── application.properties
│   │       ├── application-dev.properties
│   │       └── application-prod.properties
│   │
│   └── test/
│       ├── java/
│       └── resources/
│
└── target/
```

For a larger system, separate services into independently deployable projects:

```
EmployeeManagement/
│
├── api-gateway/
├── discovery-server/
├── config-server/
├── employee-service/
├── department-service/
├── payroll-service/
├── notification-service/
│
├── common-library/
└── infrastructure/
```

Avoid creating a common library that becomes a shared database or tightly couples all services. Keep service ownership and API contracts clear.

## **27. Recommended Java technologies by development area**

This table summarizes the Java ecosystem and where each technology fits.

| Area                | Technologies                                      | Purpose                                                  |
| ------------------- | ------------------------------------------------- | -------------------------------------------------------- |
| Core Java           | Java 11, 17, 21; Collections; Streams; Generics   | Language fundamentals and application logic.             |
| Advanced Java       | JVM, Multithreading, Concurrency, Reflection, I/O | Runtime behavior and advanced programming.               |
| Web development     | Servlets, JSP, Tomcat                             | Traditional Java web applications.                       |
| Build tools         | Maven, Gradle                                     | Dependencies, compilation and packaging.                 |
| Backend framework   | Spring Framework, Spring Boot                     | Enterprise application development.                      |
| REST APIs           | Spring MVC, Spring Web                            | HTTP API development.                                    |
| Security            | Spring Security, JWT, OAuth2, OpenID Connect      | Authentication and authorization.                        |
| ORM                 | JPA, Hibernate, Spring Data JPA                   | Relational database access.                              |
| Database            | MySQL, PostgreSQL, SQL Server, Oracle             | Persistent relational data.                              |
| NoSQL               | MongoDB, Redis                                    | Document storage and caching.                            |
| Messaging           | Apache Kafka, RabbitMQ                            | Event-driven and asynchronous communication.             |
| Microservices       | Spring Cloud, OpenFeign, Eureka, Gateway          | Distributed service architecture.                        |
| Resilience          | Resilience4j                                      | Retry, circuit breaker and rate limiting.                |
| Testing             | JUnit 5, Mockito, Testcontainers                  | Unit, integration and component testing.                 |
| Logging             | SLF4J, Logback, Log4j2                            | Application logging.                                     |
| Monitoring          | Actuator, Micrometer, Prometheus, Grafana         | Health and performance monitoring.                       |
| API documentation   | Springdoc OpenAPI, Swagger UI                     | REST API documentation.                                  |
| Search              | Elasticsearch, OpenSearch                         | Search and indexing.                                     |
| Batch processing    | Spring Batch                                      | Large-scale scheduled or batch jobs.                     |
| Scheduling          | Spring Scheduler, Quartz                          | Background and scheduled tasks.                          |
| Distributed tracing | OpenTelemetry, Micrometer Tracing                 | Distributed request tracing.                             |
| Containers          | Docker                                            | Containerized application deployment.                    |
| Orchestration       | Kubernetes                                        | Container orchestration.                                 |
| CI/CD               | Jenkins, GitHub Actions, GitLab CI                | Automated build and deployment.                          |
| AI/LLM integration  | Spring AI, LangChain4j                            | Integrating Java applications with LLMs and AI services. |

## **28. Suggested Java learning roadmap**

Given the technologies covered above, a practical learning sequence is:

\<list connector="solid" marker="number" gap={2}>\
&#x20; \<list-item>\
&#x20;   \*\*Core Java\*\*\


Variables, data types, operators, OOP, inheritance, interfaces, exceptions, Collections, Generics, Streams, Optional and records.\
\</list-item>\
\<list-item>\
**Advanced Java**

JVM, memory management, garbage collection, multithreading, concurrency, I/O, networking and JDBC.\
\</list-item>\
\<list-item>\
**Web and build technologies**

Servlets, JSP, Tomcat, Maven, Gradle, JAR and WAR.\
\</list-item>\
\<list-item>\
**Spring Framework and Spring Boot**

Dependency injection, IoC, AOP, REST APIs, validation, exception handling and configuration.\
\</list-item>\
\<list-item>\
**Database and persistence**

SQL, JDBC, JPA, Hibernate, Spring Data JPA, transactions and database migrations.\
\</list-item>\
\<list-item>\
**Security**

Spring Security, JWT, OAuth2, OpenID Connect, authentication and authorization.\
\</list-item>\
\<list-item>\
**Messaging and distributed systems**

Kafka, RabbitMQ, Redis, event-driven architecture and asynchronous processing.\
\</list-item>\
\<list-item>\
**Microservices**

API Gateway, service discovery, centralized configuration, OpenFeign, circuit breakers and distributed tracing.\
\</list-item>\
\<list-item>\
**Testing and quality**

JUnit, Mockito, integration testing, Testcontainers, Checkstyle and static analysis.\
\</list-item>\
\<list-item>\
**Deployment**

Docker, CI/CD, cloud deployment and Kubernetes.\
\</list-item>\
\</list>

## **29. Official Java documentation and learning resources**

| Resource                                                                                                 | What it covers                                       |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| \<Link url="https\://dev.java/learn/" title="Dev.java – Learn Java"/>                                    | Core Java and language fundamentals.                 |
| \<Link url="https\://docs.oracle.com/en/java/javase/21/" title="Java 21 Documentation"/>                 | Java API, tools, JVM and language documentation.     |
| \<Link url="https\://docs.oracle.com/en/java/javase/21/docs/specs/man/" title="Java Command Reference"/> | Official JDK command-line tool documentation.        |
| \<Link url="https\://docs.spring.io/spring-framework/reference/" title="Spring Framework Reference"/>    | Spring Core, AOP, transactions and web applications. |
| \<Link url="https\://docs.spring.io/spring-boot/index.html" title="Spring Boot Reference"/>              | Spring Boot features and configuration.              |
| \<Link url="https\://docs.spring.io/spring-security/reference/" title="Spring Security Reference"/>      | Authentication and authorization.                    |
| \<Link url="https\://docs.spring.io/spring-data/jpa/reference/" title="Spring Data JPA Reference"/>      | JPA repositories and persistence.                    |
| \<Link url="https\://hibernate.org/orm/documentation/" title="Hibernate ORM Documentation"/>             | Hibernate and ORM.                                   |
| \<Link url="https\://maven.apache.org/guides/" title="Maven Guides"/>                                    | Maven project and dependency management.             |
| \<Link url="https\://docs.gradle.org/current/userguide/userguide.html" title="Gradle User Guide"/>       | Gradle builds.                                       |
| \<Link url="https\://kafka.apache.org/documentation/" title="Apache Kafka Documentation"/>               | Kafka brokers, producers, consumers and streams.     |
| \<Link url="https\://www\.rabbitmq.com/docs" title="RabbitMQ Documentation"/>                            | Exchanges, queues and messaging.                     |
| \<Link url="https\://redis.io/docs/latest/" title="Redis Documentation"/>                                | Redis data structures and caching.                   |
| \<Link url="https\://junit.org/junit5/docs/current/user-guide/" title="JUnit 5 User Guide"/>             | Java testing.                                        |
| \<Link url="https\://site.mockito.org/" title="Mockito"/>                                                | Mocking and unit testing.                            |

## **30. Quick reference – Most frequently used commands**

Keep this table handy when working on Java projects.

| Command                   | Full Description                       | Example                                      | Expected Output                    |
| ------------------------- | -------------------------------------- | -------------------------------------------- | ---------------------------------- |
| `java -version`           | Checks Java version.                   | `java -version`                              | Java version.                      |
| `javac -version`          | Checks compiler version.               | `javac -version`                             | Compiler version.                  |
| `jshell`                  | Opens interactive Java shell.          | `jshell`                                     | `jshell>`                          |
| `javac File.java`         | Compiles Java source.                  | `javac HelloWorld.java`                      | Creates `.class` file.             |
| `java ClassName`          | Runs a compiled class.                 | `java HelloWorld`                            | Program output.                    |
| `java -jar FILE.jar`      | Runs a JAR application.                | `java -jar target/app.jar`                   | Application starts.                |
| `mvn clean install`       | Builds and installs a Maven project.   | `mvn clean install`                          | `BUILD SUCCESS`.                   |
| `mvn spring-boot:run`     | Starts Spring Boot.                    | `mvn spring-boot:run`                        | Application starts.                |
| `mvn test`                | Runs Maven tests.                      | `mvn test`                                   | Test results.                      |
| `./gradlew build`         | Builds a Gradle project.               | `./gradlew build`                            | `BUILD SUCCESSFUL`.                |
| `jps -l`                  | Lists Java processes and main classes. | `jps -l`                                     | Displays Java process information. |
| `jstack PID`              | Prints thread stack traces.            | `jstack 12345`                               | Thread dump.                       |
| `jcmd PID GC.heap_info`   | Displays heap information.             | `jcmd 12345 GC.heap_info`                    | Heap statistics.                   |
| `jmap -histo:live PID`    | Displays live object histogram.        | `jmap -histo:live 12345`                     | Object counts and sizes.           |
| `curl URL`                | Tests an HTTP endpoint.                | `curl http://localhost:8080/actuator/health` | HTTP response.                     |
| `docker build -t NAME .`  | Builds a Docker image.                 | `docker build -t employee-service:1.0 .`     | Image built.                       |
| `docker ps`               | Lists running containers.              | `docker ps`                                  | Running containers.                |
| `redis-cli ping`          | Tests Redis.                           | `redis-cli ping`                             | `PONG`                             |
| `sudo rabbitmqctl status` | Checks RabbitMQ status.                | `sudo rabbitmqctl status`                    | RabbitMQ node information.         |

**Important version note:** Java 21 is a good baseline for learning modern Java and Spring Boot development. Java 11 and 17 are also worth understanding because many existing enterprise projects still use them. Always check a framework's compatibility matrix before selecting its version. In particular, don't assume that the newest Spring Boot, Kafka or Hibernate release is compatible with every older Java application.

For your Ubuntu 24.04 development environment, I recommend installing Java 21, Maven, Git and VS Code first, then adding Spring Boot, MySQL, Kafka and Redis as you reach those topics.




----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------


