Yes. If your goal is to **learn Jenkins locally and deploy an application into it**, the easiest approach is to run Jenkins in Docker and then create a Jenkins Pipeline that builds and runs your application.

Since you're working with Docker and .NET/Node.js, you can practice with either a **Node.js** or **.NET application**. I'll show the setup in a way that works for both.

## 1. Architecture

Your local setup will look like this:

```text
Your Machine
│
├── Docker
│   │
│   └── Jenkins Container
│       │
│       ├── Jenkins
│       ├── Pipeline
│       └── Docker CLI
│
└── Your Application
    │
    ├── Git Repository
    ├── Source Code
    ├── Jenkinsfile
    └── Dockerfile
```

The flow will be:

```text
Code
  ↓
Git
  ↓
Jenkins
  ↓
Checkout
  ↓
Build
  ↓
Test
  ↓
Create Docker Image
  ↓
Stop old container
  ↓
Start new container
  ↓
Application running locally
```

---

# 2. Install Jenkins locally using Docker

First check Docker:

```bash
docker --version
docker compose version
```

Create a directory:

```bash
mkdir jenkins-local
cd jenkins-local
```

Create:

```text
jenkins-local/
└── docker-compose.yml
```

Use:

```yaml
services:
  jenkins:
    image: jenkins/jenkins:lts
    container_name: jenkins-local
    ports:
      - "8080:8080"
      - "50000:50000"
    volumes:
      - jenkins_home:/var/jenkins_home
    restart: unless-stopped

volumes:
  jenkins_home:
```

Start Jenkins:

```bash
docker compose up -d
```

Check:

```bash
docker ps
```

You should see:

```text
jenkins-local
```

---

# 3. Open Jenkins

Open:

```text
http://localhost:8080
```

Jenkins will ask for the initial administrator password.

Get it using:

```bash
docker exec jenkins-local cat /var/jenkins_home/secrets/initialAdminPassword
```

You'll get something like:

```text
a8c7xxxxxxxxxxxxxxxxxxxx
```

Copy that into Jenkins.

Then choose:

```text
Install suggested plugins
```

Create your Jenkins admin user.

---

# 4. Important: Jenkins container vs your machine

There is an important concept here.

You have:

```text
Ubuntu/Linux
    │
    └── Docker
          │
          └── Jenkins Container
```

Jenkins itself is **inside a container**.

Therefore, if Jenkins executes:

```bash
docker build ...
```

Jenkins needs access to Docker.

For learning purposes, you can mount the host Docker socket.

Change your `docker-compose.yml`:

```yaml
services:
  jenkins:
    image: jenkins/jenkins:lts
    container_name: jenkins-local
    ports:
      - "8080:8080"
      - "50000:50000"
    volumes:
      - jenkins_home:/var/jenkins_home
      - /var/run/docker.sock:/var/run/docker.sock
    restart: unless-stopped

volumes:
  jenkins_home:
```

Then:

```bash
docker compose down
docker compose up -d
```

### Why mount `/var/run/docker.sock`?

It allows Jenkins to communicate with the Docker daemon running on your machine.

Conceptually:

```text
Jenkins Container
       │
       │ docker build
       ↓
Docker Socket
       │
       ↓
Host Docker Engine
       │
       ├── build image
       ├── stop container
       └── start container
```

**Note:** Mounting the Docker socket gives Jenkins powerful control over the host Docker daemon. It's convenient for a local learning environment, but you should not blindly use this pattern for an untrusted Jenkins setup.

---

# 5. Give Jenkins Docker access

The official Jenkins image may not have the Docker CLI installed.

Enter the container:

```bash
docker exec -it jenkins-local bash
```

Check:

```bash
docker --version
```

If Docker isn't available, you'll need to install/configure the Docker CLI in the Jenkins image rather than modifying the running container permanently.

A better learning setup is to create a custom Jenkins image.

Create:

```text
jenkins-local/
├── docker-compose.yml
└── Dockerfile
```

Dockerfile:

```dockerfile
FROM jenkins/jenkins:lts

USER root

RUN apt-get update \
    && apt-get install -y docker.io \
    && rm -rf /var/lib/apt/lists/*

USER jenkins
```

Then change Compose:

