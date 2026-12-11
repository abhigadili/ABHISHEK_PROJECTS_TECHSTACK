import type { ReactNode } from 'react';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { THEME_BOOT_SCRIPT } from '@ecom/design-tokens';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/noto-sans-telugu/400.css';
import '@fontsource/noto-sans-telugu/700.css';
import '@fontsource/noto-sans-devanagari/400.css';
import '@fontsource/noto-sans-devanagari/700.css';
import '../../../../libs/design-tokens/src/ui.css';
import { Providers } from './providers';

export const metadata: Metadata = { title: 'ShopSphere — Checkout' };
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} /></head>
      <body style={{ background: 'transparent' }}>
        <Suspense fallback={null}><Providers>{children}</Providers></Suspense>
      </body>
    </html>
  );
}
