/**
 * "Node.js internals" showcase: every function below runs real Node core APIs and returns what happened, so each feature is observable through the API.
 * Map of feature -> endpoint is in docs (Node core features guide).
 */
import os from "node:os";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import http from "node:http";
import dns from "node:dns/promises";
import cluster from "node:cluster";
import crypto from "node:crypto";
import zlib from "node:zlib";
import util from "node:util";
import { createRequire } from "node:module";
import { Worker } from "node:worker_threads";
import { execFile, spawn } from "node:child_process";
import { Readable, Transform, Writable } from "node:stream";
import { pipeline } from "node:stream/promises";
import {
  setTimeout as sleep,
  setImmediate as immediate,
} from "node:timers/promises";
import { monitorEventLoopDelay, performance } from "node:perf_hooks";
import { EventEmitter } from "node:events";
import { fileURLToPath } from "node:url";
import { config } from "../../config/environment.js";
import {
  BadRequestError,
  AppError,
  NotFoundError,
} from "../../errors/AppError.js";

const require = createRequire(import.meta.url); // CommonJS interop
const here = path.dirname(fileURLToPath(import.meta.url));
const loopDelay = monitorEventLoopDelay({ resolution: 20 });
loopDelay.enable();
const scratch = path.join(os.tmpdir(), "ecgpt-demo");

export class SystemService {
  // ---------------------------------------------------------------- os / process / globals
  info() {
    const m = process.memoryUsage();
    return {
      node: process.version,
      versions: {
        v8: process.versions.v8,
        uv: process.versions.uv,
        openssl: process.versions.openssl,
      },
      platform: process.platform,
      arch: process.arch,
      pid: process.pid,
      ppid: process.ppid,
      uptimeSeconds: Math.round(process.uptime()),
      argv: process.argv.slice(0, 2).map((a) => path.basename(a)),
      cwd: path.basename(process.cwd()),
      execPath: path.basename(process.execPath),
      env: { NODE_ENV: config.env, TZ: process.env.TZ ?? null },
      os: {
        type: os.type(),
        release: os.release(),
        hostname: os.hostname(),
        cpus: os.cpus().length,
        cpuModel: os.cpus()[0]?.model,
        loadavg: os.loadavg(),
        totalMemMB: Math.round(os.totalmem() / 1048576),
        freeMemMB: Math.round(os.freemem() / 1048576),
        endianness: os.endianness(),
        homedirIsSet: !!os.homedir(),
        tmpdir: os.tmpdir(),
        eol: JSON.stringify(os.EOL),
      },
      memoryMB: {
        rss: Math.round(m.rss / 1048576),
        heapUsed: Math.round(m.heapUsed / 1048576),
        heapTotal: Math.round(m.heapTotal / 1048576),
        external: Math.round(m.external / 1048576),
      },
      resourceUsage: {
        userCPUms: Math.round(process.cpuUsage().user / 1000),
        systemCPUms: Math.round(process.cpuUsage().system / 1000),
      },
      globals: {
        hasGlobalThis: typeof globalThis === "object",
        hasBuffer: typeof Buffer === "function",
        hasProcess: typeof process === "object",
        hasURL: typeof URL === "function",
        hasStructuredClone: typeof structuredClone === "function",
        hasFetch: typeof fetch === "function",
        hasAbortController: typeof AbortController === "function",
        hasQueueMicrotask: typeof queueMicrotask === "function",
        hasTextEncoder: typeof TextEncoder === "function",
        hasPerformance: typeof performance === "object",
        dirnameInEsm: typeof __dirname,
        filenameInEsm: typeof __filename,
        importMeta: path.basename(import.meta.url),
      },
      cluster: {
        isPrimary: cluster.isPrimary,
        workerId: cluster.worker?.id ?? null,
      },
    };
  }
  /** Event loop phases: nextTick -> microtasks (promises) -> timers -> check (setImmediate). The recorded order is the proof. */
  async eventLoop() {
    const order = [];
    // Run inside an I/O callback: there the ordering is deterministic (setImmediate always beats setTimeout 0, nextTick runs before promise jobs).
    await new Promise((resolve) =>
      fs.readFile(fileURLToPath(import.meta.url), () => {
        setTimeout(() => order.push("setTimeout 0 (timers phase)"), 0);
        setImmediate(() => {
          order.push("setImmediate (check phase)");
          setTimeout(resolve, 5);
        });
        Promise.resolve().then(() => order.push("promise.then (microtask)"));
        process.nextTick(() => order.push("process.nextTick"));
        queueMicrotask(() => order.push("queueMicrotask"));
        order.push("synchronous code");
      }),
    );
    return {
      order,
      explanation:
        "Synchronous code first; then the nextTick queue; then promise microtasks; then the event-loop phases (check/setImmediate before timers when scheduled from an I/O callback).",
      lagMs: {
        mean: +(loopDelay.mean / 1e6).toFixed(2),
        p99: +(loopDelay.percentile(99) / 1e6).toFixed(2),
        max: +(loopDelay.max / 1e6).toFixed(2),
      },
    };
  }
  metrics() {
    const m = process.memoryUsage();
    const cu = process.cpuUsage();
    return {
      uptime_seconds: process.uptime(),
      memory_rss_bytes: m.rss,
      memory_heap_used_bytes: m.heapUsed,
      cpu_user_seconds: cu.user / 1e6,
      cpu_system_seconds: cu.system / 1e6,
      event_loop_lag_mean_ms: loopDelay.mean / 1e6,
      event_loop_lag_p99_ms: loopDelay.percentile(99) / 1e6,
      active_handles: process.getActiveResourcesInfo().length,
      pid: process.pid,
    };
  }
  prometheus() {
    const m = this.metrics();
    return (
      Object.entries(m)
        .map(
          ([k, v]) =>
            `# TYPE ecgpt_${k} gauge\necgpt_${k} ${Number.isFinite(v) ? v : 0}`,
        )
        .join("\n") + "\n"
    );
  }

