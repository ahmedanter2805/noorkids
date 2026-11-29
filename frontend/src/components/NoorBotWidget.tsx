'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { MessageCircle } from 'lucide-react';

export default function NoorBotWidget() {
  const pathname = usePathname();
  const { user } = useAuth();

  // Only show floating launcher for child role and not already on /child/chat
  if (!user || user.role !== 'CHILD' || pathname === '/child/chat') {
    return null;
  }

  return (
    <Link
      href="/child/chat"
      className="hidden md:flex fixed bottom-6 right-6 z-40 items-center gap-2 bg-teal hover:bg-teal-hover text-white py-3 px-5 rounded-full shadow-bubbly hover:scale-105 transition-all select-none"
      title="Ask NoorBot"
    >
      <span className="text-xl">🤖</span>
      <span className="font-extrabold text-sm">Ask NoorBot</span>
    </Link>
  );
}
