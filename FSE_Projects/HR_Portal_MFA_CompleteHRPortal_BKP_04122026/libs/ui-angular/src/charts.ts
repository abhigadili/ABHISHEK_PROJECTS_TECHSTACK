import { Component, Input, computed, inject, input } from '@angular/core';
import { NgxEchartsDirective } from 'ngx-echarts';
import type { EChartsOption } from 'echarts';
import { CHART_COLORS } from '@hrp/design-tokens';
import { Host } from './host';
import { EmptyComponent, ErrorComponent } from './basics';

export interface Datum { name: string; value?: number; [k: string]: any }
const css = (v: string) => (typeof document === 'undefined' ? '' : getComputedStyle(document.documentElement).getPropertyValue(v).trim());

/** Builds ECharts options that follow the shared design tokens (light/dark). */
export function chartTheme() {
  return { text: css('--hrp-text-muted') || '#64748b', grid: css('--hrp-border') || '#e2e8f0', surface: css('--hrp-surface') || '#fff', fg: css('--hrp-text') || '#0f172a' };
}
const base = (): EChartsOption => {
  const t = chartTheme();
  return { color: CHART_COLORS, textStyle: { fontFamily: 'Inter, system-ui, sans-serif', color: t.text }, tooltip: { backgroundColor: t.surface, borderColor: t.grid, textStyle: { color: t.fg, fontSize: 12 } } };
};
export function barOption(data: Datum[], series: { key: string; label?: string }[], o: { stacked?: boolean; horizontal?: boolean } = {}): EChartsOption {
  const t = chartTheme();
  const cat = { type: 'category' as const, data: data.map((d) => d.name), axisLine: { lineStyle: { color: t.grid } }, axisLabel: { color: t.text, interval: 0, rotate: data.length > 6 ? 25 : 0, width: 90, overflow: 'truncate' as const } };
  const val = { type: 'value' as const, splitLine: { lineStyle: { color: t.grid } }, axisLabel: { color: t.text } };
  return { ...base(), grid: { left: 8, right: 16, top: series.length > 1 ? 36 : 12, bottom: 8, containLabel: true }, tooltip: { ...(base().tooltip as object), trigger: 'axis' }, legend: series.length > 1 ? { top: 0, textStyle: { color: t.text } } : undefined,
    xAxis: o.horizontal ? val : cat, yAxis: o.horizontal ? { ...cat, inverse: true } : val,
    series: series.map((s) => ({ type: 'bar' as const, name: s.label ?? s.key, data: data.map((d) => d[s.key] as number), stack: o.stacked ? 'a' : undefined, barMaxWidth: 36, itemStyle: { borderRadius: o.horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0] } })) };
}
export function lineOption(data: Datum[], series: { key: string; label?: string }[], o: { area?: boolean } = {}): EChartsOption {
  const t = chartTheme();
  return { ...base(), grid: { left: 8, right: 16, top: series.length > 1 ? 36 : 12, bottom: 8, containLabel: true }, tooltip: { ...(base().tooltip as object), trigger: 'axis' }, legend: series.length > 1 ? { top: 0, textStyle: { color: t.text } } : undefined,
    xAxis: { type: 'category', boundaryGap: false, data: data.map((d) => d.name), axisLine: { lineStyle: { color: t.grid } }, axisLabel: { color: t.text } }, yAxis: { type: 'value', splitLine: { lineStyle: { color: t.grid } }, axisLabel: { color: t.text } },
    series: series.map((s) => ({ type: 'line' as const, name: s.label ?? s.key, data: data.map((d) => d[s.key] as number), smooth: true, symbolSize: 6, areaStyle: o.area ? { opacity: 0.14 } : undefined, lineStyle: { width: 2.5 } })) };
}
export function donutOption(data: Datum[]): EChartsOption {
  const t = chartTheme();
  return { ...base(), tooltip: { ...(base().tooltip as object), trigger: 'item' }, legend: { bottom: 0, textStyle: { color: t.text } },
    series: [{ type: 'pie', radius: ['52%', '78%'], center: ['50%', '44%'], avoidLabelOverlap: true, itemStyle: { borderColor: t.surface, borderWidth: 2, borderRadius: 6 }, label: { show: false }, data: data.filter((d) => (d.value ?? 0) > 0).map((d) => ({ name: d.name, value: d.value as number })) }] };
}

@Component({
  selector: 'hrp-chart-card', standalone: true, imports: [NgxEchartsDirective, EmptyComponent, ErrorComponent],
  template: `<div class="hrp-card" style="display:flex;flex-direction:column;gap:8px">
    <div class="hrp-row"><div><div class="hrp-card-title" style="margin:0">{{ title() }}</div>@if (subtitle()) {<div class="hrp-muted" style="font-size:12px">{{ subtitle() }}</div>}</div><span class="hrp-spacer"></span><ng-content /></div>
    <div [style.height.px]="height()" style="min-width:0">
      @if (loading()) { <div class="hrp-skeleton" style="height:100%"></div> }
      @else if (error()) { <hrp-error [message]="error()" /> }
      @else if (empty()) { <hrp-empty icon="bar_chart" /> }
      @else { <div echarts [options]="themed()" [autoResize]="true" style="height:100%;width:100%"></div> }
    </div></div>`,
})
export class ChartCardComponent {
  private host = inject(Host);
  title = input.required<string>();
  subtitle = input<string>('');
  option = input.required<EChartsOption>();
  height = input(280);
  loading = input(false);
  error = input('');
  empty = input(false);
  themed = computed(() => { this.host.theme(); return this.option(); });
}
