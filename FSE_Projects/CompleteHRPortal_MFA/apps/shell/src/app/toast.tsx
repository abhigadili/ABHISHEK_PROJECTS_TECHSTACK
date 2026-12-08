import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import type { ToastKind } from '@hrp/remote-contract';

type Fn = (kind: ToastKind, message: string) => void;
const Ctx = createContext<Fn>(() => undefined);
export const useToastFn = () => useContext(Ctx);
export const toastBridge: { current: Fn } = { current: () => undefined };

/** Toasts with de-duplication (identical message within 2 s is shown once). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [item, setItem] = useState<{ kind: ToastKind; message: string; key: number } | null>(null);
  const last = useRef({ m: '', t: 0 });
  const toast = useCallback<Fn>((kind, message) => {
    const now = Date.now();
    if (last.current.m === message && now - last.current.t < 2000) return;
    last.current = { m: message, t: now };
    setItem({ kind, message, key: now });
  }, []);
  toastBridge.current = toast;
  const v = useMemo(() => toast, [toast]);
  return (
    <Ctx.Provider value={v}>
      {children}
      <Snackbar
        key={item?.key}
        open={!!item}
        autoHideDuration={4200}
        onClose={() => setItem(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        {item ? (
          <Alert
            severity={item.kind}
            variant="filled"
            onClose={() => setItem(null)}
            sx={{ minWidth: 280, boxShadow: 'var(--hrp-shadow-lg)' }}
          >
            {item.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </Ctx.Provider>
  );
}
