import { Inject, Injectable, createComponent, provideZoneChangeDetection, type Provider, type Type, ErrorHandler } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { LocationChangeListener, LocationStrategy } from '@angular/common';
import { Router, provideRouter, withComponentInputBinding, type Routes } from '@angular/router';
import { setTransport } from '@ecom/api-contract';
import { createLogger } from '@ecom/logger';
import type { HostContext, MountFn } from '@ecom/remote-contract';
import { HOST_CONTEXT } from './host';

/** Angular Router <-> host URL bridge: the remote never touches window.history, the host owns the address bar. */
@Injectable()
export class HostLocationStrategy extends LocationStrategy {
  private listeners: LocationChangeListener[] = [];
  constructor(@Inject(HOST_CONTEXT) private ctx: HostContext) {
    super();
    ctx.onLocationChange(() => this.listeners.forEach((l) => l({ type: 'popstate', state: null } as any)));
  }
  path(includeHash = false): string {
    const l = this.ctx.location(); const base = this.ctx.basePath;
    const p = l.pathname.startsWith(base) ? l.pathname.slice(base.length) : l.pathname;
    return (p || '/') + l.search + (includeHash ? l.hash : '');
  }
  prepareExternalUrl(internal: string): string { return this.ctx.basePath + (internal.startsWith('/') ? internal : '/' + internal); }
  getState(): unknown { return null; }
  pushState(_s: unknown, _t: string, url: string, query: string): void { this.ctx.navigate(this.ctx.basePath + url + (query ? '?' + query : '')); }
  replaceState(_s: unknown, _t: string, url: string, query: string): void { this.ctx.navigate(this.ctx.basePath + url + (query ? '?' + query : ''), { replace: true }); }
  forward(): void { window.history.forward(); }
  back(): void { window.history.back(); }
  onPopState(fn: LocationChangeListener): void { this.listeners.push(fn); }
  getBaseHref(): string { return this.ctx.basePath; }
}

/** Routes uncaught Angular errors to the structured client log (unit name = remote name). */
@Injectable()
export class LoggingErrorHandler implements ErrorHandler {
  constructor(@Inject(HOST_CONTEXT) private ctx: HostContext) {}
  handleError(error: unknown): void { createLogger(this.ctx.remoteName).error('Angular error: ' + ((error as Error)?.message || String(error)), undefined, error); console.error(error); }
}

export interface AngularRemoteOptions { root: Type<unknown>; routes: Routes; providers?: Provider[] }

/** Turns an Angular standalone app into a federated `mount` function (uniform contract with the React remotes). */
export function createAngularRemote(opts: AngularRemoteOptions): MountFn {
  return async (el: HTMLElement, ctx: HostContext) => {
    if (!(globalThis as any).Zone) await import('zone.js');
    setTransport({ request: (r) => ctx.http(r) as any });
    const app = await createApplication({
      providers: [
        provideZoneChangeDetection({ eventCoalescing: true }),
        { provide: HOST_CONTEXT, useValue: ctx },
        { provide: LocationStrategy, useClass: HostLocationStrategy },
        { provide: ErrorHandler, useClass: LoggingErrorHandler },
        provideRouter(opts.routes, withComponentInputBinding()),
        ...(opts.providers ?? []),
      ],
    });
    const ref = createComponent(opts.root, { environmentInjector: app.injector, hostElement: el });
    app.attachView(ref.hostView);
    app.injector.get(Router).initialNavigation();
    ref.changeDetectorRef.detectChanges();
    return () => { try { ref.destroy(); app.destroy(); } catch (e) { console.warn('angular remote unmount', e); } };
  };
}
