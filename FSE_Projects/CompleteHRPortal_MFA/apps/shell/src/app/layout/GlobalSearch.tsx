import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Popper from '@mui/material/Popper';
import Paper from '@mui/material/Paper';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import InputBase from '@mui/material/InputBase';
import CircularProgress from '@mui/material/CircularProgress';
import { Icon, useT } from '@hrp/ui-react';
import { debounce } from '@hrp/utils';
import { http } from '../session';

interface Hit {
  kind: string;
  icon: string;
  title: string;
  sub?: string;
  to: string;
}

async function search(q: string): Promise<Hit[]> {
  const safe = async <T,>(p: Promise<T>): Promise<T | null> => {
    try {
      return await p;
    } catch {
      return null;
    }
  };
  const [emps, projs, custs, kb] = await Promise.all([
    safe(http.get<any>('/api/v1/employees/directory', { q, size: 5 })),
    safe(http.get<any>('/api/v1/projects', { q, size: 4 })),
    safe(http.get<any>('/api/v1/customers', { q, size: 4 })),
    safe(http.get<any>('/api/v1/helpdesk/kb-articles', { q, size: 3 })),
  ]);
  const hits: Hit[] = [];
  emps?.content?.forEach((e: any) =>
    hits.push({
      kind: 'Employee',
      icon: 'person',
      title: e.fullName,
      sub: e.workEmail,
      to: `/ess/directory?q=${encodeURIComponent(e.fullName)}`,
    })
  );
  projs?.content?.forEach((p: any) =>
    hits.push({
      kind: 'Project',
      icon: 'work',
      title: p.name,
      sub: p.code,
      to: `/wf/projects?q=${encodeURIComponent(p.name)}`,
    })
  );
  custs?.content?.forEach((c: any) =>
    hits.push({
      kind: 'Customer',
      icon: 'business',
      title: c.name,
      sub: c.industry,
      to: `/wf/customers?q=${encodeURIComponent(c.name)}`,
    })
  );
  kb?.content?.forEach((a: any) =>
    hits.push({
      kind: 'Knowledge base',
      icon: 'menu_book',
      title: a.title,
      sub: a.category,
      to: `/ps/helpdesk?tab=kb&q=${encodeURIComponent(a.title)}`,
    })
  );
  return hits;
}

export function GlobalSearch() {
  const t = useT();
  const nav = useNavigate();
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);
  const setQD = useRef(debounce((v: string) => setQ(v), 300)).current;
  const res = useQuery({ queryKey: ['global-search', q], queryFn: () => search(q), enabled: q.trim().length >= 2 });
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        anchor.current?.querySelector('input')?.focus();
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  return (
    <ClickAwayListener onClickAway={() => setOpen(false)}>
      <div ref={anchor} className="hrp-gsearch">
        <Icon name="search" />
        <InputBase
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setQD(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={t('header.search')}
          inputProps={{ 'aria-label': 'global search' }}
          sx={{ flex: 1, fontSize: 14 }}
        />
        <kbd>Ctrl K</kbd>
        <Popper
          open={open && q.trim().length >= 2}
          anchorEl={anchor.current}
          placement="bottom-start"
          style={{ zIndex: 1300, width: anchor.current?.offsetWidth }}
        >
          <Paper elevation={8} sx={{ mt: 1, maxHeight: 420, overflow: 'auto', border: '1px solid var(--hrp-border)' }}>
            {res.isFetching && (
              <div style={{ padding: 12 }}>
                <CircularProgress size={18} />
              </div>
            )}
            {!res.isFetching && res.data?.length === 0 && (
              <div className="hrp-muted" style={{ padding: 16 }}>
                {t('common.noData')}
              </div>
            )}
            {res.data?.map((h, i) => (
              <button
                key={i}
                className="gs-hit"
                onClick={() => {
                  setOpen(false);
                  setText('');
                  setQ('');
                  nav(h.to);
                }}
              >
                <Icon name={h.icon} />
                <span style={{ minWidth: 0 }}>
                  <strong>{h.title}</strong>
                  <br />
                  <span className="hrp-muted" style={{ fontSize: 12 }}>
                    {h.kind}
                    {h.sub ? ` · ${h.sub}` : ''}
                  </span>
                </span>
              </button>
            ))}
          </Paper>
        </Popper>
      </div>
    </ClickAwayListener>
  );
}
