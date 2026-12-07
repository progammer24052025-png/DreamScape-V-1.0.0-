import type { Metadata, Viewport } from 'next';
import { PwaProvider } from '@/components/pwa/PwaProvider';
import '@/styles/globals.css';
import '@/styles/game.css';

export const metadata: Metadata = {
  title: {
    default: 'DreamScape — build a world that remembers you',
    template: '%s | DreamScape',
  },
  description:
    'A calm, installable world-building game. Design your own island, raise companion creatures, plant memories and discover dream islands from other travellers.',
  applicationName: 'DreamScape',
  keywords: [
    'cozy game',
    'world builder',
    'virtual pets',
    'island builder',
    'pwa',
    'relaxing game',
  ],
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    title: 'DreamScape',
    statusBarStyle: 'black-translucent',
  },
  formatDetection: { telephone: false },
  openGraph: {
    type: 'website',
    siteName: 'DreamScape',
    title: 'DreamScape — build a world that remembers you',
    description:
      'Design your own dream island, raise companion creatures, plant memories and discover other travellers\u2019 worlds.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#0d1030',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="ds-app">
        <PwaProvider>{children}</PwaProvider>
      </body>
    </html>
  );
}
