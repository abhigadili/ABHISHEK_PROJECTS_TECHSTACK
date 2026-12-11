import { Component, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { api } from '@ecom/api-contract';
import { FormComponent, Host, PageHeaderComponent, StrengthComponent, TPipe, validateAll, type Field } from '@ecom/ui-angular';

@Component({
  selector: 'ecom-security', standalone: true, imports: [FormComponent, PageHeaderComponent, StrengthComponent, TPipe],
  template: `<ecom-page-header title="Password & security" subtitle="Change your password"/>
  <form class="card" style="max-width:520px" (submit)="$event.preventDefault(); save()" novalidate>
    <ecom-form [fields]="fields" [model]="model" [touched]="touched()"/>
    <div class="mt-1"><ecom-strength [value]="model['newPassword'] || ''"/></div>
    @if (mismatch()) { <span class="error" role="alert">{{ 'Passwords do not match' | t }}</span> }
    @if (error()) { <div class="alert err mt-2" role="alert"><div class="grow">{{ error() }}</div></div> }
    <button class="btn primary mt-2" type="submit" [disabled]="busy()">@if (busy()) { <span class="spinner"></span> } {{ 'Change password' | t }}</button></form>`,
})
export class SecurityComponent {
  host = inject(Host); busy = signal(false); touched = signal(false); error = signal(''); model: Record<string, any> = { currentPassword: '', newPassword: '', confirm: '' };
  fields: Field[] = [{ key: 'currentPassword', label: 'Current password', type: 'password', required: true, full: true, autocomplete: 'current-password' }, { key: 'newPassword', label: 'New password', type: 'password', required: true, minLength: 8, full: true, autocomplete: 'new-password', hint: 'At least 8 characters with upper, lower, digit and symbol' }, { key: 'confirm', label: 'Confirm new password', type: 'password', required: true, full: true, autocomplete: 'new-password' }];
  mismatch = () => this.touched() && this.model['confirm'] && this.model['confirm'] !== this.model['newPassword'];
  async save() {
    this.touched.set(true); this.error.set(''); if (validateAll(this.fields, this.model) || this.model['confirm'] !== this.model['newPassword']) return; this.busy.set(true);
    try { await api.identity.postAuthChangePassword({ body: { currentPassword: this.model['currentPassword'], newPassword: this.model['newPassword'] } }); this.host.toast('success', this.host.t('Password changed')); this.model = { currentPassword: '', newPassword: '', confirm: '' }; this.touched.set(false); }
    catch (e: any) { this.error.set(e.message); } finally { this.busy.set(false); }
  }
}

@Component({
  selector: 'ecom-forgot', standalone: true, imports: [FormComponent, RouterLink, TPipe],
  template: `<div class="auth-wrap"><div class="card auth-card"><h1 style="margin-top:0">{{ 'Forgot password' | t }}</h1><p class="muted">{{ 'Enter your e-mail and we will send you a reset link.' | t }}</p>
  @if (sent()) { <div class="alert ok"><div class="grow">{{ 'If the e-mail exists, a reset link was sent.' | t }}</div></div>
    @if (token()) { <div class="alert info mt-2"><div class="grow"><strong>{{ 'Development mode' | t }}</strong><div class="small">{{ 'The backend returns the reset token directly (no mail server is configured).' | t }}</div><a class="btn sm mt-1" [routerLink]="['/reset-password']" [queryParams]="{ email: model['email'], token: token() }">{{ 'Continue to reset' | t }}</a></div></div> } }
  @else { <form (submit)="$event.preventDefault(); go()" novalidate><ecom-form [fields]="fields" [model]="model" [touched]="touched()"/>@if (error()) { <div class="alert err mt-2" role="alert"><div class="grow">{{ error() }}</div></div> }<button class="btn primary mt-2 w-full" type="submit" [disabled]="busy()">@if (busy()) { <span class="spinner"></span> } {{ 'Send reset link' | t }}</button></form> }
  <p class="mt-2"><a href="/login" (click)="login($event)">{{ 'Back to sign in' | t }}</a></p></div></div>`,
})
export class ForgotComponent {
  host = inject(Host); busy = signal(false); touched = signal(false); sent = signal(false); error = signal(''); token = signal(''); model: Record<string, any> = { email: '' };
  fields: Field[] = [{ key: 'email', label: 'E-mail', type: 'email', required: true, full: true, autocomplete: 'email' }];
  login(e: Event) { e.preventDefault(); this.host.navigate('/login'); }
  async go() { this.touched.set(true); if (validateAll(this.fields, this.model)) return; this.busy.set(true); this.error.set(''); try { const r: any = await api.identity.postAuthForgotPassword({ body: { email: this.model['email'] } }); this.token.set(r?.token || ''); this.sent.set(true); } catch (e: any) { this.error.set(e.message); } finally { this.busy.set(false); } }
}

@Component({
  selector: 'ecom-reset', standalone: true, imports: [FormComponent, StrengthComponent, TPipe],
  template: `<div class="auth-wrap"><div class="card auth-card"><h1 style="margin-top:0">{{ 'Reset password' | t }}</h1>
  @if (done()) { <div class="alert ok"><div class="grow">{{ 'Your password has been reset. You can now sign in.' | t }}</div></div><button class="btn primary mt-2" (click)="host.navigate('/login')">{{ 'Sign in' | t }}</button> }
  @else { <form (submit)="$event.preventDefault(); go()" novalidate><ecom-form [fields]="fields" [model]="model" [touched]="touched()"/><div class="mt-1"><ecom-strength [value]="model['newPassword'] || ''"/></div>
    @if (error()) { <div class="alert err mt-2" role="alert"><div class="grow">{{ error() }}</div></div> }<button class="btn primary mt-2 w-full" type="submit" [disabled]="busy()">@if (busy()) { <span class="spinner"></span> } {{ 'Reset password' | t }}</button></form> }</div></div>`,
})
export class ResetComponent {
  host = inject(Host); busy = signal(false); touched = signal(false); done = signal(false); error = signal(''); model: Record<string, any>;
  fields: Field[] = [{ key: 'email', label: 'E-mail', type: 'email', required: true, full: true }, { key: 'token', label: 'Reset token', required: true, full: true, hint: 'Paste the token from your e-mail' }, { key: 'newPassword', label: 'New password', type: 'password', required: true, minLength: 8, full: true, autocomplete: 'new-password' }];
  route = inject(ActivatedRoute);
  constructor() { const q = this.route.snapshot.queryParamMap, w = new URLSearchParams(this.host.ctx.location().search); this.model = { email: q.get('email') || w.get('email') || '', token: q.get('token') || w.get('token') || '', newPassword: '' }; }   // router query params are current at construction; the host location may lag one navigation behind
  async go() { this.touched.set(true); if (validateAll(this.fields, this.model)) return; this.busy.set(true); this.error.set(''); try { await api.identity.postAuthResetPassword({ body: { email: this.model['email'], token: this.model['token'], newPassword: this.model['newPassword'] } }); this.done.set(true); } catch (e: any) { this.error.set(e.message); } finally { this.busy.set(false); } }
}