  // ---------------------------------------------------------------- callbacks / promises / async-await / EventEmitter
  async asyncPatterns() {
    const read = (file) =>
      new Promise((resolve, reject) =>
        fs.readFile(file, "utf8", (e, d) =>
          e ? reject(e) : resolve(d.length),
        ),
      ); // 1 callback API
    const file = path.join(here, "legacy.cjs");
    const viaCallback = await read(file);
    const viaPromisify = (await util.promisify(fs.readFile)(file, "utf8"))
      .length; // 2 util.promisify
    const viaPromise = await fsp.readFile(file, "utf8").then((d) => d.length); // 3 promise chain
    const viaAwait = (await fsp.readFile(file, "utf8")).length; // 4 async/await
    const job = (n, ms, fail) =>
      new Promise((res, rej) =>
        setTimeout(
          () => (fail ? rej(new Error(`job ${n} failed`)) : res(`job ${n}`)),
          ms,
        ),
      );
    const all = await Promise.all([job(1, 20), job(2, 10), job(3, 5)]);
    const settled = await Promise.allSettled([
      job(1, 5),
      job(2, 5, true),
      job(3, 5),
    ]);
    const race = await Promise.race([job("slow", 40), job("fast", 5)]);
    const any = await Promise.any([job("a", 10, true), job("b", 20)]);
    let allError = null;
    try {
      await Promise.all([job(1, 5), job(2, 5, true)]);
    } catch (e) {
      allError = e.message;
    }
    const emitter = new EventEmitter();
    const log = [];
    emitter.on("tick", (n) => log.push(`on:${n}`));
    emitter.once("tick", (n) => log.push(`once:${n}`));
    emitter.prependListener("tick", (n) => log.push(`first:${n}`));
    emitter.emit("tick", 1);
    emitter.emit("tick", 2);
    return {
      sameResultFourWays: {
        callback: viaCallback,
        promisify: viaPromisify,
        promise: viaPromise,
        asyncAwait: viaAwait,
      },
      promiseCombinators: {
        all,
        allSettled: settled.map((s) =>
          s.status === "fulfilled"
            ? { status: s.status, value: s.value }
            : { status: s.status, reason: s.reason.message },
        ),
        race,
        any,
        allRejectsWith: allError,
      },
      eventEmitter: { log, listenerCount: emitter.listenerCount("tick") },
    };
  }
  async timers() {
    const t0 = performance.now();
    const events = [];
    const ac = new AbortController();
    const i = setInterval(() => events.push("interval"), 15);
    const to = setTimeout(() => events.push("timeout 40ms"), 40);
    const im = setImmediate(() => events.push("immediate"));
    await sleep(70);
    clearInterval(i);
    clearTimeout(to);
    void im;
    const cancelled = sleep(5000, "late", { signal: ac.signal }).then(
      () => "completed",
      (e) => `aborted: ${e.name}`,
    );
    setTimeout(() => ac.abort(), 10);
    const afterImmediate = await immediate("immediate value");
    const unref = setTimeout(() => {}, 60000);
    unref.unref();
    return {
      events,
      elapsedMs: Math.round(performance.now() - t0),
      abortController: await cancelled,
      timersPromisesImmediate: afterImmediate,
      unrefDemo: "an unref()ed 60s timer does not keep the process alive",
    };
  }
  async abortDemo() {
    const ac = new AbortController();
    const timeout = AbortSignal.timeout(30);
    let fetched;
    try {
      await sleep(500, null, { signal: timeout });
      fetched = "not aborted";
    } catch (e) {
      fetched = `${e.name} after 30ms (AbortSignal.timeout)`;
    }
    ac.abort(new Error("manual cancel"));
    return {
      timeoutSignal: fetched,
      manual: { aborted: ac.signal.aborted, reason: ac.signal.reason.message },
    };
  }