```yaml
services:
  jenkins:
    build: .
    container_name: jenkins-local
    ports:
      - "8080:8080"
      - "50000:50000"
    volumes:
      - jenkins_home:/var/jenkins_home
      - /var/run/docker.sock:/var/run/docker.sock
    restart: unless-stopped

volumes:
  jenkins_home:
```

Rebuild:

```bash
docker compose down
docker compose build
docker compose up -d
```

Verify:

```bash
docker exec jenkins-local docker --version
```

---

# 6. Create your application

For example, suppose you have:

```text
my-node-app/
├── package.json
├── server.js
├── Dockerfile
└── Jenkinsfile
```

Simple `server.js`:

```javascript
const express = require("express");

const app = express();

app.get("/", (req, res) => {
    res.send("Hello from Jenkins!");
});

app.listen(3000, () => {
    console.log("Application running on port 3000");
});
```

---

# 7. Create Dockerfile

```dockerfile
FROM node:20

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 3000

CMD ["node", "server.js"]
```

Build manually first:

```bash
docker build -t my-node-app .
```

Run:

```bash
docker run -d \
  --name my-node-app \
  -p 3000:3000 \
  my-node-app
```

Open:

```text
http://localhost:3000
```

You should see:

```text
Hello from Jenkins!
```

Stop it:

```bash
docker stop my-node-app
docker rm my-node-app
```

---

# 8. Create Jenkinsfile

Now comes the important part.

Create:

```text
Jenkinsfile
```

Example:

```groovy
pipeline {

    agent any

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build') {
            steps {
                sh 'docker build -t my-node-app:latest .'
            }
        }

        stage('Deploy') {
            steps {
                sh '''
                    docker stop my-node-app || true
                    docker rm my-node-app || true

                    docker run -d \
                        --name my-node-app \
                        -p 3000:3000 \
                        my-node-app:latest
                '''
            }
        }
    }
}
```

This is your first real CI/CD pipeline.

---

# 9. Create Jenkins Pipeline

Go to:

```text
Jenkins
  ↓
New Item
```

Enter:

```text
my-node-app
```

Select:

```text
Pipeline
```

Click:

```text
OK
```

Scroll down to:

```text
Pipeline
```

Choose:

```text
Pipeline script
```

Paste:

```groovy
pipeline {

    agent any

    stages {

        stage('Build') {
            steps {
                sh 'docker build -t my-node-app:latest .'
            }
        }

        stage('Deploy') {
            steps {
                sh '''
                    docker stop my-node-app || true
                    docker rm my-node-app || true

                    docker run -d \
                        --name my-node-app \
                        -p 3000:3000 \
                        my-node-app:latest
                '''
            }
        }
    }
}
```

Click:

```text
Save
```

Then:

```text
Build Now
```

---

# 10. Jenkins executes the pipeline

You'll see:

```text
Build #1
```

Click it:

```text
Console Output
```

You should see something similar to:

```text
[Pipeline] Start of Pipeline

[Pipeline] stage
[Pipeline] { (Build)

+ docker build -t my-node-app:latest .

Successfully built ...

[Pipeline] }

[Pipeline] stage
[Pipeline] { (Deploy)

+ docker stop my-node-app
Error: No such container

+ docker rm my-node-app

+ docker run -d --name my-node-app -p 3000:3000 my-node-app:latest

[Pipeline] }

Finished: SUCCESS
```

Now:

```text
http://localhost:3000
```

Your application is running.

---

# 11. The important concept

Notice what happened:

You didn't manually execute:

```bash
docker build
docker run
```

Instead:

```text
You
 │
 │ click "Build Now"
 ↓
Jenkins
 │
 ├── Build
 │
 ├── Test
 │
 ├── Docker Build
 │
 └── Deploy
       │
       ↓
   Docker Container
       │
       ↓
localhost:3000
```

This is the basic idea behind **CI/CD**.

---

# 12. Better Pipeline

Once the basic pipeline works, make it more realistic:

