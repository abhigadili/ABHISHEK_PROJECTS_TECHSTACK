# DevOps Documentation — Progress Tracker

Source spec: `claude-prompts/promptdo-19082025.md` (37-part end-to-end DevOps guide)
Output folder: `claude-responses/Devops/`
Mode: Main agent, sequential, one part per turn. Say **CONTINUE** to generate the next part.

## Status

| Part | Title | Status | File |
|---|---|---|---|
| 1 | DevOps Fundamentals | ✅ Done | `202609031446_part01-devops-fundamentals.md` |
| 2 | Complete DevOps Lifecycle | ✅ Done | `202609031452_part02-devops-lifecycle.md` |
| 3 | Git and Source Control | ✅ Done | `202609031503_part03-git-source-control.md` |
| 4 | Linux for DevOps | ✅ Done | `202609031507_part04-linux-for-devops.md` |
| 5 | Docker from Zero to Advanced | ✅ Done | `202609031547_part05-docker-zero-to-advanced.md` |
| 6 | Dockerize a Real React Application | ✅ Done | `202609031552_part06-dockerize-react-app.md` |
| 7 | Dockerize a Real Node.js Application | ✅ Done | `202609031605_part07-dockerize-nodejs-app.md` |
| 8 | Multiple React + Node.js Applications | ✅ Done | `202609031627_part08-multiple-applications.md` |
| 9 | Jenkins from Zero | ✅ Done | `202609031629_part09-jenkins-from-zero.md` |
| 10 | Local Jenkins Setup | ✅ Done | `202609031632_part10-local-jenkins-setup.md` |
| 11 | First Local CI Pipeline for React | ✅ Done | `202609031634_part11-react-ci-pipeline.md` |
| 12 | Local CI/CD Pipeline | ✅ Done | `202609031638_part12-local-cicd-pipeline.md` |
| 13 | Jenkins CI/CD for Multiple Applications | ✅ Done | `202609031704_part13-jenkins-multiple-applications.md` |
| 14 | Jenkins Shared Libraries | ✅ Done | `202609031707_part14-jenkins-shared-libraries.md` |
| 15 | CI/CD Security | ✅ Done | `202609031725_part15-cicd-security.md` |
| 16 | Artifacts and Container Registries | ✅ Done | `202609031727_part16-artifacts-registries.md` |
| 17 | Kubernetes from Zero | ✅ Done | `202609181439_part17-kubernetes-from-zero.md` |
| 18 | Local Kubernetes | ✅ Done | `202609181447_part18-local-kubernetes.md` |
| 19 | Kubernetes CI/CD | ✅ Done | `202609181536_part19-kubernetes-cicd.md` |
| 20 | Kubernetes Production Concepts | ✅ Done | `202609181537_part20-kubernetes-production-concepts.md` |
| 21 | Helm | ✅ Done | `202609181541_part21-helm.md` |
| 22 | Azure DevOps | ✅ Done | `202609231158_part22-azure-devops.md` |
| 23 | Azure Pipelines | ⏭ Next | — |
| 24 | AWS DevOps | Pending | — |
| 25 | Jenkins vs Azure DevOps vs AWS | Pending | — |
| 26 | Complete Real-World Architecture | Pending | — |
| 27 | Observability | Pending | — |
| 28 | CI/CD Failure Scenarios | Pending | — |
| 29 | Complete Local Project | Pending | — |
| 30 | Exact End-to-End Execution | Pending | — |
| 31 | CI/CD Visual Explanations | Pending | — |
| 32 | What Happens Internally | Pending | — |
| 33 | Environment Strategy | Pending | — |
| 34 | Database CI/CD | Pending | — |
| 35 | DevOps Best Practices | Pending | — |
| 36 | DevOps Interview Knowledge | Pending | — |
| 37 | Final Cheat Sheets | Pending | — |

## Fixed conventions to keep consistent across all parts

- **Frontend apps:** `react-portal`, `react-admin`, `react-dashboard` (React + Vite + TypeScript)
- **Backend services:** `node-auth-service`, `node-user-service`, `node-product-service`, `node-order-service`
- **OS assumed:** Ubuntu/Linux for all local setup steps
- **Local Docker registry:** `localhost:5000`
- **Jenkins:** local install on Ubuntu, default port `8080`
- **Local Kubernetes tool:** Kind, cluster name `devops-local` (3 nodes: 1 control-plane + 2 workers), decided in Part 18
- **Local K8s namespace for the demo stack:** `devops-demo`
- **Local registry ↔ Kind bridge:** `registry` container joined to the `kind` Docker network + per-node containerd `hosts.toml` mirror (Part 18, Section 6)
- **Ingress Controller:** ingress-nginx, `ingressClassName: nginx`, host ports 80/443 mapped via Kind `extraPortMappings`
- **Helm (Part 21):** one generic reusable chart at `charts/app/`, installed as 3 independent releases (`react-portal`, `node-auth-service`, `node-user-service`), each with its own `values-<app>.yaml`; CI/CD deploy stage uses `helm upgrade --install ... --set image.tag=... --atomic`
- **Doc file naming:** `YYYYMMDDHHmm_partNN-title.md` inside `claude-responses/Devops/`
- **Azure (Part 22):** resource group `devops-demo-rg`; ACR name placeholder `<UNIQUE_ACR_NAME>` (`<acr-name>.azurecr.io`); AKS cluster `devops-demo-aks`, namespace stays `devops-demo`; VNet `devops-demo-vnet` (`10.0.0.0/16`, subnets `aks-subnet` 10.0.1.0/24 and `appgw-subnet` 10.0.2.0/24), NSG `devops-demo-nsg`; Key Vault `devops-demo-kv`; Log Analytics workspace `devops-demo-logs`, App Insights `devops-demo-insights`; App Service plan `devops-demo-plan`; Azure DevOps org/project `dev.azure.com/<org>/devops-demo`; VM `devops-demo-jenkins-vm`; Application Gateway `devops-demo-appgw`. Image tags keep the `<sha>` short-SHA convention from Part 16.

## How to resume this task in a new session

1. Read this tracker file to see the last "✅ Done" row and the "⏭ Next" row.
2. Read the corresponding part(s) already written to keep naming/ports/structure identical.
3. Continue from the "⏭ Next" part — do not restart from Part 1.
