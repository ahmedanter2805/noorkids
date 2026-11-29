'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import RoleGuard from '@/components/RoleGuard';
import { api, Badge } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Trophy, ArrowLeft, Sparkles, Lock, CheckCircle2 } from 'lucide-react';

export default function ChildBadgesPage() {
  const { user } = useAuth();
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBadges() {
      try {
        const res = await api.getChildBadges();
        setBadges(res.badges || []);
      } catch (err) {
        console.error('Failed to load badges', err);
      } finally {
        setLoading(false);
      }
    }
    if (user?.role === 'CHILD') {
      loadBadges();
    }
  }, [user]);

  return (
    <RoleGuard allowedRoles={['CHILD']}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/child/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-teal hover:underline mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to My Island
        </Link>

        {/* Trophy Room Header */}
        <div className="bg-white rounded-[20px] p-6 sm:p-8 shadow-card-warm border border-amber-100 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gold-light border-2 border-gold/40 flex items-center justify-center text-3xl shadow-sm">
              🏆
            </div>
            <div>
              <div className="inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider text-amber-900 mb-1">
                <Sparkles className="w-3.5 h-3.5 text-gold" />
                Islamic Trophy Room
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-ink">My Sacred Badges</h1>
              <p className="text-xs sm:text-sm text-ink-light">
                Earn XP, recite beautiful Surahs, and master daily prayers to light up each badge!
              </p>
            </div>
          </div>

          <div className="bg-cream px-5 py-3 rounded-2xl border border-amber-200 text-center sm:text-right">
            <div className="text-2xl font-black text-teal">
              {badges.filter((b) => b.is_unlocked).length} / {badges.length}
            </div>
            <div className="text-xs font-bold text-ink-light">Badges Unlocked</div>
          </div>
        </div>

        {/* Badges Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {badges.map((b) => {
            const isUnlocked = b.is_unlocked;
            const progress = b.progress_percentage || 0;

            return (
              <div
                key={b.id}
                className={`rounded-[20px] p-6 border transition-all flex flex-col justify-between ${
                  isUnlocked
                    ? 'bg-white shadow-card-gold border-gold/50'
                    : 'bg-white/80 shadow-card-warm border-amber-100 opacity-90'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`text-4xl p-3 rounded-2xl ${
                        isUnlocked
                          ? 'bg-gold-light border border-gold/40 shadow-sm animate-bounce-gentle'
                          : 'bg-slate-100 filter grayscale contrast-50'
                      }`}
                    >
                      {b.icon}
                    </span>

                    {isUnlocked ? (
                      <span className="bg-mint text-teal font-black text-xs px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Unlocked!
                      </span>
                    ) : (
                      <span className="bg-amber-50 text-amber-900 font-bold text-xs px-2.5 py-1 rounded-full border border-amber-200 flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        Locked
                      </span>
                    )}
                  </div>

                  <h3 className="font-black text-ink text-lg mb-1">{b.name}</h3>
                  <p className="text-xs text-ink-light leading-relaxed mb-4">{b.description}</p>
                </div>

                {/* Accurate Progress Bar */}
                <div>
                  <div className="w-full bg-cream rounded-full h-2.5 overflow-hidden border border-amber-200/60 mb-2">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        isUnlocked ? 'bg-gold' : 'bg-teal'
                      }`}
                      style={{ width: `${isUnlocked ? 100 : progress}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-[11px] font-bold text-ink-light">
                    <span>
                      {isUnlocked ? (
                        <span className="text-teal font-extrabold">Complete ★</span>
                      ) : (
                        <span>
                          {b.current_value || 0} / {b.required_value} {b.condition_type}
                        </span>
                      )}
                    </span>
                    <span className="text-amber-900 font-black">{progress}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </RoleGuard>
  );
}
