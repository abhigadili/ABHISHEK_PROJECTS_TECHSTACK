#!/usr/bin/env bash
# Developer helper: (re)creates the InitialCreate EF Core migration of a service. Usage: scripts/add-migrations.sh Order [MigrationName]
. "$(dirname "$0")/_common.sh"
svc="$1"; name="${2:-InitialCreate}"
cd "$(svc_dir "$svc")" && dotnet ef migrations add "$name" -o Migrations
