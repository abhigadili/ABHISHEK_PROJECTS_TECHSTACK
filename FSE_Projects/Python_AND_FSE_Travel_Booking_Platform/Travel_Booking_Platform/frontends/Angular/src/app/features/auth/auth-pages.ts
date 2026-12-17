import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { toApiError } from '../../core/interceptors';

const PASSWORD_HINT = 'At least 8 characters with a letter and a digit.';

@Component({
  selector: 'app-auth-frame',
  imports: [MatIconModule],
  template: `<div class="frame"><aside><mat-icon>travel_explore</mat-icon><h1>TravelDesk Portal</h1><p>Trains, buses, flights and hotels in one structured workspace: search, hold, pay and manage every booking from a single console.</p>
    <ul><li><mat-icon>verified_user</mat-icon>Server-verified payments and signed callbacks</li><li><mat-icon>lock_clock</mat-icon>Timed seat and room holds</li><li><mat-icon>science</mat-icon>Demo environment: inventory and payments are simulated</li></ul></aside>
    <main><ng-content /></main></div>`,
  styles: `.frame{display:grid;grid-template-columns:minmax(300px,5fr) 7fr;min-height:100vh}aside{background:linear-gradient(160deg,#0f1b33,#1e3a8a);color:#dbe6ff;padding:56px 44px}aside>mat-icon{font-size:44px;width:44px;height:44px;color:#7fb0ff}aside h1{font-size:28px;margin:12px 0}aside p{max-width:380px;line-height:1.55;color:#b6c8ee}aside ul{list-style:none;padding:0;margin-top:30px}aside li{display:flex;gap:10px;align-items:center;margin:12px 0;font-size:13px}aside li mat-icon{color:#7fb0ff}main{display:grid;place-items:center;padding:24px;background:#f4f7fb}@media(max-width:800px){.frame{grid-template-columns:1fr}aside{display:none}}`,
})
export class AuthFrame {}

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, RouterLink, AuthFrame, MatProgressSpinnerModule],
  template: `<app-auth-frame><form class="box" [formGroup]="f" (ngSubmit)="submit()">
    <h2>Sign in</h2><p class="muted">Use your portal account to continue.</p>
    @if (expired) { <div class="banner info">Your session expired. Please sign in again.</div> }
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <mat-form-field appearance="outline"><mat-label>Email</mat-label><input matInput type="email" formControlName="email" autocomplete="username"><mat-error>Enter a valid email</mat-error></mat-form-field>
    <mat-form-field appearance="outline"><mat-label>Password</mat-label><input matInput [type]="show() ? 'text' : 'password'" formControlName="password" autocomplete="current-password"><button type="button" mat-icon-button matSuffix (click)="show.set(!show())" aria-label="Show password"><mat-icon>{{ show() ? 'visibility_off' : 'visibility' }}</mat-icon></button><mat-error>Password is required</mat-error></mat-form-field>
    <button mat-flat-button class="full" [disabled]="busy()">@if (busy()) {<mat-spinner diameter="18" />} @else { Sign in }</button>
    <div class="links"><a routerLink="/forgot-password">Forgot password?</a><a routerLink="/register">Create an account</a></div></form></app-auth-frame>`,
  styles: `.box{background:#fff;border:1px solid var(--portal-border);border-radius:8px;padding:28px;width:min(400px,100%);display:flex;flex-direction:column;gap:2px}h2{font-size:21px}.links{display:flex;justify-content:space-between;margin-top:14px;font-size:12.5px}button.full{height:40px;margin-top:6px}`,
})
export class Login {
  private fb = inject(FormBuilder); private auth = inject(Auth); private router = inject(Router); private route = inject(ActivatedRoute);
  f = this.fb.nonNullable.group({ email: ['', [Validators.required, Validators.email]], password: ['', Validators.required] });
  busy = signal(false); error = signal(''); show = signal(false);
  expired = !!this.route.snapshot.queryParamMap.get('expired');
  submit(): void {
    if (this.f.invalid) { this.f.markAllAsTouched(); return; }
    this.busy.set(true); this.error.set('');
    const { email, password } = this.f.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('next') || '/dashboard'),
      error: (e) => { this.error.set(toApiError(e).message); this.busy.set(false); },
    });
  }
}

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, RouterLink, AuthFrame, MatProgressSpinnerModule],
  template: `<app-auth-frame><form class="box" [formGroup]="f" (ngSubmit)="submit()">
    <h2>Create account</h2><p class="muted">Customer accounts can search, book and manage trips.</p>
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    @if (done()) { <div class="banner ok">Account created. <a routerLink="/login">Sign in</a>. (Dev mode logs the email-verification link on the server.)</div> }
    <mat-form-field appearance="outline"><mat-label>Full name</mat-label><input matInput formControlName="full_name"><mat-error>Letters, spaces, dots, hyphens only (min 2)</mat-error></mat-form-field>
    <mat-form-field appearance="outline"><mat-label>Email</mat-label><input matInput type="email" formControlName="email"><mat-error>Enter a valid email</mat-error></mat-form-field>
    <mat-form-field appearance="outline"><mat-label>Mobile number</mat-label><input matInput formControlName="phone" placeholder="10-digit number"><mat-error>Enter a valid mobile number</mat-error></mat-form-field>
    <mat-form-field appearance="outline"><mat-label>Password</mat-label><input matInput type="password" formControlName="password" autocomplete="new-password"><mat-hint>${PASSWORD_HINT}</mat-hint><mat-error>${PASSWORD_HINT}</mat-error></mat-form-field>
    <mat-form-field appearance="outline" class="mt"><mat-label>Confirm password</mat-label><input matInput type="password" formControlName="confirm"><mat-error>Passwords must match</mat-error></mat-form-field>
    <button mat-flat-button class="full" [disabled]="busy()">@if (busy()) {<mat-spinner diameter="18" />} @else { Create account }</button>
    <div class="links"><a routerLink="/login">Already registered? Sign in</a></div></form></app-auth-frame>`,
  styles: `.box{background:#fff;border:1px solid var(--portal-border);border-radius:8px;padding:28px;width:min(420px,100%);display:flex;flex-direction:column;gap:2px}h2{font-size:21px}.links{margin-top:14px;font-size:12.5px}button.full{height:40px;margin-top:6px}`,
})
export class Register {
  private fb = inject(FormBuilder); private auth = inject(Auth);
  f = this.fb.nonNullable.group({
    full_name: ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[A-Za-z][A-Za-z .'-]+$/)]], email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.pattern(/^(\+91[- ]?)?[6-9]\d{9}$/)]], password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)]], confirm: ['', Validators.required],
  }, { validators: (g) => (g.get('password')?.value === g.get('confirm')?.value ? null : { mismatch: true }) });
  busy = signal(false); error = signal(''); done = signal(false);
  submit(): void {
    this.f.controls.confirm.setErrors(this.f.hasError('mismatch') ? { mismatch: true } : null);
    if (this.f.invalid) { this.f.markAllAsTouched(); return; }
    const { confirm, ...body } = this.f.getRawValue();
    this.busy.set(true); this.error.set('');
    this.auth.register({ ...body, phone: body.phone || null }).subscribe({ next: () => { this.done.set(true); this.busy.set(false); }, error: (e) => { this.error.set(toApiError(e).message); this.busy.set(false); } });
  }
}

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, RouterLink, AuthFrame],
  template: `<app-auth-frame><form class="box" [formGroup]="f" (ngSubmit)="submit()"><h2>Reset your password</h2>
    @if (sent()) { <div class="banner ok">If that email is registered, a reset link has been sent. (Dev mode logs the link on the server.)</div> }
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <mat-form-field appearance="outline"><mat-label>Email</mat-label><input matInput formControlName="email"><mat-error>Enter a valid email</mat-error></mat-form-field>
    <button mat-flat-button [disabled]="busy()">Send reset link</button><div class="links"><a routerLink="/login">Back to sign in</a></div></form></app-auth-frame>`,
  styles: `.box{background:#fff;border:1px solid var(--portal-border);border-radius:8px;padding:28px;width:min(400px,100%);display:flex;flex-direction:column;gap:6px}.links{margin-top:10px;font-size:12.5px}`,
})
export class Forgot {
  private fb = inject(FormBuilder); private api = inject(Api);
  f = this.fb.nonNullable.group({ email: ['', [Validators.required, Validators.email]] });
  busy = signal(false); sent = signal(false); error = signal('');
  submit(): void { if (this.f.invalid) return; this.busy.set(true); this.api.post('/auth/forgot-password', { email: this.f.getRawValue().email, frontend: 'angular' }).subscribe({ next: () => { this.sent.set(true); this.busy.set(false); }, error: (e) => { this.error.set(toApiError(e).message); this.busy.set(false); } }); }
}

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, RouterLink, AuthFrame],
  template: `<app-auth-frame><form class="box" [formGroup]="f" (ngSubmit)="submit()"><h2>Choose a new password</h2>
    @if (done()) { <div class="banner ok">Password updated. <a routerLink="/login">Sign in</a></div> }
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <mat-form-field appearance="outline"><mat-label>New password</mat-label><input matInput type="password" formControlName="new_password"><mat-hint>${PASSWORD_HINT}</mat-hint></mat-form-field>
    <button mat-flat-button class="mt" [disabled]="busy()">Update password</button></form></app-auth-frame>`,
  styles: `.box{background:#fff;border:1px solid var(--portal-border);border-radius:8px;padding:28px;width:min(400px,100%);display:flex;flex-direction:column;gap:6px}`,
})
export class Reset {
  private fb = inject(FormBuilder); private api = inject(Api); private route = inject(ActivatedRoute);
  f = this.fb.nonNullable.group({ new_password: ['', [Validators.required, Validators.minLength(8)]] });
  busy = signal(false); done = signal(false); error = signal('');
  submit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (this.f.invalid || !token) { this.error.set(token ? 'Enter a valid password.' : 'This reset link is incomplete.'); return; }
    this.busy.set(true);
    this.api.post('/auth/reset-password', { token, new_password: this.f.getRawValue().new_password }).subscribe({ next: () => { this.done.set(true); this.busy.set(false); }, error: (e) => { this.error.set(toApiError(e).message); this.busy.set(false); } });
  }
}