```groovy
pipeline {

    agent any

    environment {
        APP_NAME = 'my-node-app'
        IMAGE_NAME = 'my-node-app:latest'
        PORT = '3000'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'npm install'
            }
        }

        stage('Test') {
            steps {
                sh 'npm test'
            }
        }

        stage('Build Docker Image') {
            steps {
                sh "docker build -t ${IMAGE_NAME} ."
            }
        }

        stage('Deploy') {
            steps {
                sh """
                    docker stop ${APP_NAME} || true
                    docker rm ${APP_NAME} || true

                    docker run -d \
                        --name ${APP_NAME} \
                        -p ${PORT}:3000 \
                        ${IMAGE_NAME}
                """
            }
        }
    }

    post {
        success {
            echo 'Deployment successful!'
        }

        failure {
            echo 'Deployment failed!'
        }
    }
}
```

---

# 13. Connecting Jenkins to GitHub

The next step is to stop manually copying code to your machine.

Your project becomes:

```text
GitHub
   │
   │ git push
   ↓
Jenkins
   │
   ├── Checkout
   ├── Build
   ├── Test
   ├── Docker Build
   └── Deploy
```

Your repository:

```text
my-node-app/
│
├── package.json
├── server.js
├── Dockerfile
└── Jenkinsfile
```

Jenkins Pipeline:

```groovy
pipeline {

    agent any

    stages {

        stage('Checkout') {
            steps {
                git 'https://github.com/YOUR_USERNAME/my-node-app.git'
            }
        }

        stage('Build') {
            steps {
                sh 'docker build -t my-node-app:latest .'
            }
        }

        stage('Deploy') {
            steps {
                sh '''
                    docker stop my-node-app || true
                    docker rm my-node-app || true
                    docker run -d \
                      --name my-node-app \
                      -p 3000:3000 \
                      my-node-app:latest
                '''
            }
        }
    }
}
```

Then Jenkins can automatically build whenever you push code.

---

## 14. For your .NET application

The exact same concept works for ASP.NET Core.

For example:

```text
.NET Application
       ↓
GitHub
       ↓
Jenkins
       ↓
dotnet restore
       ↓
dotnet build
       ↓
dotnet test
       ↓
docker build
       ↓
docker run
       ↓
ASP.NET Core
       ↓
localhost:5000
```

Your Dockerfile could be:

```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build

WORKDIR /src

COPY . .

RUN dotnet restore

RUN dotnet publish \
    -c Release \
    -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:8.0

WORKDIR /app

COPY --from=build /app/publish .

EXPOSE 8080

ENTRYPOINT ["dotnet", "MyApp.dll"]
```

And Jenkins would run:

```groovy
stage('Restore') {
    steps {
        sh 'dotnet restore'
    }
}

stage('Build') {
    steps {
        sh 'dotnet build --no-restore'
    }
}

stage('Test') {
    steps {
        sh 'dotnet test --no-build'
    }
}

stage('Docker Build') {
    steps {
        sh 'docker build -t my-dotnet-app:latest .'
    }
}

stage('Deploy') {
    steps {
        sh '''
            docker stop my-dotnet-app || true
            docker rm my-dotnet-app || true

            docker run -d \
                --name my-dotnet-app \
                -p 5000:8080 \
                my-dotnet-app:latest
        '''
    }
}
```

Then:

```text
http://localhost:5000
```

---

## What I recommend you learn next

Since you're trying to learn Jenkins properly rather than just get Jenkins running, follow this progression:

```text
1. Jenkins Installation
        ↓
2. Jenkins Freestyle Job
        ↓
3. Jenkins Pipeline
        ↓
4. Jenkinsfile
        ↓
5. Git/GitHub Integration
        ↓
6. Webhooks
        ↓
7. Build + Test
        ↓
8. Docker Build
        ↓
9. Docker Deployment
        ↓
10. Jenkins Credentials
        ↓
11. Environment Variables
        ↓
12. Parameters
        ↓
13. Shared Libraries
        ↓
14. Multibranch Pipeline
        ↓
15. Jenkins Agents
        ↓
16. Docker Agents
        ↓
17. CI/CD
        ↓
18. SonarQube
        ↓
19. Artifact Repositories
        ↓
20. Kubernetes Deployment
        ↓
21. Azure DevOps/Azure integration
        ↓
22. AWS integration
```

For your stack, a particularly useful hands-on project would be **React/Angular → .NET Web API → MySQL/PostgreSQL → Docker → Jenkins**, where Jenkins automatically builds, tests, creates Docker images, and deploys the frontend and backend locally.

