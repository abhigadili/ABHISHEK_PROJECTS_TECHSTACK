#!/bin/bash

set -e

# ---------- CONFIG ----------
CLUSTER_NAME="RCX-Dev7-QA-style-guide-Blue-StyleGuide-1H31OBT4UQHJV-Cluster-UKMGYSN2WDN5-StyleGuide-GIHyNnwsq13q"
SERVICE_NAME="RCX-Dev7-QA-style-guide-Blue-StyleGuide-1H31OBT4UQHJV-EC2-1PSU237KOBF3M-styleguideService-OhURFC7z9rzu"
IMAGE_URI="$1"
AWS_REGION="ap-southeast-1"
CONTAINER_TO_UPDATE="STYLEGuide"
# ----------------------------

echo "[INFO] Verifying ECS service state..."

SERVICE_INFO=$(aws ecs describe-services \
  --cluster "$CLUSTER_NAME" \
  --services "$SERVICE_NAME" \
  --region "$AWS_REGION" \
  --output json)

SERVICE_STATUS=$(echo "$SERVICE_INFO" | jq -r '.services[0].status')
DESIRED_COUNT=$(echo "$SERVICE_INFO" | jq -r '.services[0].desiredCount')
RUNNING_COUNT=$(echo "$SERVICE_INFO" | jq -r '.services[0].runningCount')

if [[ "$SERVICE_STATUS" != "ACTIVE" || "$DESIRED_COUNT" == "0" || "$RUNNING_COUNT" == "0" ]]; then
  echo "⚠️ ECS service is not in a runnable state (status=$SERVICE_STATUS, desired=$DESIRED_COUNT, running=$RUNNING_COUNT). Skipping deployment."
  exit 0
fi

echo "[✅] ECS service is ACTIVE with $RUNNING_COUNT running task(s). Proceeding with deployment."

# ---------- GET TASK DEF ----------
echo "[INFO] Fetching current task definition ARN..."
TASK_DEF_ARN=$(echo "$SERVICE_INFO" | jq -r '.services[0].taskDefinition')

echo "[INFO] Downloading full task definition JSON..."
aws ecs describe-task-definition \
  --task-definition "$TASK_DEF_ARN" \
  --region "$AWS_REGION" \
  --output json > full-task-def.json

FAMILY=$(jq -r '.taskDefinition.family' full-task-def.json)
if [[ -z "$FAMILY" || "$FAMILY" == "null" ]]; then
  echo "❌ FAMILY name missing in task definition. Cannot proceed."
  exit 1
fi

echo "[INFO] Task Definition Family: $FAMILY"
echo "[INFO] Updating container image for '$CONTAINER_TO_UPDATE' to: $IMAGE_URI"

# ---------- BUILD UPDATED TASK DEF ----------
jq --arg image "$IMAGE_URI" --arg family "$FAMILY" --arg container "$CONTAINER_TO_UPDATE" '
.taskDefinition
| {
    family: $family,
    taskRoleArn,
    executionRoleArn,
    networkMode,
    containerDefinitions: (
      .containerDefinitions | map(
        if .name == $container then
          .image = $image
        else
          .
        end
      )
    ),
    volumes,
    placementConstraints,
    requiresCompatibilities,
    cpu,
    memory,
    tags,
    pidMode,
    ipcMode,
    proxyConfiguration,
    inferenceAccelerators
  }
| with_entries(select(.value != null))
' full-task-def.json > new-task-def.json

# ---------- REGISTER AND UPDATE ----------
echo "[INFO] Registering new task definition..."
NEW_TASK_DEF_ARN=$(aws ecs register-task-definition \
  --cli-input-json file://new-task-def.json \
  --region "$AWS_REGION" \
  --query "taskDefinition.taskDefinitionArn" \
  --output text)

echo "[INFO] New Task Definition: $NEW_TASK_DEF_ARN"

echo "[INFO] Updating ECS service to use new task definition..."
aws ecs update-service \
  --cluster "$CLUSTER_NAME" \
  --service "$SERVICE_NAME" \
  --task-definition "$NEW_TASK_DEF_ARN" \
  --region "$AWS_REGION"

echo "[✅] Deployment complete — ECS service is now using: $NEW_TASK_DEF_ARN"