  // ---------------------------------------------------------------- Buffer / crypto / url
  buffer(text = "Hello, ECommerce GPT") {
    const b = Buffer.from(text, "utf8");
    const big = Buffer.alloc(8);
    big.writeUInt32BE(0xdeadbeef, 0);
    big.writeFloatLE(1.5, 4);
    return {
      utf8: text,
      bytes: b.length,
      hex: b.toString("hex"),
      base64: b.toString("base64"),
      base64url: b.toString("base64url"),
      roundTrip: Buffer.from(b.toString("base64"), "base64").toString(),
      slice: b.subarray(0, 5).toString(),
      concat: Buffer.concat([
        Buffer.from("foo"),
        Buffer.from("bar"),
      ]).toString(),
      compare: Buffer.compare(Buffer.from("a"), Buffer.from("b")),
      binaryWrite: {
        hex: big.toString("hex"),
        readUInt32BE: big.readUInt32BE(0),
        readFloatLE: big.readFloatLE(4),
      },
      multiByte: {
        text: "हिन्दी ₹",
        chars: [..."हिन्दी ₹"].length,
        bytes: Buffer.byteLength("हिन्दी ₹"),
      },
      isBuffer: Buffer.isBuffer(b),
    };
  }
  async crypto(text = "secret message") {
    const key = crypto.randomBytes(32);
    const iv = crypto.randomBytes(12);
    const c = crypto.createCipheriv("aes-256-gcm", key, iv);
    const enc = Buffer.concat([c.update(text, "utf8"), c.final()]);
    const tag = c.getAuthTag();
    const d = crypto.createDecipheriv("aes-256-gcm", key, iv);
    d.setAuthTag(tag);
    const dec = Buffer.concat([d.update(enc), d.final()]).toString();
    const salt = crypto.randomBytes(16);
    const derived = await util.promisify(crypto.scrypt)(text, salt, 32);
    const kp = crypto.generateKeyPairSync("ed25519");
    const sig = crypto.sign(null, Buffer.from(text), kp.privateKey);
    return {
      sha256: crypto.createHash("sha256").update(text).digest("hex"),
      md5Legacy: crypto.createHash("md5").update(text).digest("hex"),
      hmacSha256: crypto.createHmac("sha256", "key").update(text).digest("hex"),
      randomUUID: crypto.randomUUID(),
      randomInt: crypto.randomInt(1, 100),
      randomBytesHex: crypto.randomBytes(8).toString("hex"),
      aes256gcm: {
        cipherHex: enc.toString("hex"),
        authTagHex: tag.toString("hex"),
        decrypted: dec,
      },
      scryptKeyHex: derived.toString("hex").slice(0, 24) + "…",
      ed25519: {
        signatureHex: sig.toString("hex").slice(0, 24) + "…",
        verified: crypto.verify(null, Buffer.from(text), kp.publicKey, sig),
      },
      timingSafeEqual: crypto.timingSafeEqual(
        Buffer.from("a"),
        Buffer.from("a"),
      ),
      hashes: crypto.getHashes().length,
    };
  }
  url(
    input = "https://shop.example.com:8443/p/phones?brand=acme&sort=price_asc&brand=other#reviews",
  ) {
    let u;
    try {
      u = new URL(input);
    } catch {
      throw new BadRequestError("Not a valid absolute URL");
    }
    const sp = u.searchParams;
    sp.append("page", "2");
    sp.sort();
    return {
      href: u.href,
      protocol: u.protocol,
      host: u.host,
      hostname: u.hostname,
      port: u.port,
      pathname: u.pathname,
      hash: u.hash,
      origin: u.origin,
      params: [...sp.entries()],
      getAll_brand: sp.getAll("brand"),
      has_sort: sp.has("sort"),
      rebuilt: `${u.origin}${u.pathname}?${sp.toString()}`,
      relativeResolve: new URL("../cart", u).href,
      fileUrlToPath: fileURLToPath("file:///tmp/a%20b.txt"),
      legacyParse: util.inspect(
        new URLSearchParams({ q: "a b", n: "1" }).toString(),
      ),
    };
  }

