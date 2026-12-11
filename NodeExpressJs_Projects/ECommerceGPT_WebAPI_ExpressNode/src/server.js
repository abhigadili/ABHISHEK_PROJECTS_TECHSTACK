/**
 * Process entry point. Boot order: config -> databases -> migrations check -> Redis -> brokers (optional, degrade gracefully) -> DI -> listeners -> HTTP + Socket.IO -> jobs.
 * CLUSTER_WORKERS=N forks N workers (primary supervises and restarts). SIGTERM/SIGINT trigger a graceful shutdown (stop accepting, drain, close pools).
 */
import cluster from "node:cluster";
import http from "node:http";
import { config } from "./config/environment.js";
import { logger } from "./config/logger.js";

if (config.clusterWorkers > 1 && cluster.isPrimary) {
  logger.info(
    `primary ${process.pid} forking ${config.clusterWorkers} workers`,
  );
  let stopping = false;
  for (let i = 0; i < config.clusterWorkers; i++) cluster.fork();
  cluster.on("exit", (w, code) => {
    if (stopping) return;
    logger.warn(`worker ${w.process.pid} exited (${code}); restarting`);
    cluster.fork();
  });
  for (const sig of ["SIGTERM", "SIGINT"])
    process.on(sig, () => {
      stopping = true;
      for (const w of Object.values(cluster.workers)) w.process.kill("SIGTERM");
      setTimeout(() => process.exit(0), 12000).unref();
    });
} else await main();

async function main() {
  const { pingAll, closeAllDbs } = await import("./config/database.js");
  const { closeRedis } = await import("./config/redis.js");
  const { connectRabbit, closeRabbit, rabbitReady } =
    await import("./config/rabbitmq.js");
  const { ensureTopics } = await import("./config/kafka.js");
  const { buildContainer } = await import("./container.js");
  const { container } = await import("./core/Container.js");
  const { registerListeners } = await import("./events/listeners.js");
  const { buildJobs } = await import("./jobs/index.js");
  const { createApp } = await import("./app.js");
  const { startQueueWorkers } = await import("./consumers/queueWorkers.js");
  const { KafkaBridge } = await import("./producers/kafkaBridge.js");

  const health = await pingAll();
  if (Object.values(health).some((v) => v !== "up")) {
    logger.error("database check failed: " + JSON.stringify(health));
    process.exit(1);
  }
  buildContainer();
  const [notifications, reports] = [
    container.resolve("notificationService"),
    container.resolve("reportService"),
  ];

  // ---- brokers are optional: the app keeps working in-process when they are down
  let stopWorkers = async () => {};
  let kafkaBridge;
  let kafkaUp = false;
  if (config.rabbit.enabled) {
    try {
      await connectRabbit();
      stopWorkers = await startQueueWorkers({
        email: (j) => notifications.deliver(j),
        sms: (j) => notifications.deliver(j),
        push: (j) => notifications.deliver(j),
        invoice: (j) =>
          container.resolve("invoiceService").ensureFile(j.orderId),
        report: async (j) =>
          logger.info("report ready: " + (await reports.generateToFile(j))),
      });
      logger.info("rabbitmq connected, workers running");
    } catch (e) {
      logger.warn(
        "rabbitmq unavailable, using in-process delivery: " + e.message,
      );
    }
  }
  container.resolve("queueProducer").setFallback(async (name, job) => {
    if (name === "report") return reports.generateToFile(job);
    if (name === "invoice")
      return container.resolve("invoiceService").ensureFile(job.orderId);
    return notifications.deliver(job);
  });
  if (config.kafka.enabled) {
    try {
      await ensureTopics();
      kafkaBridge = new KafkaBridge();
      await kafkaBridge.start();
      kafkaUp = true;
    } catch (e) {
      logger.warn("kafka unavailable, analytics runs in-process: " + e.message);
      kafkaBridge = null;
    }
  }
  const projector = container.resolve("analyticsProjector");
  await projector.start({ kafka: kafkaUp }).catch(async (e) => {
    logger.warn(
      "kafka consumer failed, falling back to in-process: " + e.message,
    );
    await projector.start({ kafka: false });
  });
  registerListeners();
  await container
    .resolve("settingsService")
    .seedDefaults()
    .catch(() => {});

  const jobs = buildJobs();
  const app = createApp({ jobs });
  const server = http.createServer(app);
  container
    .resolve("socketGateway")
    .attach(server, { orderService: container.resolve("orderService") });
  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;
  await new Promise((resolve) => server.listen(config.port, resolve));
  if (config.clusterWorkers <= 1 || cluster.worker?.id === 1) jobs.start(); // locks make multi-instance safe; one worker also keeps the log quiet
  logger.info(
    `ECommerce GPT API ready on :${config.port} (pid ${process.pid}, env ${config.env}, rabbit ${rabbitReady() ? "up" : "off"}, kafka ${kafkaUp ? "up" : "off"})`,
  );

  let closing = false;
  const shutdown = async (sig) => {
    if (closing) return;
    closing = true;
    logger.info(`${sig} received: graceful shutdown`);
    const force = setTimeout(() => {
      logger.error("forced exit");
      process.exit(1);
    }, 10000);
    force.unref();
    jobs.stop();
    await new Promise((r) => server.close(r));
    await container.resolve("socketGateway").close();
    await stopWorkers();
    await projector.stop();
    await kafkaBridge?.stop();
    await closeRabbit();
    await closeRedis();
    await closeAllDbs();
    container.resolve("systemService").destroy?.();
    logger.info("shutdown complete");
    process.exit(0);
  };
  for (const sig of ["SIGTERM", "SIGINT"]) process.on(sig, () => shutdown(sig));
  process.on("unhandledRejection", (r) =>
    logger.error("unhandledRejection: " + (r?.stack ?? r)),
  );
  process.on("uncaughtException", (e) => {
    logger.error("uncaughtException: " + e.stack);
    shutdown("uncaughtException");
  });
}
