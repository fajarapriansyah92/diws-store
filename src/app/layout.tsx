import type { Metadata } from 'next';
import './globals.css';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import MobileBottomNav from '@/components/MobileBottomNav';

export const metadata: Metadata = {
  title: 'DIWS STORE · Joki Dimana? Di WS Store Aja, Pasti WS (Winstreak)!',
  description:
    'Open Joki ML All Tier & Top-Up Diamond Mobile Legends Kilat 24 Jam. Joki dimana? Di WS Store aja, pasti WS (Winstreak)!',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen pb-16 antialiased selection:bg-purple-500/40 selection:text-fuchsia-100 lg:pb-0">
        {children}
        <MobileBottomNav />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