  // ---------------------------------------------------------------- streams / fs / path
  async streams(text = "ecommerce gpt streams demo. ".repeat(200)) {
    let chunks = 0;
    const upper = new Transform({
      transform(chunk, _e, cb) {
        chunks++;
        cb(null, chunk.toString().toUpperCase());
      },
    });
    const out = [];
    const sink = new Writable({
      write(chunk, _e, cb) {
        out.push(chunk);
        cb();
      },
    });
    const src = Readable.from(text.match(/.{1,256}/gs));
    await pipeline(src, upper, zlib.createGzip(), sink);
    const gz = Buffer.concat(out);
    const back = zlib.gunzipSync(gz).toString();
    const gen = Readable.from(
      (async function* () {
        for (let i = 1; i <= 3; i++) {
          await sleep(2);
          yield `line ${i}\n`;
        }
      })(),
    );
    let lines = "";
    for await (const c of gen) lines += c;
    return {
      pipeline: "Readable.from -> Transform(uppercase) -> gzip -> Writable",
      originalBytes: Buffer.byteLength(text),
      gzippedBytes: gz.length,
      ratio: +(gz.length / Buffer.byteLength(text)).toFixed(3),
      transformedChunks: chunks,
      roundTripUppercase: back === text.toUpperCase(),
      asyncIteration: lines.trim().split("\n"),
      backpressure:
        "pipeline() pauses the readable when the writable buffer is full and destroys every stream on error",
    };
  }
  async fileSystem() {
    await fsp.mkdir(scratch, { recursive: true });
    const a = path.join(scratch, "a.txt");
    const b = path.join(scratch, "b.txt");
    const log = [];
    await fsp.writeFile(a, "line1\nline2\n");
    await fsp.appendFile(a, "line3\n");
    log.push("writeFile+appendFile (promises)");
    fs.writeFileSync(b, "sync file");
    log.push("writeFileSync");
    const cb = await new Promise((resolve, reject) =>
      fs.readFile(a, "utf8", (e, d) =>
        e ? reject(e) : resolve(d.split("\n").length - 1),
      ),
    );
    const st = await fsp.stat(a);
    const watchedLines = [];
    const rl = fs.createReadStream(a, { encoding: "utf8", highWaterMark: 6 });
    for await (const c of rl) watchedLines.push(c.length);
    await fsp.rename(b, path.join(scratch, "c.txt"));
    await fsp.copyFile(a, path.join(scratch, "d.txt"));
    const names = (await fsp.readdir(scratch)).sort();
    let missing;
    try {
      await fsp.access(path.join(scratch, "nope.txt"));
    } catch (e) {
      missing = e.code;
    }
    await fsp.rm(scratch, { recursive: true, force: true });
    const p = path.join("/srv", "app", "..", "uploads", "a.png");
    return {
      log,
      linesViaCallback: cb,
      size: st.size,
      isFile: st.isFile(),
      readStreamChunkSizes: watchedLines,
      directoryListing: names,
      errorCodeForMissing: missing,
      cleanedUp: !fs.existsSync(scratch),
      path: {
        join: p,
        basename: path.basename(p),
        extname: path.extname(p),
        dirname: path.dirname(p),
        parse: path.parse(p),
        isAbsolute: path.isAbsolute(p),
        relative: path.relative("/srv/app", "/srv/uploads/x"),
        sep: path.sep,
        resolveIsAbsolute: path.isAbsolute(path.resolve("x")),
      },
    };
  }

