'use client';
import type { ReactNode } from 'react';
import { BridgeProvider } from '@ecom/next-bridge';

export function Providers({ children }: { children: ReactNode }) {
  return <BridgeProvider unit="mfe_checkout" basePath="/mfe-checkout">{children}</BridgeProvider>;
}
