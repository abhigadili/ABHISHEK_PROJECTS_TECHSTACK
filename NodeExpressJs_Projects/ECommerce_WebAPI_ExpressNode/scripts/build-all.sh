#!/usr/bin/env bash
. "$(dirname "$0")/_common.sh"; cd "$ROOT"; npx tsc -b --pretty false && echo "All workspaces built."