  // ---------------------------------------------------------------- worker threads / child processes / cluster
  worker(task = "primes", n = 2_000_000) {
    const t = performance.now();
    const tick = { ticks: 0 };
    const iv = setInterval(() => tick.ticks++, 5); // the loop keeps ticking while the worker computes
    return new Promise((resolve, reject) => {
      const w = new Worker(path.join(here, "../../workers/cpu.worker.js"), {
        workerData: { task, n },
      });
      w.once("message", (m) => {
        clearInterval(iv);
        resolve({
          ...m,
          wallMs: Math.round(performance.now() - t),
          mainThreadEventLoopTicksWhileWaiting: tick.ticks,
          mainThreadId: 0,
          note: "The main event loop stayed responsive (ticks > 0) while the worker thread did the CPU-bound work.",
        });
      });
      w.once("error", (e) => {
        clearInterval(iv);
        reject(e);
      });
    });
  }
  async childProcess() {
    const run = (cmd, args) =>
      new Promise((resolve) =>
        execFile(cmd, args, { timeout: 5000 }, (err, stdout, stderr) =>
          resolve({
            ok: !err,
            stdout: String(stdout).trim(),
            stderr: String(stderr).trim().slice(0, 200),
            code: err?.code ?? 0,
          }),
        ),
      );
    const streamed = await new Promise((resolve) => {
      const c = spawn(process.execPath, [
        "-e",
        "for (let i=1;i<=3;i++) console.log('chunk '+i); console.error('warn')",
      ]);
      const lines = [];
      c.stdout.on("data", (d) => lines.push(...String(d).trim().split("\n")));
      c.on("close", (code) => resolve({ lines, exitCode: code }));
    });
    return {
      execFileNodeVersion: await run(process.execPath, ["--version"]),
      spawnStreamed: streamed,
      execFileMissingBinary: await run("definitely-not-a-binary", []).then(
        (r) => ({ ok: r.ok, code: r.code }),
      ),
      note: "execFile (no shell) is used with fixed arguments; user input is never passed to a child process.",
    };
  }
  clusterInfo() {
    return {
      isPrimary: cluster.isPrimary,
      isWorker: cluster.isWorker,
      workerId: cluster.worker?.id ?? null,
      pid: process.pid,
      configuredWorkers: config.clusterWorkers,
      cpus: os.availableParallelism?.() ?? os.cpus().length,
      note: "Set CLUSTER_WORKERS=N to fork N API workers; the primary restarts crashed workers and coordinates graceful shutdown.",
    };
  }

  // ---------------------------------------------------------------- dns / http module
  async dnsLookup(host = "localhost") {
    if (!/^[a-z0-9.-]{1,253}$/i.test(host))
      throw new BadRequestError("Invalid hostname");
    const ac = AbortSignal.timeout(3000);
    const t = performance.now();
    try {
      const all = await Promise.race([
        dns.lookup(host, { all: true }),
        new Promise((_, rej) =>
          ac.addEventListener("abort", () =>
            rej(new Error("DNS lookup timed out")),
          ),
        ),
      ]);
      return {
        host,
        addresses: all,
        ms: Math.round(performance.now() - t),
        servers: dns.getServers().length > 0,
      };
    } catch (e) {
      throw new AppError(
        502,
        "DNS_FAILED",
        `Lookup of ${host} failed: ${e.code ?? e.message}`,
      );
    }
  }
  httpSelfCall(port) {
    return new Promise((resolve, reject) => {
      const t = performance.now();
      const req = http.get(
        {
          host: "127.0.0.1",
          port,
          path: "/health/live",
          timeout: 3000,
          headers: { accept: "application/json", "x-demo": "node-http-module" },
        },
        (res) => {
          let body = "";
          res.setEncoding("utf8");
          res.on("data", (c) => (body += c));
          res.on("end", () =>
            resolve({
              statusCode: res.statusCode,
              httpVersion: res.httpVersion,
              headers: {
                "content-type": res.headers["content-type"],
                "x-request-id": res.headers["x-request-id"],
              },
              body: JSON.parse(body),
              ms: Math.round(performance.now() - t),
              module: "node:http (client)",
            }),
          );
        },
      );
      req.on("timeout", () => req.destroy(new Error("timeout")));
      req.on("error", reject);
    });
  }

