import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'ReactorCX · Comcast Loyalty Demo',
  icons: { icon: [{ url: '/favicon.ico', sizes: 'any' }] },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full">
        <div id="root" className="h-full">{children}</div>
      </body>
    </html>
  );
}
