'use client';

import dynamic from 'next/dynamic';

// The portal is a client-only app: its first render reads location.hash and
// localStorage (active tab, remembered member) and the mock backend is an
// in-browser singleton, so it is never server-rendered.
const AppRoot = dynamic(() => import('@/AppRoot'), { ssr: false });

export default function ClientApp() {
  return <AppRoot />;
}
