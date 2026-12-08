import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, Pipe, PipeTransform, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { STATUS_TONE } from '@hrp/api-contract';
import { statusLabel } from '@hrp/i18n';
import { Host } from './host';

@Pipe({ name: 't', standalone: true, pure: false })
export class TPipe implements PipeTransform {
  private host = inject(Host);
  transform(key: string, fallback?: string): string { return this.host.t(key, fallback); }
}

@Pipe({ name: 'status', standalone: true, pure: false })
export class StatusLabelPipe implements PipeTransform {
  private host = inject(Host);
  transform(code: string | null | undefined): string { return code ? statusLabel(this.host.locale(), code) : ''; }
}

@Component({ selector: 'hrp-icon', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, template: `<span class="material-icons" aria-hidden="true" [style.font-size.px]="size" [style.color]="color">{{ name }}</span>`, styles: [':host{display:inline-flex;align-items:center}'] })
export class IconComponent { @Input({ required: true }) name = ''; @Input() size?: number; @Input() color?: string; }

@Component({
  selector: 'hrp-page-header', standalone: true,
  template: `<div class="hrp-page-head"><div><h1>{{ title }}</h1>@if (subtitle) {<p>{{ subtitle }}</p>}</div><div class="hrp-actions"><ng-content /></div></div>`,
})
export class PageHeaderComponent { @Input({ required: true }) title = ''; @Input() subtitle?: string; }

@Component({
  selector: 'hrp-stat-card', standalone: true, imports: [IconComponent],
  template: `<div class="hrp-card hrp-stat">
    @if (icon) { <span class="icon" [style.background]="bg" [style.color]="fg"><hrp-icon [name]="icon" /></span> }
    <span class="label">{{ label }}</span>
    @if (loading) { <span class="hrp-skeleton" style="height:36px;width:90px"></span> } @else { <span class="value">{{ value }}</span> }
    @if (hint) { <span class="hint">{{ hint }}</span> }
  </div>`,
})
export class StatCardComponent {
  @Input({ required: true }) label = ''; @Input() value: string | number | null = ''; @Input() hint?: string; @Input() icon?: string; @Input() loading = false;
  @Input() tone: 'primary' | 'success' | 'warning' | 'danger' | 'info' = 'primary';
  get bg() { return `var(--hrp-${this.tone === 'primary' ? 'primary' : this.tone}-soft)`; }
  get fg() { return `var(--hrp-${this.tone})`; }
}

@Component({
  selector: 'hrp-status-chip', standalone: true, imports: [NgClass, StatusLabelPipe],
  template: `@if (status) { <span class="hrp-chip" [ngClass]="tone">{{ status | status }}</span> }`,
})
export class StatusChipComponent {
  @Input() status?: string | null;
  get tone() { const t = STATUS_TONE[this.status ?? ''] ?? 'neutral'; return t === 'neutral' ? '' : t; }
}

@Component({
  selector: 'hrp-chip', standalone: true, imports: [NgClass],
  template: `<span class="hrp-chip" [ngClass]="tone === 'neutral' ? '' : tone"><ng-content /></span>`,
})
export class ChipComponent { @Input() tone: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' = 'primary'; }

@Component({
  selector: 'hrp-empty', standalone: true, imports: [IconComponent, TPipe],
  template: `<div class="hrp-empty"><hrp-icon [name]="icon" [size]="44" /><strong>{{ title || ('common.noData' | t) }}</strong><span>{{ hint || ('common.noDataHint' | t) }}</span><ng-content /></div>`,
})
export class EmptyComponent { @Input() icon = 'inbox'; @Input() title?: string; @Input() hint?: string; }

@Component({
  selector: 'hrp-error', standalone: true, imports: [IconComponent, TPipe],
  template: `<div class="hrp-empty"><hrp-icon name="error_outline" [size]="44" color="var(--hrp-danger)" /><strong>{{ message }}</strong><button class="hrp-btn" (click)="retry.emit()">{{ 'common.retry' | t }}</button></div>`,
  styles: ['.hrp-btn{border:1px solid var(--hrp-border-strong);background:var(--hrp-surface);color:var(--hrp-text);border-radius:10px;padding:8px 16px;font:inherit;font-weight:600;cursor:pointer}'],
})
export class ErrorComponent { @Input() message = ''; @Output() retry = new EventEmitter<void>(); }

@Component({ selector: 'hrp-skeleton-rows', standalone: true, template: `<div style="display:flex;flex-direction:column;gap:8px;padding:16px">@for (i of rowsArr; track i) { <div class="hrp-skeleton" [style.height.px]="height"></div> }</div>` })
export class SkeletonRowsComponent { @Input() rows = 6; @Input() height = 40; get rowsArr() { return Array.from({ length: this.rows }, (_, i) => i); } }
