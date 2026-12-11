'use client';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, useT } from '@ecom/ui-react';

export default function OrdersLayout({ children }: { children: ReactNode }) {
  const t = useT(); const path = usePathname();
  const tabs = [{ href: '/orders', label: 'My orders', icon: 'receipt', on: path === '/orders' || /^\/orders\/(?!returns|track)/.test(path) }, { href: '/orders/returns', label: 'Returns & refunds', icon: 'refund', on: path.startsWith('/orders/returns') }, { href: '/orders/track', label: 'Track a parcel', icon: 'truck', on: path.startsWith('/orders/track') }];
  return <div className="container page"><div className="tabs mb-2" role="navigation" aria-label={t('Orders')}>{tabs.map((x) => <Link key={x.href} href={x.href} className="tab" aria-current={x.on ? 'page' : undefined} style={{ display: 'inline-flex', gap: 6, alignItems: 'center', ...(x.on ? { background: 'var(--surface)', color: 'var(--accent-text)', boxShadow: 'var(--shadow-sm, none)' } : {}) }}><Icon name={x.icon} size={16} />{t(x.label)}</Link>)}</div>{children}</div>;
}
