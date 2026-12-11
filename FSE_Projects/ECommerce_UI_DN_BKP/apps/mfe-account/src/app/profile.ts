import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { api } from '@ecom/api-contract';
import { FormComponent, Host, PageHeaderComponent, TPipe, validateAll, type Field } from '@ecom/ui-angular';

@Component({
  selector: 'ecom-profile', standalone: true, imports: [FormsModule, FormComponent, PageHeaderComponent, TPipe],
  template: `<ecom-page-header title="My profile" subtitle="Your personal details"/>
  @if (loading()) { <div class="skeleton" style="height:240px"></div> } @else if (error()) { <div class="alert err" role="alert"><div class="grow">{{ error() }}</div><button class="btn sm" (click)="load()">{{ 'Retry' | t }}</button></div> } @else {
  <form class="card" (submit)="$event.preventDefault(); save()" novalidate>
    <div class="row mb-2"><span class="avatar" style="width:56px;height:56px;font-size:1.2rem">{{ ini() }}</span><div><strong>{{ me.userName }}</strong><div class="muted small">{{ me.email }}</div></div></div>
    <ecom-form [fields]="fields" [model]="model" [touched]="touched()"/>
    <div class="row mt-2"><button class="btn primary" type="submit" [disabled]="busy()">@if (busy()) { <span class="spinner"></span> } {{ 'Save changes' | t }}</button></div>
  </form>}`,
})
export class ProfileComponent implements OnInit {
  host = inject(Host); loading = signal(true); error = signal(''); busy = signal(false); touched = signal(false); me: any = {}; model: Record<string, any> = {};
  fields: Field[] = [{ key: 'firstName', label: 'First name', required: true, maxLength: 60 }, { key: 'lastName', label: 'Last name', required: true, maxLength: 60 }, { key: 'phone', label: 'Phone', type: 'tel', pattern: '^[0-9+\\-\\s()]{7,20}$', hint: 'Digits, spaces, + - ( )' }, { key: 'dateOfBirth', label: 'Date of birth', type: 'text', placeholder: 'YYYY-MM-DD', pattern: '^\\d{4}-\\d{2}-\\d{2}$' }];
  ini = () => ((this.me.firstName?.[0] || '') + (this.me.lastName?.[0] || '') || this.me.userName?.[0] || '?').toUpperCase();
  ngOnInit() { this.load(); }
  load() { this.loading.set(true); this.error.set(''); api.customer.getCustomersMe<any>().then((m) => { this.me = m; this.model = { firstName: m.firstName, lastName: m.lastName, phone: m.phone || '', dateOfBirth: m.dateOfBirth ? String(m.dateOfBirth).slice(0, 10) : '' }; }).catch((e) => this.error.set(e.message)).finally(() => this.loading.set(false)); }
  async save() {
    this.touched.set(true); if (validateAll(this.fields, this.model)) return; this.busy.set(true);
    try { const b: any = { firstName: this.model['firstName'], lastName: this.model['lastName'], phone: this.model['phone'] || null }; if (this.model['dateOfBirth']) b.dateOfBirth = this.model['dateOfBirth']; await api.customer.putCustomersMe({ body: b }); this.host.toast('success', this.host.t('Profile updated')); this.load(); }
    catch (e: any) { this.host.toast('error', e.message); } finally { this.busy.set(false); }
  }
}
