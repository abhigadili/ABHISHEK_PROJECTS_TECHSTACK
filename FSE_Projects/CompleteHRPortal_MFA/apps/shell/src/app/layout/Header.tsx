import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import IconButton from '@mui/material/IconButton';
import Badge from '@mui/material/Badge';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Divider from '@mui/material/Divider';
import Popover from '@mui/material/Popover';
import Tooltip from '@mui/material/Tooltip';
import Button from '@mui/material/Button';
import ListItemIcon from '@mui/material/ListItemIcon';
import { NAV, ROLE_LABELS, type NavItem } from '@hrp/api-contract';
import { LOCALES } from '@hrp/i18n';
import { Avatar, Icon, useT, useUser } from '@hrp/ui-react';
import { fmtDateTime } from '@hrp/utils';
import { http, session } from '../session';
import { usePrefs } from '../prefs';
import { useUi } from '../state/uiStore';
import { GlobalSearch } from './GlobalSearch';
import { useToastFn } from '../toast';

function flat(items: NavItem[], parent?: NavItem): (NavItem & { parentId?: string })[] {
  return items.flatMap((i) => (i.children ? flat(i.children, i) : [{ ...i, parentId: parent?.id }]));
}
const FLAT = flat(NAV);

function Breadcrumbs() {
  const loc = useLocation();
  const t = useT();
  const cur = FLAT.find((i) => i.path && loc.pathname.startsWith(i.path));
  const parent = cur?.parentId ? NAV.find((n) => n.id === cur.parentId) : undefined;
  const sub = cur?.path ? loc.pathname.slice(cur.path.length).split('/').filter(Boolean) : [];
  const isSpecial = loc.pathname.startsWith('/inbox')
    ? 'inbox'
    : loc.pathname.startsWith('/notifications')
    ? 'notifications'
    : loc.pathname.startsWith('/account')
    ? 'profile'
    : '';
  return (
    <nav className="crumbs" aria-label="breadcrumb">
      <Link to="/">
        <Icon name="home" size={18} />
      </Link>
      {parent && (
        <>
          <Icon name="chevron_right" size={16} />
          <span>{t(`nav.${parent.id}`, parent.label)}</span>
        </>
      )}
      {cur && (
        <>
          <Icon name="chevron_right" size={16} />
          <Link to={cur.path!}>{t(`nav.${cur.id}`, cur.label)}</Link>
        </>
      )}
      {sub.map((s, i) => (
        <span key={i} style={{ display: 'contents' }}>
          <Icon name="chevron_right" size={16} />
          <span style={{ textTransform: 'capitalize' }}>{decodeURIComponent(s).replace(/-/g, ' ')}</span>
        </span>
      ))}
      {isSpecial && (
        <>
          <Icon name="chevron_right" size={16} />
          <span>{t(`nav.${isSpecial}`, isSpecial)}</span>
        </>
      )}
    </nav>
  );
}

