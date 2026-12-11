import { Component, OnInit, inject, signal } from '@angular/core';
import { api } from '@ecom/api-contract';
import { ConfirmComponent, FormDialogComponent, Host, IconComponent, PageHeaderComponent, TableComponent, TPipe, type Col, type Field } from '@ecom/ui-angular';

@Component({
  selector: 'ecom-taxonomy', standalone: true, imports: [ConfirmComponent, FormDialogComponent, IconComponent, PageHeaderComponent, TableComponent, TPipe],
  template: `<ecom-page-header title="Categories & brands" subtitle="Organise the catalog"/>
  <div class="grid cols-2" style="align-items:start">
   <section><div class="row mb-1"><h2 style="margin:0">{{ 'Categories' | t }}</h2><span class="spacer"></span><button class="btn primary sm" (click)="open('cat', {})"><ecom-icon name="plus" [size]="14"/>{{ 'Add' | t }}</button></div>
     <ecom-table [columns]="cc" [rows]="cats()"><ng-template #actions let-r><button class="btn sm" (click)="open('cat', r)">{{ 'Edit' | t }}</button> <button class="btn sm danger" [disabled]="!host.hasRole('Admin')" (click)="del.set({ k: 'cat', r })"><ecom-icon name="trash" [size]="14"/></button></ng-template></ecom-table></section>
   <section><div class="row mb-1"><h2 style="margin:0">{{ 'Brands' | t }}</h2><span class="spacer"></span><button class="btn primary sm" (click)="open('brand', {})"><ecom-icon name="plus" [size]="14"/>{{ 'Add' | t }}</button></div>
     <ecom-table [columns]="bc" [rows]="brands()"><ng-template #actions let-r><button class="btn sm" (click)="open('brand', r)">{{ 'Edit' | t }}</button> <button class="btn sm danger" [disabled]="!host.hasRole('Admin')" (click)="del.set({ k: 'brand', r })"><ecom-icon name="trash" [size]="14"/></button></ng-template></ecom-table></section></div>
  @if (form(); as f) { <ecom-form-dialog [title]="(f.r.id ? 'Edit ' : 'Add ') + (f.k === 'cat' ? 'category' : 'brand')" [fields]="f.k === 'cat' ? catFields() : brandFields" [value]="f.r" [submit]="save(f)" (closed)="form.set(null)" (saved)="form.set(null); load()"/> }
  @if (del(); as d) { <ecom-confirm [danger]="true" [message]="'Delete “' + d.r.name + '”?'" confirmText="Delete" (no)="del.set(null)" (yes)="remove(d)"/> }`,
})
export class TaxonomyComponent implements OnInit {
  host = inject(Host); cats = signal<any[]>([]); brands = signal<any[]>([]); form = signal<any>(null); del = signal<any>(null);
  cc: Col[] = [{ key: 'name', label: 'Name' }, { key: 'description', label: 'Description' }]; bc: Col[] = [{ key: 'name', label: 'Name' }, { key: 'description', label: 'Description' }];
  catFields = (): Field[] => [{ key: 'name', label: 'Name', required: true, full: true }, { key: 'description', label: 'Description', type: 'textarea', rows: 2 }, { key: 'parentId', label: 'Parent category', type: 'select', options: [{ value: '', label: '— none —' }, ...this.cats().map((c) => ({ value: c.id, label: c.name }))] }];
  brandFields: Field[] = [{ key: 'name', label: 'Name', required: true, full: true }, { key: 'description', label: 'Description', type: 'textarea', rows: 2 }, { key: 'logoUrl', label: 'Logo URL', type: 'url' }];
  ngOnInit() { this.load(); }
  load() { api.catalog.getCategories<any[]>().then((c) => this.cats.set(c)); api.catalog.getBrands<any[]>().then((c) => this.brands.set(c)); }
  open(k: string, r: any) { this.form.set({ k, r }); }
  save(f: any) { return async (v: Record<string, any>) => { const body: any = { name: v['name'], description: v['description'] }; if (f.k === 'cat') { body.parentId = v['parentId'] || null; f.r.id ? await api.catalog.putCategoriesById({ path: { id: f.r.id }, body }) : await api.catalog.postCategories({ body }); } else { body.logoUrl = v['logoUrl'] || null; f.r.id ? await api.catalog.putBrandsById({ path: { id: f.r.id }, body }) : await api.catalog.postBrands({ body }); } this.host.toast('success', this.host.t('Saved')); }; }
  remove(d: any) { (d.k === 'cat' ? api.catalog.deleteCategoriesById({ path: { id: d.r.id } }) : api.catalog.deleteBrandsById({ path: { id: d.r.id } })).then(() => { this.del.set(null); this.host.toast('success', this.host.t('Deleted')); this.load(); }).catch((e) => { this.del.set(null); this.host.toast('error', e.message); }); }
}