@Component({
  imports: [RouterLink, AuthFrame, MatProgressSpinnerModule],
  template: `<app-auth-frame><div class="box"><h2>Email verification</h2>@if (state() === 'busy') {<mat-spinner diameter="28" />}
    @if (state() === 'ok') { <div class="banner ok">Email verified. <a routerLink="/login">Continue</a></div> } @if (state() === 'err') { <div class="banner err">{{ msg() }}</div> }</div></app-auth-frame>`,
  styles: `.box{background:#fff;border:1px solid var(--portal-border);border-radius:8px;padding:28px;width:min(400px,100%)}`,
})
export class VerifyEmail {
  state = signal<'busy' | 'ok' | 'err'>('busy'); msg = signal('');
  constructor() {
    const token = inject(ActivatedRoute).snapshot.queryParamMap.get('token');
    if (!token) { this.state.set('err'); this.msg.set('This link is incomplete.'); return; }
    inject(Api).post('/auth/verify-email', { token }).subscribe({ next: () => this.state.set('ok'), error: (e) => { this.state.set('err'); this.msg.set(toApiError(e).message); } });
  }
}

@Component({
  imports: [RouterLink, MatButtonModule, MatIconModule],
  template: `<div class="page"><div class="card" style="text-align:center;padding:40px"><mat-icon style="font-size:44px;width:44px;height:44px;color:#b91c1c">block</mat-icon><h2>Access restricted</h2><p class="muted">Your role does not include this area.</p><a mat-flat-button routerLink="/dashboard">Back to dashboard</a></div></div>`,
})
export class Forbidden {}
