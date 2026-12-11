import { Component, inject, signal } from '@angular/core';
import { PRESETS, buildTokens, resolveMode, type Mode } from '@ecom/design-tokens';
import { LOCALES, type Locale } from '@ecom/i18n';
import { Host, IconComponent, PageHeaderComponent, TPipe } from '@ecom/ui-angular';

@Component({
  selector: 'ecom-settings', standalone: true, imports: [IconComponent, PageHeaderComponent, TPipe],
  template: `<ecom-page-header title="Settings" subtitle="Appearance, language and notifications"/>
  <div class="col" style="max-width:820px">
  <section class="card"><h3 style="margin-top:0">{{ 'Theme' | t }}</h3><div class="tabs" role="radiogroup">@for (m of modes; track m.id) { <button role="radio" class="tab" [attr.aria-checked]="host.theme().mode === m.id" (click)="host.ctx.setTheme({ mode: m.id })"><ecom-icon [name]="m.icon" [size]="15"/> {{ m.label | t }}</button> }</div>
    <h3>{{ 'Colour' | t }}</h3><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr))">@for (p of presets; track p.id) { <button class="swatch" [class.on]="host.theme().accent === p.id && host.theme().bg === p.id" [attr.aria-pressed]="host.theme().accent === p.id && host.theme().bg === p.id" (click)="host.ctx.setTheme({ accent: p.id, bg: p.id })"><div class="pv" [style.background]="tk(p.id)['--bg']"><i [style.background]="tk(p.id)['--accent']" style="width:16px;height:16px;border-radius:5px;display:block"></i></div><span class="small" style="font-weight:650">{{ p.name }}</span></button> }</div>
    <p class="small muted mt-1">{{ 'All combinations meet WCAG AA contrast.' | t }}</p></section>
  <section class="card"><h3 style="margin-top:0">{{ 'Language' | t }}</h3><div class="row">@for (l of locales; track l.id) { <button class="chip" [attr.aria-pressed]="host.locale() === l.id" [style.border-color]="host.locale() === l.id ? 'var(--accent-ui)' : null" (click)="host.ctx.setLocale(l.id)">{{ l.native }}</button> }</div></section>
  <section class="card"><h3 style="margin-top:0">{{ 'Notification preferences' | t }}</h3><p class="muted small">{{ 'Stored on this device.' | t }}</p>
    @for (k of prefKeys; track k.id) { <label class="check" style="display:flex;padding:8px 0"><input type="checkbox" [checked]="prefs()[k.id]" (change)="set(k.id, $any($event.target).checked)"/> {{ k.label | t }}</label> }</section>
  </div>`,
})
export class SettingsComponent {
  host = inject(Host); presets = PRESETS; locales = LOCALES;
  modes: { id: Mode; icon: string; label: string }[] = [{ id: 'light', icon: 'sun', label: 'Light' }, { id: 'dark', icon: 'moon', label: 'Dark' }, { id: 'system', icon: 'monitor', label: 'System' }];
  prefKeys = [{ id: 'orders', label: 'Order status updates' }, { id: 'promos', label: 'Offers and coupons' }, { id: 'reviews', label: 'Review replies' }];
  prefs = signal<Record<string, boolean>>(JSON.parse(localStorage.getItem('ecom.notifprefs') || '{"orders":true,"promos":false,"reviews":true}'));
  tk = (id: string) => buildTokens(resolveMode(this.host.theme().mode), id, id);
  set(k: string, v: boolean) { this.prefs.update((p) => ({ ...p, [k]: v })); localStorage.setItem('ecom.notifprefs', JSON.stringify(this.prefs())); this.host.toast('success', this.host.t('Preference saved')); }
  _l!: Locale;
}
