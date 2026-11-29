'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Compass, BookOpen, Trophy, MessageCircle } from 'lucide-react';

export default function ChildMobileBottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  // Only display for CHILD users
  if (!user || user.role !== 'CHILD') {
    return null;
  }

  const navItems = [
    {
      label: 'My Island',
      href: '/child/dashboard',
      icon: Compass,
      active: pathname === '/child/dashboard',
    },
    {
      label: 'Paths',
      href: '/child/courses',
      icon: BookOpen,
      active: pathname.startsWith('/child/courses') || pathname.startsWith('/child/lessons'),
    },
    {
      label: 'Trophies',
      href: '/child/badges',
      icon: Trophy,
      active: pathname.startsWith('/child/badges'),
    },
    {
      label: 'NoorBot',
      href: '/child/chat',
      icon: MessageCircle,
      active: pathname.startsWith('/child/chat'),
    },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-amber-100 shadow-lg px-2 py-1.5 safe-bottom">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center py-1 px-3 rounded-xl transition-all ${
                item.active
                  ? 'text-teal font-extrabold bg-teal-50 scale-105'
                  : 'text-ink-light font-medium hover:text-ink'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${item.active ? 'text-teal stroke-[2.5]' : 'stroke-2'}`} />
                {item.active && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-gold rounded-full ring-2 ring-white" />
                )}
              </div>
              <span className="text-[11px] mt-0.5">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
