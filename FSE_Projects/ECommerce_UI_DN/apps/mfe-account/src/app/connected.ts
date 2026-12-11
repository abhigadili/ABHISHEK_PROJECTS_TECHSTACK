import { Component, OnInit, inject, signal } from '@angular/core';
import { api } from '@ecom/api-contract';
import { Host, IconComponent, PageHeaderComponent, TPipe } from '@ecom/ui-angular';

@Component({
  selector: 'ecom-connected', standalone: true, imports: [IconComponent, PageHeaderComponent, TPipe],
  template: `<ecom-page-header title="Connected sign-in" subtitle="External identity providers and OAuth/OIDC endpoints"/>
  <section class="card"><h3 style="margin-top:0">{{ 'External providers' | t }}</h3>
    @if (loading()) { <div class="skeleton" style="height:60px"></div> } @else if (!providers().length) { <p class="muted">{{ 'No external providers are configured on this server.' | t }}</p> } @else { <div class="row">@for (p of providers(); track p.name ?? p) { <span class="badge" [class.ok]="p.enabled"><ecom-icon name="key" [size]="14"/> {{ p.name || p }} · {{ (p.enabled ? 'Enabled' : 'Not configured') | t }}</span> }</div> }</section>
  <section class="card mt-2"><h3 style="margin-top:0">{{ 'OpenID Connect endpoints' | t }}</h3><p class="muted small">{{ 'Provided by the identity service for third-party apps. They are browser/cookie flows, so the API Explorer shows them as preview-only.' | t }}</p>
    <div class="table-wrap"><table class="table"><tbody>@for (e of endpoints; track e[1]) { <tr><td><span class="badge">{{ e[0] }}</span></td><td class="mono">{{ e[1] }}</td><td class="muted">{{ e[2] | t }}</td></tr> }</tbody></table></div></section>`,
})
export class ConnectedComponent implements OnInit {
  host = inject(Host); loading = signal(true); providers = signal<any[]>([]);
  endpoints = [['GET/POST', '/api/v1/connect/authorize', 'Authorization endpoint'], ['POST', '/api/v1/connect/token', 'Token endpoint'], ['GET/POST', '/api/v1/connect/userinfo', 'User info'], ['GET/POST', '/api/v1/connect/logout', 'End session']];
  ngOnInit() { api.identity.getAuthExternalProviders<any>().then((r) => this.providers.set(Array.isArray(r) ? r : r?.providers || [])).catch(() => this.providers.set([])).finally(() => this.loading.set(false)); }
}
