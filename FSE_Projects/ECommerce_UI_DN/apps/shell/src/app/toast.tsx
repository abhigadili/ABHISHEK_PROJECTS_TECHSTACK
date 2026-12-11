import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@ecom/ui-react';
import type { ToastKind } from '@ecom/remote-contract';
import { t } from '@ecom/i18n';

interface Toast { id: number; kind: ToastKind; message: string }
const Ctx = createContext<(k: ToastKind, m: string) => void>(() => undefined);
export let toastFn: (k: ToastKind, m: string) => void = () => undefined;
export const useToast = () => useContext(Ctx);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]); const n = useRef(0);
  const push = useCallback((kind: ToastKind, message: string) => { const id = ++n.current; setItems((x) => [...x.slice(-3), { id, kind, message }]); setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), kind === 'error' ? 7000 : 4000); }, []);
  useEffect(() => { toastFn = push; }, [push]);
  const icon = { success: 'check', error: 'alert', info: 'info', warning: 'alert' } as const;
  return <Ctx.Provider value={push}>{children}<div className="toasts" role="region" aria-live="polite" aria-label={t('Notifications')}>{items.map((i) => <div key={i.id} className={'toast ' + i.kind} role={i.kind === 'error' ? 'alert' : 'status'}><Icon name={icon[i.kind]} /><div style={{ flex: 1 }}>{i.message}</div><button className="btn ghost icon sm" aria-label={t('Close')} onClick={() => setItems((x) => x.filter((y) => y.id !== i.id))}><Icon name="close" size={14} /></button></div>)}</div></Ctx.Provider>;
}
