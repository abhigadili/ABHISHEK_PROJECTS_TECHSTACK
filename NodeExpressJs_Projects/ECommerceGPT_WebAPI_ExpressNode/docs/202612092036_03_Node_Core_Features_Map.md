# 03 - Node.js core features: where each one is used

Every requested Node concept is used for real work somewhere in the product *and* has a safe, live demonstration under `GET /api/v1/system/*` (Swagger tag "Node.js Showcase", implemented in `src/modules/system/system.service.js`). Public demos are read-only; the ones that touch the machine (fs, child processes, workers, DNS, self-HTTP) require the `admin` role.

| Concept | Real use in the product | Live demo |
|---|---|---|
| ES Modules | whole code base (`"type": "module"`, `import`/`export`, top-level `await` in `server.js`, `import.meta.url` for paths) | `/system/commonjs-interop` |
| CommonJS interop | `src/modules/system/legacy.cjs` is loaded from ESM with `createRequire(import.meta.url)` and via dynamic `import()`; `.eslintrc.cjs`, `ecosystem.config.cjs` are CJS configs | `/system/commonjs-interop` shows named vs default export mapping, `__dirname` equivalents |
| Event loop | the architecture avoids blocking it (PDF/Excel streamed, CPU work in a worker, `setImmediate` in the event bus); lag is measured with `perf_hooks.monitorEventLoopDelay` | `/system/event-loop` runs the phase-order experiment from inside an I/O callback so the order is deterministic: `synchronous code` -> `process.nextTick` -> promise/queueMicrotask -> `setImmediate` -> `setTimeout 0` |
| async/await, Promises | every service; `Promise.all` for parallel reads (dashboard), `Promise.allSettled` for health checks and notification fan-out, `Promise.race` for timeouts | `/system/async-patterns` |
| Callbacks | `fs.readFile` callback, legacy-style API wrapped with `util.promisify` | `/system/async-patterns` |
| EventEmitter | `events/eventBus.js` (domain events), `JobScheduler`, queue workers | `/system/async-patterns` (once/on/off/error event) |
| Buffer | HMAC webhook verification compares `Buffer`s with `timingSafeEqual`; raw request body kept as a Buffer for signature checking; base64url JWT parts | `/system/buffer` |
| Streams | PDF invoice piped to the response (`PDFKit`), Excel report via `ExcelJS` streaming workbook writer, CSV export generated lazily; Multer memory pipeline | `/system/streams` (Readable -> Transform -> gzip -> Writable with `pipeline`), `/system/streams/download` (50k-row CSV, constant memory, backpressure) |
| fs | uploads (local storage driver), `.eml` mail files in `uploads/emails`, log files, migrator reading `*.sql` | `/system/fs` (callback, sync, promises, streams; temp dir cleaned up) |
| path | all file locations resolved from `import.meta.url`/`process.cwd()`; storage driver rejects path traversal | `/system/fs` |
| http | the server is `http.createServer(app)` so Socket.IO can share it; outbound webhook/delivery calls use `fetch` | `/system/http-self` (an `http.request` back to this server) |
| os | `/health` and metrics report CPU count, load, memory; `os.availableParallelism()` sizes the cluster | `/system/info` |
| process | `process.env` (validated), `SIGTERM/SIGINT` graceful shutdown, `unhandledRejection`/`uncaughtException` handlers, `process.exitCode`, `hrtime` in request timing, `process.memoryUsage()` | `/system/info`, `/system/metrics` |
| crypto | password hashing with **bcrypt** (cost 11, lockout after 5 failures for 15 min; scrypt shown in the demo), SHA-256 token hashing (refresh/reset tokens are stored hashed), HMAC-SHA256 webhook signatures, `randomUUID` request/idempotency ids, `randomBytes` tokens; AES-256-GCM only in the demo (the app stores no encrypted fields) | `/system/crypto` (hash, HMAC, random, AES-GCM, scrypt, ed25519 sign/verify) |
| cluster | `server.js` forks `CLUSTER_WORKERS` workers, restarts crashed ones, schedules cron on worker 1 only | `/system/cluster`; live-verified with 2 workers (requests answered by both pids) |
| worker_threads | `src/workers/cpu.worker.js` runs CPU-heavy work (hash cost, sales-report aggregation sample) off the main thread | `/system/worker` |
| child_process | `execFile`/`spawn` demos with a fixed allow-list (`node --version`), streamed output; no shell, no user-controlled arguments | `/system/child-process` |
| timers | cron-like jobs, reservation TTLs, retry back-off (`timers/promises.setTimeout`), `unref()` so timers never keep the process alive | `/system/timers` |
| URL | `new URL` for pagination links, redirect validation, Cloudinary URL building | `/system/url` |
| DNS | `dns.lookup` with timeout in the health "dependencies" probe | `/system/dns` |
| AbortController | request timeouts for gateway/partner HTTP calls (`AbortSignal.timeout`), cancelling retries | `/system/abort` |
| Error handling | `AppError` hierarchy, central `errorHandler`, async errors forwarded natively by Express 5, process-level fatal handlers | `/system/errors/:kind` (`sync`, `async`, `typed`) |
| Globals | `globalThis`, `structuredClone`, `queueMicrotask`, `performance`, `fetch`, `AbortController`, `TextEncoder`, `__dirname` absence in ESM | `/system/info` |
| JS concepts | closures (memoise, counter), prototypes/classes with private fields and statics, higher-order functions (compose, curry), destructuring, spread, optional chaining, generators | `/system/js-concepts` |

## Notes on the trickier ones

**Event loop ordering.** Inside an `async` function, `process.nextTick` callbacks run *after* the awaiting promise jobs, which surprises people; and `setTimeout(0)` vs `setImmediate` from the main module is non-deterministic. Both facts are why the demo starts the experiment inside an `fs.readFile` callback: from an I/O callback the check phase always comes before the next timers phase, so the printed order is stable.

**Graceful shutdown** (`server.js`): `SIGTERM` -> stop cron -> `server.close()` (stops accepting, lets in-flight requests finish) -> close Socket.IO -> stop queue workers/consumers -> flush Kafka producer -> close RabbitMQ and Redis -> `sequelize.close()` for all 13 pools -> exit; a 10-second `setTimeout(...).unref()` forces exit if anything hangs. Verified: the log ends with `shutdown complete` and the port is released.

**Cluster.** Workers share the listening socket (round-robin by the primary on Linux). Anything per-process (in-memory caches, Socket.IO rooms) must be shared through Redis; that is why Socket.IO uses the Redis adapter and rate limiting uses the Redis store.

**Worker thread vs cluster vs child process.** Worker threads: CPU-bound work sharing memory by message; cluster: more HTTP capacity; child process: run another program in isolation. The demos show one of each so the difference is concrete.

**Security of the demos.** Nothing takes user-supplied commands, paths or hosts. `child_process` only runs a fixed binary list; `fs` demo writes inside a fresh `os.tmpdir()` directory and removes it; DNS resolves a constant name; `http-self` calls only this server.