export function NotificationBell() {
  const t = useT();
  const qc = useQueryClient();
  const nav = useNavigate();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const count = useQuery({
    queryKey: ['notif-count'],
    queryFn: () => http.get<{ unread: number }>('/api/v1/notifications/me/unread-count'),
    refetchInterval: 60_000,
    retry: false,
  });
  const list = useQuery({
    queryKey: ['notif-list'],
    queryFn: () => http.get<any>('/api/v1/notifications/me', { size: 8 }),
    enabled: !!anchor,
  });
  const readAll = useMutation({
    mutationFn: () => http.post('/api/v1/notifications/read-all'),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notif-count'] });
      qc.invalidateQueries({ queryKey: ['notif-list'] });
    },
  });
  const readOne = useMutation({
    mutationFn: (id: string) => http.patch(`/api/v1/notifications/${id}/read`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notif-count'] });
      qc.invalidateQueries({ queryKey: ['notif-list'] });
    },
  });
  return (
    <>
      <Tooltip title={t('header.notifications')}>
        <IconButton onClick={(e) => setAnchor(e.currentTarget)} aria-label="notifications">
          <Badge badgeContent={count.data?.unread ?? 0} color="error" max={99}>
            <Icon name="notifications" />
          </Badge>
        </IconButton>
      </Tooltip>
      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { width: 380, maxWidth: '94vw' } }}
      >
        <div className="hrp-row" style={{ padding: '12px 16px' }}>
          <strong>{t('header.notifications')}</strong>
          <span className="hrp-spacer" />
          <Button size="small" onClick={() => readAll.mutate()}>
            {t('header.markAllRead')}
          </Button>
        </div>
        <Divider />
        <div style={{ maxHeight: 380, overflow: 'auto' }}>
          {(list.data?.content ?? []).map((n: any) => {
            const unread = !n.readAt && n.status !== 'READ';
            return (
              <button
                key={n.id}
                className="notif-row"
                style={{ background: unread ? 'var(--hrp-primary-soft)' : undefined }}
                onClick={() => {
                  if (unread) readOne.mutate(n.id);
                }}
              >
                <Icon name="circle" size={10} color={unread ? 'var(--hrp-primary)' : 'transparent'} />
                <span style={{ textAlign: 'left' }}>
                  <strong>{n.subject}</strong>
                  <br />
                  <span className="hrp-muted" style={{ fontSize: 12.5 }}>
                    {n.body}
                  </span>
                  <br />
                  <span className="hrp-muted" style={{ fontSize: 11 }}>
                    {fmtDateTime(n.createdAt)}
                  </span>
                </span>
              </button>
            );
          })}
          {list.data && list.data.content.length === 0 && (
            <div className="hrp-empty">
              <Icon name="notifications_none" size={40} />
              <span>{t('header.noNotifications')}</span>
            </div>
          )}
        </div>
        <Divider />
        <Button
          fullWidth
          onClick={() => {
            setAnchor(null);
            nav('/notifications');
          }}
          sx={{ py: 1.2 }}
        >
          {t('nav.notifications')}
        </Button>
      </Popover>
    </>
  );
}

const QUICK: { label: string; icon: string; to: string; roles?: string[] }[] = [
  { label: 'dash.applyLeave', icon: 'beach_access', to: '/tl/leave?tab=apply' },
  { label: 'dash.logTime', icon: 'timer', to: '/tl/timesheets' },
  { label: 'dash.submitExpense', icon: 'receipt_long', to: '/ps/expenses?new=1' },
  { label: 'dash.raiseTicket', icon: 'support_agent', to: '/ps/helpdesk?new=1' },
];

