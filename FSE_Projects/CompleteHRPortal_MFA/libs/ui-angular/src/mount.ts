import {
  Inject,
  Injectable,
  inject,
  type Provider,
  type Type,
  createComponent,
  provideZoneChangeDetection,
} from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { LocationChangeListener, LocationStrategy } from '@angular/common';
import { HttpErrorResponse, provideHttpClient, withInterceptors, type HttpInterceptorFn } from '@angular/common/http';
import { Router, provideRouter, withComponentInputBinding, type Routes } from '@angular/router';
import { provideEchartsCore } from 'ngx-echarts';
import { catchError, from, switchMap, throwError } from 'rxjs';
import type { HostContext, MountFn } from '@hrp/remote-contract';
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
    const l = this.ctx.location();
    const base = this.ctx.basePath;
    const p = l.pathname.startsWith(base) ? l.pathname.slice(base.length) : l.pathname;
    return (p || '/') + l.search + (includeHash ? l.hash : '');
  }
  prepareExternalUrl(internal: string): string {
    return this.ctx.basePath + (internal.startsWith('/') ? internal : '/' + internal);
  }
  getState(): unknown {
    return null;
  }
  pushState(_s: unknown, _t: string, url: string, query: string): void {
    this.ctx.navigate(this.ctx.basePath + url + (query ? '?' + query : ''));
  }
  replaceState(_s: unknown, _t: string, url: string, query: string): void {
    this.ctx.navigate(this.ctx.basePath + url + (query ? '?' + query : ''), { replace: true });
  }
  forward(): void {
    window.history.forward();
  }
  back(): void {
    window.history.back();
  }
  onPopState(fn: LocationChangeListener): void {
    this.listeners.push(fn);
  }
  getBaseHref(): string {
    return this.ctx.basePath;
  }
}

/** Adds the bearer token and performs one refresh+retry on 401 using the host-owned session. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const ctx = inject(HOST_CONTEXT);
  if (!req.url.startsWith(ctx.apiBaseUrl)) return next(req);
  const withToken = (t: string | null) => (t ? req.clone({ setHeaders: { Authorization: `Bearer ${t}` } }) : req);
  return next(withToken(ctx.session.accessToken())).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !req.url.includes('/api/v1/auth/')) {
        return from(ctx.session.refresh()).pipe(switchMap((t) => (t ? next(withToken(t)) : throwError(() => err))));
      }
      return throwError(() => err);
    })
  );
};

export interface AngularRemoteOptions {
  root: Type<unknown>;
  routes: Routes;
  providers?: Provider[];
}

/** Turns an Angular standalone app into a federated `mount` function (uniform contract with the React remotes). */
export function createAngularRemote(opts: AngularRemoteOptions): MountFn {
  return async (el: HTMLElement, ctx: HostContext) => {
    if (!(globalThis as any).Zone) await import('zone.js');
    const app = await createApplication({
      providers: [
        provideZoneChangeDetection({ eventCoalescing: true }),
        { provide: HOST_CONTEXT, useValue: ctx },
        { provide: LocationStrategy, useClass: HostLocationStrategy },
        provideRouter(opts.routes, withComponentInputBinding()),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideAnimationsAsync(),
        provideEchartsCore({ echarts: () => import('echarts') }),
        ...(opts.providers ?? []),
      ],
    });
    const ref = createComponent(opts.root, { environmentInjector: app.injector, hostElement: el });
    app.attachView(ref.hostView);
    // the app is not bootstrapped through ApplicationRef.bootstrap, so the initial navigation is triggered explicitly
    app.injector.get(Router).initialNavigation();
    ref.changeDetectorRef.detectChanges();
    return () => {
      try {
        ref.destroy();
        app.destroy();
      } catch (e) {
        console.warn('angular remote unmount', e);
      }
    };
  };
}
