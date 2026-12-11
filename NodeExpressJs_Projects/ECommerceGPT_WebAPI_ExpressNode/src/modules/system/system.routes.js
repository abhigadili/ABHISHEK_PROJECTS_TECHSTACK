import { z } from "zod";
import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
import { config } from "../../config/environment.js";
const S = () => container.resolve("systemService");
const admin = { roles: ["admin"] };
export function systemRoutes() {
  return defineRoutes({
    tag: "Node.js Showcase",
    prefix: "/system",
    routes: [
      {
        method: "get",
        path: "/info",
        auth: "public",
        summary: "os + process + global objects + memory + cluster info",
        handler: async (_req, res) => res.ok(S().info()),
      },
      {
        method: "get",
        path: "/event-loop",
        auth: "public",
        summary:
          "Event-loop phase ordering (nextTick, microtasks, timers, setImmediate) and loop lag",
        handler: async (_req, res) => res.ok(await S().eventLoop()),
      },
      {
        method: "get",
        path: "/async-patterns",
        auth: "public",
        summary:
          "Callbacks vs promisify vs promises vs async/await; Promise.all / allSettled / race / any; EventEmitter",
        handler: async (_req, res) => res.ok(await S().asyncPatterns()),
      },
      {
        method: "get",
        path: "/timers",
        auth: "public",
        summary:
          "setTimeout / setInterval / setImmediate / timers/promises / AbortController / unref",
        handler: async (_req, res) => res.ok(await S().timers()),
      },
      {
        method: "get",
        path: "/abort",
        auth: "public",
        summary: "AbortController and AbortSignal.timeout",
        handler: async (_req, res) => res.ok(await S().abortDemo()),
      },
      {
        method: "get",
        path: "/buffer",
        auth: "public",
        query: z.object({ text: z.string().max(200).optional() }),
        summary:
          "Buffer: encodings, slicing, concat, binary read/write, multi-byte text",
        handler: async (req, res) => res.ok(S().buffer(req.query.text)),
      },
      {
        method: "get",
        path: "/crypto",
        auth: "public",
        query: z.object({ text: z.string().max(200).optional() }),
        summary: "crypto: hash, HMAC, random, AES-256-GCM, scrypt, ed25519",
        handler: async (req, res) => res.ok(await S().crypto(req.query.text)),
      },
      {
        method: "get",
        path: "/url",
        auth: "public",
        query: z.object({ input: z.string().max(500).optional() }),
        summary: "URL and URLSearchParams",
        handler: async (req, res) => res.ok(S().url(req.query.input)),
      },
      {
        method: "get",
        path: "/streams",
        auth: "public",
        summary:
          "Streams: Readable -> Transform -> gzip -> Writable with pipeline() and async iteration",
        handler: async (_req, res) => res.ok(await S().streams()),
      },
      {
        method: "get",
        path: "/streams/download",
        auth: "public",
        summary:
          "Streams over HTTP: a 50k-row CSV generated lazily and piped to the response (constant memory, honours backpressure)",
        handler: async (_req, res) => {
          const { Readable } = await import("node:stream");
          const { pipeline } = await import("node:stream/promises");
          res.setHeader("Content-Type", "text/csv");
          res.setHeader(
            "Content-Disposition",
            'attachment; filename="stream.csv"',
          );
          await pipeline(
            Readable.from(
              (function* () {
                yield "id,name,price\n";
                for (let i = 1; i <= 50000; i++)
                  yield `${i},item-${i},${(i % 997) + 0.99}\n`;
              })(),
            ),
            res,
          );
        },
      },
      {
        method: "get",
        path: "/js-concepts",
        auth: "public",
        summary: "Closures, prototypes, higher-order functions, destructuring",
        handler: async (_req, res) => res.ok(await S().jsConcepts()),
      },
      {
        method: "get",
        path: "/commonjs-interop",
        auth: "public",
        summary: "ESM <-> CommonJS interoperability",
        handler: async (_req, res) => res.ok(S().commonjsInterop()),
      },
      {
        method: "get",
        path: "/errors/:kind",
        auth: "public",
        params: z.object({ kind: z.string().max(20) }),
        summary:
          "Triggers sync / async / typed errors to show centralised error handling",
        handler: async (req, res) =>
          res.ok(await S().errorDemo(req.params.kind)),
      },
      {
        method: "get",
        path: "/fs",
        ...admin,
        summary: "fs (callback / sync / promises / streams) and path module",
        handler: async (_req, res) => res.ok(await S().fileSystem()),
      },
      {
        method: "get",
        path: "/worker",
        ...admin,
        query: z.object({
          task: z.enum(["primes", "fib"]).default("primes"),
          n: z.coerce.number().int().min(1).max(40_000_000).default(2_000_000),
        }),
        summary: "worker_threads: CPU-bound task off the event loop",
        handler: async (req, res) =>
          res.ok(
            await S().worker(
              req.query.task,
              req.query.task === "fib"
                ? Math.min(req.query.n, 42)
                : req.query.n,
            ),
          ),
      },
      {
        method: "get",
        path: "/child-process",
        ...admin,
        summary: "child_process: execFile and spawn (streamed output)",
        handler: async (_req, res) => res.ok(await S().childProcess()),
      },
      {
        method: "get",
        path: "/cluster",
        ...admin,
        summary: "cluster status",
        handler: async (_req, res) => res.ok(S().clusterInfo()),
      },
      {
        method: "get",
        path: "/dns",
        ...admin,
        query: z.object({ host: z.string().max(100).default("localhost") }),
        summary: "dns.lookup with timeout",
        handler: async (req, res) =>
          res.ok(await S().dnsLookup(req.query.host)),
      },
      {
        method: "get",
        path: "/http-self",
        ...admin,
        summary: "node:http client calling this server",
        handler: async (_req, res) =>
          res.ok(await S().httpSelfCall(config.port)),
      },
      {
        method: "get",
        path: "/metrics",
        auth: "apiKey",
        summary: "Prometheus text metrics (X-API-Key)",
        handler: async (_req, res) =>
          res.type("text/plain").send(S().prometheus()),
      },
    ],
  });
}
