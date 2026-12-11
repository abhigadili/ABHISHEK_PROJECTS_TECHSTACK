# Gotchas and troubleshooting

## Environment

| Problem | Cause | Fix |
|---|---|---|
| `Access denied for user 'abhig'` / services crash at start | `.env.local` missing or wrong; the literal `${MYSQL_USER}` ends up in the connection string | create `.env.local` from `.env.example`; services must be started from inside the project tree (the loader walks upwards from the working directory) |
| "address already in use" / old code answering | a stale `dotnet` process owns the port | `scripts/stop-all.sh` (PID files **and** listening ports); never `pkill -f` |
| Kafka CLI `Timed out waiting for a node assignment` | broker advertises `localhost:26092`, unreachable from inside the container | in-container tools use the extra `TOOLS` listener on `localhost:29092` (already in compose) |
| Kafka/RabbitMQ CLI calls take 10-40 s | a JVM / Erlang node starts per call | patience; `verify-infra.sh` batches them |
| Services start but nothing flows between them | brokers not up yet, or ports differ from `appsettings` | `scripts/start-infra.sh` first; check `logs/<Service>.log` for connection warnings (outbox rows stay pending and are retried) |
| Recreated the Kafka container → topics empty | no volume by design | restart services (they re-create topics and re-join groups) |
| `dotnet ef` fails with "No DbContext" | wrong folder | run from the service folder or use `scripts/add-migrations.sh <Service>` |
| First start is slow | migrations + seeding of 10 databases | wait for `OK` lines |

## Code-level traps (all hit during development)

1. **Handlers must not call `SaveChanges`** in the inbox pipeline (the router saves once with the inbox row). Exception: Inventory reserve commits inside its distributed lock so the lock covers the write.
2. **Enqueue in the same transaction** as the state change; never publish to a broker directly from a handler.
3. **Dapper + MySQL**: `SUM/COUNT` return `decimal/long`; map to classes with settable properties, not positional records. Column casing: use `ToCamel()` for JSON.
4. **Soft delete + unique indexes**: a soft-deleted row still occupies the unique key; either hard-delete disposable rows or revive with `IgnoreQueryFilters()`.
5. **Owned types** share the owner's row; deleting the owner softly must not delete the owned entry.
6. **Cache headers**: anything that is invalidated server-side must not be `Cache-Control: public` while `AddResponseCaching` is on.
7. **Minimal hosting reads config early**: in tests, inject settings via environment variables, not `ConfigureAppConfiguration`.
8. **YARP**: policy name `anonymous` and `default` are reserved; `/api/v1/internal/**` is intentionally unrouted.
9. **OpenIddict**: access-token encryption is off so other services can validate with JWKS; the signing key file must persist, otherwise tokens die with the process.
10. **RabbitMQ.Client 7** is fully async (`IChannel`, `BasicPublishAsync`); publisher confirms are tracked per channel.
11. **Payment demo tokens** (`tok_ok`, `tok_decline`, `tok_flaky`) are intentionally accepted by the simulator — remove them for any real gateway.
12. **MediatR pipeline order** is registration order: Validation → Logging → Caching; caching applies only to `ICacheableQuery`.
13. **Resilience**: the HTTP pipeline is timeout 15 s → retry (3×, exponential + jitter) → circuit breaker (50 % failures over ≥ 4 calls in 30 s opens it for 15 s). Retries happen on connection errors and on 5xx **GET** responses only — never on POST. So right after restarting a dependency the first calls can still be 503 until the break ends.
14. **Clock/timezone**: all timestamps are UTC.

## Quick diagnostics

```bash
for p in 26080 26101 26102 26103 26104 26105 26106 26107 26108 26109 26110; do printf "%s " $p; curl -s -o /dev/null -w "%{http_code}\n" localhost:$p/health; done
tail -n 50 logs/Order.log
docker ps --format '{{.Names}} {{.Status}}'
mysql -uabhig -p'Pass@123' -h127.0.0.1 -e "show databases like 'ecom%'"
scripts/verify-infra.sh
```

## Cleaning up

`scripts/stop-all.sh`, `scripts/stop-infra.sh` (add `-v` to delete broker volumes), delete `logs/` and `.run/`. Leftover databases from verification: `ecom_test_catalog` (integration tests) and `scratch_ecom_*` (restore dry run) — drop them manually if you do not want them.
