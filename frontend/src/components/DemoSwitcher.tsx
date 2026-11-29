'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { UserCheck, ChevronDown, Sparkles } from 'lucide-react';

interface DemoSwitcherProps {
  compact?: boolean;
}

export function DemoSwitcher({ compact = false }: DemoSwitcherProps = {}) {
  const { user, demoLogin } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSwitch = async (role: 'CHILD_OMAR' | 'CHILD_SARA' | 'PARENT' | 'ADMIN') => {
    setIsOpen(false);
    await demoLogin(role);
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 bg-white/80 hover:bg-white text-ink border border-amber-200 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm transition-all"
        title="Switch Demo Role"
      >
        <Sparkles className="w-3.5 h-3.5 text-gold" />
        <span className={compact ? 'hidden' : 'hidden sm:inline'}>Demo Switcher</span>
        <ChevronDown className="w-3 h-3 text-ink-light" />
      </button>

      {isOpen && (
        <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-2xl shadow-xl bg-white ring-1 ring-black/5 divide-y divide-amber-100 focus:outline-none z-50">
          <div className="p-2 text-xs font-bold text-ink-light uppercase tracking-wider">
            Switch Demo Account
          </div>
          <div className="py-1">
            <button
              onClick={() => handleSwitch('CHILD_OMAR')}
              className="w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-cream transition-colors rounded-xl"
            >
              <div>
                <div className="font-bold text-ink flex items-center gap-1.5">
                  <span>👦</span> Omar (Child, Age 9)
                </div>
                <div className="text-[10px] text-teal font-semibold">235 XP • Level 3 • Streak 5</div>
              </div>
              {user?.email === 'omar@noorkids.com' && <span className="text-teal font-bold text-xs">✓</span>}
            </button>

            <button
              onClick={() => handleSwitch('CHILD_SARA')}
              className="w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-cream transition-colors rounded-xl"
            >
              <div>
                <div className="font-bold text-ink flex items-center gap-1.5">
                  <span>👧</span> Sara (Child, Age 7)
                </div>
                <div className="text-[10px] text-amber-700 font-semibold">40 XP • Locked Badge Progress</div>
              </div>
              {user?.email === 'sara@noorkids.com' && <span className="text-teal font-bold text-xs">✓</span>}
            </button>

            <button
              onClick={() => handleSwitch('PARENT')}
              className="w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-cream transition-colors rounded-xl"
            >
              <div>
                <div className="font-bold text-ink flex items-center gap-1.5">
                  <span>👨‍👩‍👧</span> Dr. Fatima (Parent)
                </div>
                <div className="text-[10px] text-ink-light">Family Analytics & Photos</div>
              </div>
              {user?.role === 'PARENT' && <span className="text-teal font-bold text-xs">✓</span>}
            </button>

            <button
              onClick={() => handleSwitch('ADMIN')}
              className="w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-cream transition-colors rounded-xl"
            >
              <div>
                <div className="font-bold text-ink flex items-center gap-1.5">
                  <span>👑</span> Ustadh Zayd (Admin)
                </div>
                <div className="text-[10px] text-ink-light">Curriculum & Stats</div>
              </div>
              {user?.role === 'ADMIN' && <span className="text-teal font-bold text-xs">✓</span>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DemoSwitcher;
