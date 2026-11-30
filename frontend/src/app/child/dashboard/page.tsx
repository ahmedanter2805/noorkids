'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import RoleGuard from '@/components/RoleGuard';
import NoorCompanion from '@/components/NoorCompanion';
import SmartNextLesson from '@/components/SmartNextLesson';
import ChildPhotoBackdrop from '@/components/ChildPhotoBackdrop';
import ChildPhotoUploader from '@/components/ChildPhotoUploader';
import { api, LearningPath } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Flame, Sparkles, BookOpen, Trophy, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function ChildDashboardPage() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [dashRes, pathsRes] = await Promise.all([
          api.getChildDashboard(),
          api.getPaths(),
        ]);
        setDashboardData(dashRes);
        setPaths(pathsRes.paths || []);
      } catch (err) {
        console.error('Failed to load child dashboard data', err);
      } finally {
        setLoading(false);
      }
    }

    if (user?.role === 'CHILD') {
      loadData();
    }
  }, [user]);

  return (
    <RoleGuard allowedRoles={['CHILD']}>
      <ChildPhotoBackdrop
        photoPath={dashboardData?.child?.photo_path}
        photoConsent={dashboardData?.child?.photo_consent}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="bg-white rounded-[20px] p-6 sm:p-8 shadow-card-warm border border-amber-100 mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-cream border-2 border-gold/40 flex items-center justify-center text-4xl shadow-sm">
              {dashboardData?.child?.avatar || '👦'}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-arabic font-extrabold text-teal text-lg dir-rtl">
                  السَّلَامُ عَلَيْكُمْ
                </span>
                <span className="text-sm font-bold text-ink-light">Hero</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-ink">
                {dashboardData?.child?.full_name || user?.full_name}!
              </h1>
              <p className="text-xs sm:text-sm text-ink-light font-medium mt-0.5 mb-2">
                May Allah bless your day with bright learning and kind deeds.
              </p>
              <ChildPhotoUploader />
            </div>
          </div>

          {/* Noor Mascot Display */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              {/* Daily Streak */}
              <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2.5 text-center shadow-sm">
                <div className="flex items-center justify-center gap-1 text-amber-600 font-black text-lg">
                  <Flame className="w-5 h-5 fill-amber-500 text-amber-500" />
                  <span>{dashboardData?.child?.streak || 1}</span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
                  Day Streak
                </span>
              </div>

              {/* Total XP & Level */}
              <div className="bg-gold-light border border-gold/50 rounded-2xl px-5 py-2.5 text-center shadow-sm">
                <div className="flex items-center justify-center gap-1.5 text-amber-900 font-black text-lg">
                  <Sparkles className="w-5 h-5 text-gold" />
                  <span>{dashboardData?.child?.xp || 0}</span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
                  Total Stars XP
                </span>
              </div>
            </div>

            <NoorCompanion
              level={dashboardData?.child?.level || 1}
              xp={dashboardData?.child?.xp || 0}
            />
          </div>
        </div>

        {/* Smart Next Lesson Recommendation Card */}
        <div className="mb-8">
          <SmartNextLesson recommendation={dashboardData?.smart_next_lesson} />
        </div>

        {/* Recitation Coach Feature Card */}
        <div className="mb-8 bg-gradient-to-r from-teal-50 via-white to-amber-50 rounded-[20px] p-6 sm:p-8 shadow-card-warm border-2 border-teal/30 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-teal text-white flex items-center justify-center text-4xl shadow-bubbly shrink-0">
              🎙️
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-black uppercase tracking-wider bg-gold text-ink px-3 py-0.5 rounded-full shadow-sm">
                  ميزة حصرية جديدة ✨
                </span>
                <span className="text-xs font-bold text-teal">مدرب التلاوة الذكي</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-ink">
                مدرب التلاوة القرآني التفاعلي (Recitation Coach)
              </h3>
              <p className="text-xs sm:text-sm text-ink-light font-medium mt-1 max-w-xl">
                تلو السور القصيرة (الفاتحة، الإخلاص، الفلق، الناس) كلمة بكلمة عبر المايكروفون، واكسب النجوم والنقاط بصوتك العذب! 🌟
              </p>
            </div>
          </div>

          <Link
            href="/recitation-coach"
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-teal hover:bg-teal-hover text-white font-black py-3.5 px-6 rounded-xl shadow-bubbly text-sm transition-all whitespace-nowrap"
          >
            <span>ابدأ التلاوة الآن</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 5 Learning Paths Grid */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-ink">My Learning Paths</h2>
              <p className="text-xs sm:text-sm text-ink-light">Choose a sacred path to explore</p>
            </div>
            <Link
              href="/child/courses"
              className="text-xs sm:text-sm font-bold text-teal hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paths.map((p) => (
              <Link
                key={p.id}
                href={`/child/courses/${p.id}`}
                className="bg-white rounded-[20px] p-6 shadow-card-warm border border-amber-100 hover:shadow-card-gold transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-3xl p-3 bg-cream rounded-2xl border border-amber-200">
                      {p.icon}
                    </span>
                    <span className="text-xs font-black text-teal bg-teal-50 px-3 py-1 rounded-full border border-teal/20">
                      {p.progress_percentage || 0}% Done
                    </span>
                  </div>

                  <h3 className="font-extrabold text-ink text-lg mb-1 group-hover:text-teal transition-colors">
                    {p.title}
                  </h3>
                  <p className="text-xs text-ink-light leading-relaxed mb-4 line-clamp-2">
                    {p.description}
                  </p>
                </div>

                {/* Progress bar */}
                <div>
                  <div className="w-full bg-cream rounded-full h-2.5 overflow-hidden border border-amber-200/60 mb-2">
                    <div
                      className="bg-gradient-to-r from-teal to-gold h-full rounded-full transition-all duration-700"
                      style={{ width: `${p.progress_percentage || 0}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[11px] font-bold text-ink-light">
                    <span>{p.completed_lessons_count || 0} of {p.lessons_count || 4} Lessons</span>
                    <span className="text-teal font-extrabold flex items-center gap-1">
                      Enter Path <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Unlocked Badges Preview */}
        {dashboardData?.unlocked_badges && dashboardData.unlocked_badges.length > 0 && (
          <div className="bg-white rounded-[20px] p-6 shadow-card-warm border border-amber-100 mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-gold" />
                <h3 className="font-extrabold text-ink text-lg">My Unlocked Trophies</h3>
              </div>
              <Link href="/child/badges" className="text-xs font-bold text-teal hover:underline">
                View All Trophies
              </Link>
            </div>

            <div className="flex flex-wrap gap-4">
              {dashboardData.unlocked_badges.map((badge: any) => (
                <div
                  key={badge.id}
                  className="bg-[#FFFDF7] border border-gold/40 rounded-2xl p-4 flex items-center gap-3 shadow-sm min-w-[200px]"
                >
                  <span className="text-3xl">{badge.icon}</span>
                  <div>
                    <h4 className="font-bold text-ink text-sm">{badge.name}</h4>
                    <p className="text-[11px] text-ink-light">{badge.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </RoleGuard>
  );
}
