# 11 - Gotchas and troubleshooting

## Bugs the live end-to-end run caught (and the lesson)

| Symptom | Cause | Fix / lesson |
|---|---|---|
| Every notification silently failed | `users` has `firstName`/`lastName`, code selected `name` | selected columns must match the model; DTO builds the display name |
| `COUNT(*) AS out` syntax error | reserved word | alias `soldout`; same for `repeat` |
| Analytics projector SQL error near `:views` | Sequelize replacement directly after `+` with no space | write ` + :views`, avoid names that prefix each other |
| `this.products is not a function` | a constructor property shadowed a method of the same name | name dependencies differently from methods |
| `ONLY_FULL_GROUP_BY` rejection | selected a non-grouped column | split into two aggregate queries |
| `Object.groupBy` undefined | Node 20 lacks it (Node 21+) | `reduce` |
| Event-loop demo printed the wrong order | `nextTick` vs promise ordering depends on being inside async code | run the experiment inside an I/O callback |
| Stored procedure OUT value was null | session variable lost across pooled connections | wrap CALL + SELECT in one transaction |
| Guest cart created a new cart on every view | `view()` re-resolved the cart | resolve once, then `#present(cart)` |
| Duplicate review blocked a re-review | unique(product,user) vs soft delete | restore the deleted row |
| `hasPurchased` 500 | include with a non-existent alias | include without alias |
| OpenAPI showed `/api/v1/v2/...` | v2 mounted under the v1 server URL | path-level `servers` override |
| `GET` query validation crashed | `req.query` is read-only in Express 5 | `Object.defineProperty(req, 'query', ...)` |
| Seed failed on duplicate SKU/barcode | variant suffix not unique | full colour name in suffix; deterministic barcode |
| Login tests hit 429 | shared Redis rate-limit counters across runs | clear `rl:*` keys; use a higher limit for tests |

## Operational problems

| Problem | Check |
|---|---|
| Boot exits with env errors | message lists every invalid variable (zod); secrets must be >= 32 chars |
| `ER_ACCESS_DENIED` / cannot create DB | MySQL user lacks privileges on `ecommerce_gpt_%`; the repo never drops databases |
| `ECONNREFUSED :24379/:24672/:24092` | `scripts/infra.sh status`; or set the `*_ENABLED=false` flag to run degraded |
| Kafka consumer idle | broker `KAFKA_ADVERTISED_LISTENERS` must be reachable from the app (`localhost:24092` for native app) |
| 429 on login while testing | `redis-cli --scan --pattern 'rl:*'` then delete; or raise `LOGIN_RATE_LIMIT_PER_MINUTE` |
| Stock stuck "reserved" | `release-expired-reservations` job runs on a short cron (no manual endpoint; call `inventoryService.expireReservations()` from a script) |
| Checkout returns 402 | the payment token; try `tok_ok`. `tok_flaky` needs 3 attempts (retry is automatic) |
| Port already in use | `ss -ltnp | grep 24080`; stop via `scripts/stop.sh` (never `pkill -f`) |
| Swagger "Try it out" hits wrong URL | open `/docs` from the same origin as `PUBLIC_URL` |
| Emails not arriving | SMTP not configured: look in `uploads/emails/*.eml` |
| Socket not connecting | token expired (15 min) or missing; reconnect with a fresh access token |

## Debug tips

Every response carries `requestId`; grep `logs/api.out` or `logs/*.log` for it to see the request line, SQL errors and downstream events. Set `LOG_LEVEL=debug` for SQL and event traces. The error handler logs Sequelize `parent.sqlMessage` details for 500s.
