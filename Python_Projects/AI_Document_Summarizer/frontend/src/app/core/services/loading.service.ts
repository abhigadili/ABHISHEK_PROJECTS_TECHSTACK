import { Injectable, computed, signal } from '@angular/core';

/** Counts in-flight "tracked" HTTP requests; the global progress bar shows while the count is > 0. */
@Injectable({ providedIn: 'root' })
export class LoadingService {
  private readonly pending = signal(0);
  readonly loading = computed(() => this.pending() > 0);

  start(): void { this.pending.update((n) => n + 1); }
  stop(): void { this.pending.update((n) => Math.max(0, n - 1)); }
}
