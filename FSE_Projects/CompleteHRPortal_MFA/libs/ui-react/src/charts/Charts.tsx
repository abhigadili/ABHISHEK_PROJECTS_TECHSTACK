import { type ReactNode } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Skeleton from '@mui/material/Skeleton';
import { CHART_COLORS } from '@hrp/design-tokens';
import { EmptyState, ErrorState } from '../components/basics';

export interface Datum {
  name: string;
  value?: number;
  [k: string]: any;
}

export function ChartCard({
  title,
  subtitle,
  actions,
  loading,
  error,
  empty,
  height = 280,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  loading?: boolean;
  error?: unknown;
  empty?: boolean;
  height?: number;
  children: ReactNode;
}) {
  return (
    <div className="hrp-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div className="hrp-row">
        <div>
          <div className="hrp-card-title" style={{ margin: 0 }}>
            {title}
          </div>
          {subtitle && (
            <div className="hrp-muted" style={{ fontSize: 12 }}>
              {subtitle}
            </div>
          )}
        </div>
        <span className="hrp-spacer" />
        {actions}
      </div>
      <div style={{ height, minWidth: 0 }}>
        {loading ? (
          <Skeleton variant="rounded" height={height} />
        ) : error ? (
          <ErrorState error={error} />
        ) : empty ? (
          <EmptyState icon="bar_chart" />
        ) : (
          children
        )}
      </div>
    </div>
  );
}

const axis = { stroke: 'var(--hrp-text-muted)', fontSize: 12 };
const tip = {
  contentStyle: {
    background: 'var(--hrp-surface)',
    border: '1px solid var(--hrp-border)',
    borderRadius: 10,
    color: 'var(--hrp-text)',
    fontSize: 12,
  },
  labelStyle: { color: 'var(--hrp-text)' },
};

export function BarCard({
  data,
  series,
  stacked,
  horizontal,
  ...p
}: { data: Datum[]; series: { key: string; label?: string }[]; stacked?: boolean; horizontal?: boolean } & Omit<
  Parameters<typeof ChartCard>[0],
  'children' | 'empty'
>) {
  return (
    <ChartCard {...p} empty={!data.length}>
      <ResponsiveContainer>
        <BarChart
          data={data}
          layout={horizontal ? 'vertical' : 'horizontal'}
          margin={{ left: horizontal ? 24 : 0, right: 8 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--hrp-border)"
            vertical={!!horizontal}
            horizontal={!horizontal}
          />
          {horizontal ? (
            <XAxis type="number" {...axis} />
          ) : (
            <XAxis
              dataKey="name"
              {...axis}
              interval={0}
              angle={data.length > 5 ? -25 : 0}
              textAnchor={data.length > 5 ? 'end' : 'middle'}
              height={data.length > 5 ? 70 : 30}
              tickFormatter={(v: string) => (String(v).length > 14 ? String(v).slice(0, 13) + '…' : v)}
            />
          )}
          {horizontal ? <YAxis type="category" dataKey="name" width={110} {...axis} /> : <YAxis {...axis} />}
          <Tooltip {...tip} cursor={{ fill: 'var(--hrp-surface-2)' }} />
          {series.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
          {series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.label ?? s.key}
              fill={CHART_COLORS[i % CHART_COLORS.length]}
              radius={horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0]}
              stackId={stacked ? 'a' : undefined}
              maxBarSize={44}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function LineCard({
  data,
  series,
  area,
  ...p
}: { data: Datum[]; series: { key: string; label?: string }[]; area?: boolean } & Omit<
  Parameters<typeof ChartCard>[0],
  'children' | 'empty'
>) {
  const C: any = area ? AreaChart : LineChart;
  return (
    <ChartCard {...p} empty={!data.length}>
      <ResponsiveContainer>
        <C data={data} margin={{ right: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--hrp-border)" vertical={false} />
          <XAxis dataKey="name" {...axis} />
          <YAxis {...axis} />
          <Tooltip {...tip} />
          {series.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
          {series.map((s, i) =>
            area ? (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label ?? s.key}
                stroke={CHART_COLORS[i % CHART_COLORS.length]}
                fill={CHART_COLORS[i % CHART_COLORS.length]}
                fillOpacity={0.15}
                strokeWidth={2}
              />
            ) : (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label ?? s.key}
                stroke={CHART_COLORS[i % CHART_COLORS.length]}
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            )
          )}
        </C>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function DonutCard({
  data,
  ...p
}: { data: Datum[] } & Omit<Parameters<typeof ChartCard>[0], 'children' | 'empty'>) {
  const rows = data.filter((d) => (d.value ?? 0) > 0);
  return (
    <ChartCard {...p} empty={!rows.length}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={rows}
            dataKey="value"
            nameKey="name"
            innerRadius="58%"
            outerRadius="85%"
            paddingAngle={2}
            stroke="var(--hrp-surface)"
          >
            {rows.map((_, i) => (
              <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip {...tip} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