export function Header() {
  const t = useT();
  const nav = useNavigate();
  const user = useUser();
  const prefs = usePrefs();
  const toast = useToastFn();
  const { setMobileOpen, toggleCollapsed, collapsed } = useUi();
  const [userMenu, setUserMenu] = useState<HTMLElement | null>(null);
  const [quick, setQuick] = useState<HTMLElement | null>(null);
  const [langMenu, setLangMenu] = useState<HTMLElement | null>(null);
  const [helpMenu, setHelpMenu] = useState<HTMLElement | null>(null);
  const role = useMemo(() => user?.roles?.[0] ?? 'EMPLOYEE', [user]);
  const name = user?.fullName || user?.username || '';
  const nextTheme = prefs.themePref === 'light' ? 'dark' : prefs.themePref === 'dark' ? 'system' : 'light';
  return (
    <header className="hrp-header">
      <IconButton className="burger" onClick={() => setMobileOpen(true)} aria-label="menu">
        <Icon name="menu" />
      </IconButton>
      <IconButton className="collapse" onClick={toggleCollapsed} aria-label="toggle sidebar">
        <Icon name={collapsed ? 'menu_open' : 'menu'} style={{ transform: collapsed ? 'scaleX(-1)' : undefined }} />
      </IconButton>
      <Breadcrumbs />
      <span className="hrp-spacer" />
      <GlobalSearch />
      <Tooltip title={t('header.quick')}>
        <IconButton className="hdr-opt" onClick={(e) => setQuick(e.currentTarget)} aria-label="quick actions">
          <Icon name="bolt" />
        </IconButton>
      </Tooltip>
      <Menu anchorEl={quick} open={!!quick} onClose={() => setQuick(null)}>
        {QUICK.map((q) => (
          <MenuItem
            key={q.to}
            onClick={() => {
              setQuick(null);
              nav(q.to);
            }}
          >
            <ListItemIcon>
              <Icon name={q.icon} />
            </ListItemIcon>
            {t(q.label)}
          </MenuItem>
        ))}
      </Menu>
      <Tooltip title={t('common.language')}>
        <Button
          color="inherit"
          onClick={(e) => setLangMenu(e.currentTarget)}
          startIcon={<Icon name="translate" />}
          sx={{ minWidth: 0, textTransform: 'uppercase' }}
        >
          {prefs.locale}
        </Button>
      </Tooltip>
      <Menu anchorEl={langMenu} open={!!langMenu} onClose={() => setLangMenu(null)}>
        {LOCALES.map((l) => (
          <MenuItem
            key={l.code}
            selected={l.code === prefs.locale}
            onClick={() => {
              prefs.setLocale(l.code);
              setLangMenu(null);
            }}
          >
            {l.label}
          </MenuItem>
        ))}
      </Menu>
      <Tooltip title={`${t('common.theme')}: ${t('common.' + prefs.themePref)}`}>
        <IconButton onClick={() => prefs.setThemePref(nextTheme)} aria-label="theme">
          <Icon
            name={
              prefs.themePref === 'dark' ? 'dark_mode' : prefs.themePref === 'light' ? 'light_mode' : 'brightness_auto'
            }
          />
        </IconButton>
      </Tooltip>
      <Tooltip title={t('common.help')}>
        <IconButton className="hdr-opt" onClick={(e) => setHelpMenu(e.currentTarget)} aria-label="help">
          <Icon name="help_outline" />
        </IconButton>
      </Tooltip>
      <Menu anchorEl={helpMenu} open={!!helpMenu} onClose={() => setHelpMenu(null)}>
        <MenuItem
          onClick={() => {
            setHelpMenu(null);
            nav('/ps/helpdesk?tab=faq');
          }}
        >
          <ListItemIcon>
            <Icon name="help" />
          </ListItemIcon>
          FAQ
        </MenuItem>
        <MenuItem
          onClick={() => {
            setHelpMenu(null);
            nav('/ps/helpdesk?tab=kb');
          }}
        >
          <ListItemIcon>
            <Icon name="menu_book" />
          </ListItemIcon>
          Knowledge base
        </MenuItem>
        <MenuItem
          onClick={() => {
            setHelpMenu(null);
            nav('/ps/helpdesk?new=1');
          }}
        >
          <ListItemIcon>
            <Icon name="support_agent" />
          </ListItemIcon>
          {t('dash.raiseTicket')}
        </MenuItem>
      </Menu>
      <NotificationBell />
      <button className="userbtn" onClick={(e) => setUserMenu(e.currentTarget)} aria-label="account">
        <Avatar name={name} />
        <span className="who">
          <strong>{name}</strong>
          <small>{t(`role.${role}`, ROLE_LABELS[role] ?? role)}</small>
        </span>
        <Icon name="expand_more" />
      </button>
      <Menu anchorEl={userMenu} open={!!userMenu} onClose={() => setUserMenu(null)}>
        <MenuItem
          onClick={() => {
            setUserMenu(null);
            nav('/ess/profile');
          }}
        >
          <ListItemIcon>
            <Icon name="account_circle" />
          </ListItemIcon>
          {t('header.profile')}
        </MenuItem>
        <MenuItem
          onClick={() => {
            setUserMenu(null);
            nav('/account');
          }}
        >
          <ListItemIcon>
            <Icon name="security" />
          </ListItemIcon>
          {t('header.security')}
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={async () => {
            setUserMenu(null);
            await session.logout();
            toast('info', t('toast.loggedOut'));
            nav('/login');
          }}
        >
          <ListItemIcon>
            <Icon name="logout" />
          </ListItemIcon>
          {t('auth.signOut')}
        </MenuItem>
      </Menu>
    </header>
  );
}
