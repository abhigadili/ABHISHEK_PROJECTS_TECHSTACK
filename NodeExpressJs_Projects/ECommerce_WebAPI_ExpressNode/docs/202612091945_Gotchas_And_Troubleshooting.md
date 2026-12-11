# Gotchas and Troubleshooting

## Lessons that cost time (and the fix)
| Symptom | Cause | Fix / rule |
|---|---|---|
| `Argument of type 'string \| string[]'` on `req.params` | Express 5 types params as `string \| string[]` | the DSL's `Req` type narrows them; use `req.params.id` through `ApiRouter` |
| Consumers miss events published before they joined | Kafka topics are auto-created and consumers started later | consumers use `fromBeginning: true`; inbox makes replays harmless |
| e2e "product detail + ETag" crashed in Python | proxies lower-case header names; the .NET-derived test looks up `ETag` | gateway re-sets canonical `ETag`, `Location`, `Retry-After` |
| `ERR_HTTP_HEADERS_SENT` in the gateway | `fixRequestBody` writes the body, then a header was set | set headers first, then call `fixRequestBody` |
| 422 "Unsupported coupon type" for WELCOME10 | I invented type names; .NET uses `percentage`, `fixed`, `tiered`, `bogo` | strategies keyed by the .NET names (`percent`/`flat` accepted as aliases on create) |
| Elasticsearch fields missing in Kibana | first template assumed a `fields.*` object; our docs are flat | dynamic template maps every string to keyword |
| `stop-all.sh` left services running | PID check compared the command line with the project path, but services run with relative `dist/index.js` | identify ours by `/proc/<pid>/cwd` + `dist/index.js`, by PID file then by port. **Never `pkill -f`** |
| `start-all.sh` hangs an automated shell | children inherit the caller's pipes | `bash scripts/start-all.sh > logs/start.out 2>&1 < /dev/null` |
| `start-infra.sh` times out at Kafka | probing `kafka-topics.sh` inside the container (advertised listener is `localhost:23092`) | probe the host port 23092 |
| Login suddenly returns 429 | gateway login limiter: 60/min/IP; `e2e-extra.mjs` does ~70 logins | wait a minute between runs, or use `--no-ratelimit` |
| Grafana shows no provisioned dashboard | provisioning files were added after the container was created | `docker restart ecomjs-grafana` |
| Kibana screenshot has a "Your data is not secure" toast | security is intentionally off for the local log stack | `screenshots.mjs` clicks Dismiss |
| Order stays `Pending` | a downstream consumer or broker is down | check `logs/order.log` for `saga` lines; the watchdog cancels it after `SAGA_TIMEOUT_SECONDS` (90) and releases stock |
| Cart says item unavailable but stock exists | Inventory gRPC not reachable (:23204) | cart degrades to "no stock hint"; check inventory log |
| Revenue differs from "all orders" | revenue counts only Confirmed/Shipped/Delivered/PartiallyReturned/Returned, same as .NET | by design |
| Node 20.11 only | newest ESLint/Vite majors need newer Node | versions are pinned (TypeScript 5.5, ESLint 8, jose 5, multer 2) |

## Deviations from the brief
* **Redis is a Docker container**, not a native install, by the user's decision (the other brokers are containers anyway).
* `DROP DATABASE` is blocked in this tool sandbox, so ten temporary `ecomjs_restore_check_*` databases (and `ecomjs_test_order`) remain; see the Database Guide for the drop commands.
* E-mail sending and external IdPs are simulated; payment provider is a deterministic mock (as in the .NET project).

## Quick diagnostics
```bash
curl -s localhost:23080/api/v1/gateway/info | python3 -m json.tool   # which service is Down
tail -n 50 logs/order.log                                          # JSON lines; grep '"outcome":"failure"'
docker ps --format '{{.Names}} {{.Status}}' | grep ecomjs          # infra containers
docker exec ecomjs-rabbitmq rabbitmqctl list_queues name messages  # stuck commands / DLQs
ss -ltnp | grep -E ':23(0|1|2)[0-9]{2}'                            # who owns the ports
```
Port busy: `start-all.sh` refuses to start a service whose port is taken; stop the owner with `scripts/stop-all.sh` or `scripts/restart-service.sh <name>`.
Reset to a clean state: stop everything, drop/recreate the `ecomjs_*` databases yourself, `docker compose -f infra/docker-compose.yml down -v`, then follow the Run From Scratch guide.