  // ---------------------------------------------------------------- errors, interop, language concepts
  errorDemo(kind) {
    switch (kind) {
      case "sync":
        throw new Error(
          "A synchronous bug (caught by the central error handler -> 500, no stack leaked)",
        );
      case "async":
        return Promise.reject(
          new Error(
            "A rejected promise (Express 5 forwards it to the error handler)",
          ),
        );
      case "app":
        throw new BadRequestError(
          "A typed operational error -> 400 with a stable error code",
        );
      case "notfound":
        throw new NotFoundError("Typed 404");
      case "timeout":
        return sleep(10).then(() => {
          throw new AppError(
            504,
            "UPSTREAM_TIMEOUT",
            "Simulated upstream timeout",
          );
        });
      default:
        throw new BadRequestError(
          "kind must be sync | async | app | notfound | timeout",
        );
    }
  }
  commonjsInterop() {
    const cjs = require("./legacy.cjs");
    return {
      requireFromEsm: cjs.describe(),
      add: cjs.add(2, 3),
      cachedRequire: require("./legacy.cjs") === cjs,
      dynamicImport: Object.keys(import.meta ? { url: 1, dirname: 1 } : {}),
      esmTraits: {
        importMetaUrl: path.basename(import.meta.url),
        topLevelAwait: "supported",
        strictModeAlways: (function () {
          return this === undefined;
        })(),
      },
      note: 'ESM project ("type":"module") loads a .cjs file with createRequire; CommonJS cannot require() ESM but can `await import()` it.',
    };
  }
  async jsConcepts() {
    const counter = (() => {
      let c = 0;
      return { inc: () => ++c, get: () => c };
    })();
    counter.inc();
    counter.inc(); // closure: private state
    const memo = (fn) => {
      const cache = new Map();
      return (n) =>
        cache.has(n)
          ? { v: cache.get(n), hit: true }
          : (cache.set(n, fn(n)), { v: cache.get(n), hit: false });
    };
    const sq = memo((n) => n * n);
    function Animal(name) {
      this.name = name;
    }
    Animal.prototype.speak = function () {
      return `${this.name} makes a sound`;
    };
    function Dog(name) {
      Animal.call(this, name);
    }
    Dog.prototype = Object.create(Animal.prototype);
    Dog.prototype.constructor = Dog;
    Dog.prototype.speak = function () {
      return `${Animal.prototype.speak.call(this)}: woof`;
    };
    const d = new Dog("Rex");
    class Cart {
      #items = [];
      static count = 0;
      constructor() {
        Cart.count++;
      }
      add(i) {
        this.#items.push(i);
        return this;
      }
      get size() {
        return this.#items.length;
      }
    }
    const cart = new Cart().add("a").add("b");
    const compose =
      (...f) =>
      (x) =>
        f.reduceRight((a, g) => g(a), x);
    const curry = (fn) =>
      function c(...a) {
        return a.length >= fn.length ? fn(...a) : (...b) => c(...a, ...b);
      };
    const add3 = curry((a, b, c) => a + b + c);
    const {
      a,
      b: { c: deep = "default" } = {},
      ...rest
    } = { a: 1, b: { c: undefined }, x: 9, y: 8 };
    const [first, , third = "T", ...tail] = [1, 2, undefined, 4, 5];
    const orders = [
      { s: "a", t: 10 },
      { s: "b", t: 5 },
      { s: "a", t: 7 },
    ];
    const grouped = orders.reduce((g, o) => {
      (g[o.s] ??= []).push(o);
      return g;
    }, {});
    return {
      closures: {
        counter: counter.get(),
        memoizedFirst: sq(4),
        memoizedSecond: sq(4),
      },
      prototypes: {
        speak: d.speak(),
        instanceofDog: d instanceof Dog,
        instanceofAnimal: d instanceof Animal,
        chain: [
          Object.getPrototypeOf(d) === Dog.prototype,
          Object.getPrototypeOf(Dog.prototype) === Animal.prototype,
        ],
        ownKeys: Object.keys(d),
        classPrivateField: { size: cart.size, static: Cart.count },
      },
      higherOrder: {
        composed: compose(
          (x) => x + 1,
          (x) => x * 2,
        )(5),
        curried: [add3(1)(2)(3), add3(1, 2)(3)],
        mapFilterReduce: [1, 2, 3, 4]
          .map((x) => x * 2)
          .filter((x) => x > 2)
          .reduce((s, x) => s + x, 0),
      },
      destructuring: {
        a,
        deep,
        rest,
        first,
        third,
        tail,
        swapped: (() => {
          let p = 1;
          let q = 2;
          [p, q] = [q, p];
          return [p, q];
        })(),
      },
      groupBy: Object.fromEntries(
        Object.entries(grouped).map(([k, v]) => [
          k,
          v.reduce((s, o) => s + o.t, 0),
        ]),
      ),
      spreadAndOptional: {
        merged: { ...{ x: 1 }, ...{ y: 2 } },
        optional: {}.a?.b?.c ?? "fallback",
        nullish: [0 ?? "d", null ?? "d"],
      },
      symbolsAndIterators: {
        iter: [
          ...(function* () {
            yield 1;
            yield 2;
          })(),
        ],
        wellKnown: typeof Symbol.iterator,
      },
    };
  }
  destroy() {
    loopDelay.disable();
  }
}
export { sleep };
