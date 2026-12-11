import { Component, OnInit, inject, signal } from '@angular/core';
import { api } from '@ecom/api-contract';
import { ConfirmComponent, EmptyComponent, FormDialogComponent, Host, IconComponent, PageHeaderComponent, TPipe, type Field } from '@ecom/ui-angular';

@Component({
  selector: 'ecom-addresses', standalone: true, imports: [ConfirmComponent, EmptyComponent, FormDialogComponent, IconComponent, PageHeaderComponent, TPipe],
  template: `<ecom-page-header title="Addresses" subtitle="Where we deliver your orders"><button class="btn primary" (click)="edit.set({})"><ecom-icon name="plus" [size]="16"/>{{ 'Add address' | t }}</button></ecom-page-header>
  @if (loading()) { <div class="skeleton" style="height:140px"></div> } @else if (!list().length) { <ecom-empty icon="pin" title="No saved addresses" text="Add an address to speed up checkout."/> } @else {
  <div class="grid auto-lg">@for (a of list(); track a.id) { <article class="card"><div class="row"><strong>{{ a.label || ('Address' | t) }}</strong>@if (a.isDefault) { <span class="badge ok">{{ 'Default' | t }}</span> }<span class="spacer"></span><button class="btn sm" (click)="edit.set(a)">{{ 'Edit' | t }}</button><button class="btn sm danger" (click)="del.set(a)">{{ 'Delete' | t }}</button></div>
    <p style="margin:8px 0 0">{{ a.fullName }}<br>{{ a.line1 }}@if (a.line2) { , {{ a.line2 }} }<br>{{ a.city }}, {{ a.state }} {{ a.postalCode }}<br>{{ a.country }}@if (a.phone) { <br><span class="muted">{{ a.phone }}</span> }</p></article> }</div> }
  @if (edit(); as e) { <ecom-form-dialog [title]="e.id ? 'Edit address' : 'Add address'" size="wide" [fields]="fields" [value]="e" [submit]="save(e)" (closed)="edit.set(null)" (saved)="edit.set(null); load()"/> }
  @if (del(); as d) { <ecom-confirm [danger]="true" message="Delete this address?" confirmText="Delete" (no)="del.set(null)" (yes)="remove(d)"/> }`,
})
export class AddressesComponent implements OnInit {
  host = inject(Host); list = signal<any[]>([]); loading = signal(true); edit = signal<any>(null); del = signal<any>(null);
  fields: Field[] = [{ key: 'label', label: 'Label', placeholder: 'Home, Office…', maxLength: 40 }, { key: 'fullName', label: 'Full name', required: true }, { key: 'line1', label: 'Address line 1', required: true, full: true }, { key: 'line2', label: 'Address line 2', full: true }, { key: 'city', label: 'City', required: true }, { key: 'state', label: 'State', required: true }, { key: 'postalCode', label: 'Postal code', required: true, pattern: '^[A-Za-z0-9\\- ]{3,10}$' }, { key: 'country', label: 'Country', required: true, type: 'select', options: ['IN', 'US', 'GB', 'AE', 'SG'].map((c) => ({ value: c, label: c })) }, { key: 'phone', label: 'Phone', type: 'tel' }, { key: 'isDefault', label: 'Default', type: 'checkbox', hint: 'Use as my default address', full: true }];
  ngOnInit() { this.load(); }
  load() { this.loading.set(true); api.customer.getCustomersMeAddresses<any[]>().then((l) => this.list.set(l)).catch((e) => this.host.toast('error', e.message)).finally(() => this.loading.set(false)); }
  save(e: any) { return async (v: Record<string, any>) => { const body = { ...v, id: undefined }; if (e.id) await api.customer.putCustomersMeAddressesById({ path: { id: e.id }, body }); else await api.customer.postCustomersMeAddresses({ body }); this.host.toast('success', this.host.t('Address saved')); }; }
  remove(a: any) { api.customer.deleteCustomersMeAddressesById({ path: { id: a.id } }).then(() => { this.del.set(null); this.host.toast('success', this.host.t('Address deleted')); this.load(); }).catch((e) => this.host.toast('error', e.message)); }
}
