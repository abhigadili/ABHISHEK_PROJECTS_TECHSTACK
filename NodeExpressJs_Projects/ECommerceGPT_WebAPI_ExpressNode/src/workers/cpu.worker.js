/** Worker-thread script: CPU-bound work kept off the event loop. Messages: { task: 'primes'|'fib', n } -> { result, ms }. */
import { parentPort, workerData, threadId } from "node:worker_threads";
const fib = (n) => (n < 2 ? n : fib(n - 1) + fib(n - 2));
const primes = (n) => {
  const sieve = new Uint8Array(n + 1);
  let c = 0;
  for (let i = 2; i <= n; i++) {
    if (!sieve[i]) {
      c++;
      for (let j = i * i; j <= n; j += i) sieve[j] = 1;
    }
  }
  return c;
};
const t = performance.now();
const { task, n } = workerData;
parentPort.postMessage({
  task,
  n,
  result: task === "fib" ? fib(n) : primes(n),
  ms: Math.round(performance.now() - t),
  threadId,
});
