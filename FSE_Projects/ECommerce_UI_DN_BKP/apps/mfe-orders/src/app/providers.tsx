'use client';
import type { ReactNode } from 'react';
import { BridgeProvider } from '@ecom/next-bridge';

export function Providers({ children }: { children: ReactNode }) {
  return <BridgeProvider unit="mfe_orders" basePath="/mfe-orders">{children}</BridgeProvider>;
}
