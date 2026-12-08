import { useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import Tooltip from '@mui/material/Tooltip';
import Drawer from '@mui/material/Drawer';
import useMediaQuery from '@mui/material/useMediaQuery';
import { NAV, filterNav, type NavItem } from '@hrp/api-contract';
import { Icon, useT, useUser } from '@hrp/ui-react';
import { session } from '../session';
import { useUi } from '../state/uiStore';
import { APP_TITLE } from '../config';

function Item({ item, collapsed, depth = 0 }: { item: NavItem; collapsed: boolean; depth?: number }) {
  const t = useT();
  const loc = useLocation();
  const { openGroups, toggleGroup, setMobileOpen } = useUi();
  const label = t(`nav.${item.id}`, item.label);
  const activeChild = item.children?.some((c) => c.path && loc.pathname.startsWith(c.path));
  if (item.children) {
    const open = (openGroups[item.id] ?? false) || (!!activeChild && !collapsed);
    return (
      <div>
        <Tooltip title={collapsed ? label : ''} placement="right">
          <button
            className={`nav-row ${activeChild ? 'has-active' : ''}`}
            onClick={() => toggleGroup(item.id, !open)}
            aria-expanded={open}
          >
            <Icon name={item.icon} />
            {!collapsed && <span className="lbl">{label}</span>}
            {!collapsed && (
              <Icon
                name="expand_more"
                style={{
                  transition: 'transform .2s',
                  transform: open ? 'rotate(180deg)' : 'none',
                  marginLeft: 'auto',
                  opacity: 0.7,
                }}
              />
            )}
          </button>
        </Tooltip>
        <div className="nav-sub" style={{ gridTemplateRows: open && !collapsed ? '1fr' : '0fr' }}>
          <div style={{ overflow: 'hidden' }}>
            {item.children.map((c) => (
              <Item key={c.id} item={c} collapsed={collapsed} depth={depth + 1} />
            ))}
          </div>
        </div>
      </div>
    );
  }
  return (
    <Tooltip title={collapsed ? label : ''} placement="right">
      <span style={{ display: 'block' }}>
        <NavLink
          to={item.path!}
          className={({ isActive }) => `nav-row ${depth ? 'child' : ''} ${isActive ? 'active' : ''}`}
          onClick={() => setMobileOpen(false)}
        >
          <Icon name={item.icon} />
          {!collapsed && <span className="lbl">{label}</span>}
        </NavLink>
      </span>
    </Tooltip>
  );
}

function Content({ collapsed }: { collapsed: boolean }) {
  const user = useUser();
  const t = useT();
  const items = useMemo(() => filterNav(NAV, session.hasRole), [user]);
  return (
    <div className="side">
      <div className="brand">
        <span className="logo">
          <Icon name="diversity_3" />
        </span>
        {!collapsed && <span className="name">{t('app.name', APP_TITLE)}</span>}
      </div>
      <nav aria-label="Main">
        {items.map((i) => (
          <Item key={i.id} item={i} collapsed={collapsed} />
        ))}
      </nav>
    </div>
  );
}

export function Sidebar() {
  const { collapsed, mobileOpen, setMobileOpen } = useUi();
  const mobile = useMediaQuery('(max-width: 960px)');
  if (mobile)
    return (
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: 280, background: 'var(--hrp-sidebar-bg)' } }}
      >
        <Content collapsed={false} />
      </Drawer>
    );
  return (
    <aside
      className="hrp-sidebar"
      style={{ width: collapsed ? 'var(--hrp-sidebar-w-collapsed)' : 'var(--hrp-sidebar-w)' }}
    >
      <Content collapsed={collapsed} />
    </aside>
  );
}
