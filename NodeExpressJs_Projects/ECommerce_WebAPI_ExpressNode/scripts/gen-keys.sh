#!/usr/bin/env bash
# Generates the RS256 signing key pair used by the Identity service (git-ignored keys/ folder). Idempotent.
. "$(dirname "$0")/_common.sh"
mkdir -p "$ROOT/keys"
if [ -f "$ROOT/keys/private.pem" ]; then echo "keys already exist (keys/private.pem)"; exit 0; fi
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out "$ROOT/keys/private.pem" 2>/dev/null
openssl rsa -in "$ROOT/keys/private.pem" -pubout -out "$ROOT/keys/public.pem" 2>/dev/null
chmod 600 "$ROOT/keys/private.pem"; echo "generated keys/private.pem + keys/public.pem"
