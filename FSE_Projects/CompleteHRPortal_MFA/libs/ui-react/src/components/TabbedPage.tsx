import { type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { PageHeader } from './basics';

export interface TabDef {
  id: string;
  label: ReactNode;
  element: ReactNode;
  hidden?: boolean;
}

/** Page header + tab strip; the active tab lives in the ?tab= query parameter (deep-linkable). */
export function TabbedPage({
  title,
  subtitle,
  actions,
  tabs,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  tabs: TabDef[];
}) {
  const [sp, setSp] = useSearchParams();
  const visible = tabs.filter((t) => !t.hidden);
  const cur = visible.find((t) => t.id === sp.get('tab')) ?? visible[0];
  return (
    <>
      <div className="hrp-page" style={{ gap: 12, paddingBottom: 0 }}>
        <PageHeader title={title} subtitle={subtitle} actions={actions} />
        <Tabs
          value={cur?.id ?? false}
          onChange={(_, v) => {
            const n = new URLSearchParams(sp);
            n.set('tab', v);
            setSp(n, { replace: true });
          }}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: '1px solid var(--hrp-border)' }}
        >
          {visible.map((t) => (
            <Tab key={t.id} value={t.id} label={t.label} />
          ))}
        </Tabs>
      </div>
      <div key={cur?.id} style={{ animation: 'hrp-fade-in .25s ease backwards' }}>
        {cur?.element}
      </div>
    </>
  );
}
