import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import ChildMobileBottomNav from '@/components/ChildMobileBottomNav';
import NoorBotWidget from '@/components/NoorBotWidget';
import ChildPhotoBackdrop from '@/components/ChildPhotoBackdrop';

export const metadata: Metadata = {
  title: 'NoorKids — Gamified Islamic Learning for Children',
  description:
    'An interactive, gamified Islamic education platform for kids. Learn, Interact, Practice, Earn, and Progress across Quran, Salah, Ramadan, Stories, and Character.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#FFF8E7] text-ink antialiased selection:bg-gold-light selection:text-amber-900 pb-16 md:pb-0">
        <AuthProvider>
          <ChildPhotoBackdrop />
          <Navbar />
          <main className="flex-1 flex flex-col">{children}</main>
          <ChildMobileBottomNav />
          <NoorBotWidget />
        </AuthProvider>
      </body>
    </html>
  );
}
