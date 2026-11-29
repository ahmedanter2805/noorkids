'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  BookOpen,
  Trophy,
  Bot,
  Flame,
  Star,
  ShieldCheck,
  Heart,
  Moon,
  Scroll,
  ArrowRight,
  CheckCircle2,
  Compass,
  Play,
  Award,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function HomePage() {
  const { user, demoLogin } = useAuth();

  const paths = [
    {
      title: 'Noble Quran & Recitation',
      arabicTitle: 'القرآن الكريم',
      description: 'Recite short Surahs with tajweed coach, understand their wisdom, and illuminate your heart.',
      icon: BookOpen,
      iconEmoji: '📖',
      example: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
    },
    {
      title: 'Daily Prayer & Connection',
      arabicTitle: 'رحلة الصلاة',
      description: 'Master sparkling Wudu and discover the peace of the 5 daily prayers.',
      icon: Sparkles,
      iconEmoji: '🕌',
      example: 'إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا',
    },
    {
      title: 'Ramadan, Fasting & Eid',
      arabicTitle: 'رمضان المبارك',
      description: 'Celebrate the month of light, fasting, Duas, and joy of Eid Al-Fitr.',
      icon: Moon,
      iconEmoji: '🌙',
      example: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',
    },
    {
      title: 'Prophets & Wisdom',
      arabicTitle: 'قصص الأنبياء',
      description: 'Inspiring adventures of Prophet Nuh, Ibrahim, and Yunus with moral lessons.',
      icon: Scroll,
      iconEmoji: '📜',
      example: 'وَاصْنَعِ الْفُلْكَ بِأَعْيُنِنَا وَوَحْيِنَا',
    },
    {
      title: 'Muslim Character & Akhlaq',
      arabicTitle: 'الأخلاق الإسلامية',
      description: 'Build a golden character with honesty, respect for parents, and kindness to all.',
      icon: Heart,
      iconEmoji: '💖',
      example: 'تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ',
    },
  ];

  const cycleSteps = [
    {
      step: 1,
      title: 'Learn',
      arabic: 'تَعَلَّمْ',
      desc: 'Bilingual micro-lessons with authentic vocalized Arabic text & Tashkeel.',
      color: 'bg-teal',
    },
    {
      step: 2,
      title: 'Interact',
      arabic: 'تَفَاعَلْ',
      desc: 'Step-by-step interactive cards, audio pronunciation, & challenge prompts.',
      color: 'bg-gold',
    },
    {
      step: 3,
      title: 'Practice',
      arabic: 'تَدَرَّبْ',
      desc: 'Smart recitation coach & cheerful multiple-choice quizzes with encouraging feedback.',
      color: 'bg-mint-500',
    },
    {
      step: 4,
      title: 'Earn',
      arabic: 'اكْسِبْ',
      desc: 'Collect real-time XP, level up your Noor Companion, and light up streaks.',
      color: 'bg-gold-600',
    },
    {
      step: 5,
      title: 'Progress',
      arabic: 'تَقَدَّمْ',
      desc: 'Unlock glowing badges in your Trophy Room and make parents proud!',
      color: 'bg-sky-500',
    },
  ];

  return (
    <div className="flex-1 flex flex-col bg-[#FFF8E7]">
      {/* Quick Demo Bar (Shown when NOT logged in) */}
      {!user && (
        <div className="bg-amber-100/80 border-b border-amber-200 py-2.5 px-4">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-amber-900 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-gold" />
              Quick Demo Evaluator Logins:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => demoLogin('CHILD_OMAR')}
                className="bg-white hover:bg-amber-50 text-ink font-bold px-3 py-1 rounded-full border border-amber-200 shadow-sm transition-all"
              >
                👦 Omar (Child Lvl 3)
              </button>
              <button
                onClick={() => demoLogin('CHILD_SARA')}
                className="bg-white hover:bg-amber-50 text-ink font-bold px-3 py-1 rounded-full border border-amber-200 shadow-sm transition-all"
              >
                👧 Sara (Child Lvl 1)
              </button>
              <button
                onClick={() => demoLogin('PARENT')}
                className="bg-white hover:bg-amber-50 text-teal font-bold px-3 py-1 rounded-full border border-teal/30 shadow-sm transition-all"
              >
                👨‍👩‍👧 Parent Portal
              </button>
              <button
                onClick={() => demoLogin('ADMIN')}
                className="bg-white hover:bg-amber-50 text-slate-800 font-bold px-3 py-1 rounded-full border border-slate-300 shadow-sm transition-all"
              >
                👑 Admin Portal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold-light text-amber-900 border border-gold/40 text-xs font-black uppercase tracking-wider mb-6 shadow-sm">
          <Sparkles className="w-4 h-4 text-gold" />
          <span>Interactive Gamified Islamic Education</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-ink tracking-tight mb-4 leading-tight">
          Where Young Hearts <br />
          <span className="text-teal">Learn, Love & Glow</span> With Noor!
        </h1>

        <p className="text-base sm:text-xl text-ink-light max-w-2xl mx-auto mb-8 font-medium">
          A gamified Islamic learning world for children. Master Quran recitation, joyful Salah, Ramadan, and Islamic manners through rewarding quests!
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/register"
            className="bg-teal hover:bg-teal-hover text-white font-extrabold text-base py-4 px-8 rounded-2xl shadow-bubbly transition-all flex items-center gap-2"
          >
            <span>Start Learning for Free</span>
            <ArrowRight className="w-5 h-5" />
          </Link>

          <Link
            href="/login"
            className="bg-white hover:bg-amber-50 text-ink font-bold text-base py-4 px-8 rounded-2xl border border-amber-200 shadow-sm transition-all"
          >
            I Already Have an Account
          </Link>
        </div>
      </section>

      {/* 5-Step Learning Cycle */}
      <section className="py-12 bg-white/70 border-y border-amber-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-black text-ink">
              The 5-Step Learning Journey
            </h2>
            <p className="text-ink-light text-sm mt-1">Designed for joyful retention and lifelong character</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {cycleSteps.map((step) => (
              <div
                key={step.step}
                className="bg-white rounded-[20px] p-5 shadow-card-warm border border-amber-100 flex flex-col justify-between hover:scale-105 transition-transform"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`w-8 h-8 rounded-xl ${step.color} text-white font-black flex items-center justify-center text-sm shadow-sm`}>
                      {step.step}
                    </span>
                    <span className="font-arabic font-bold text-sm text-teal dir-rtl">
                      {step.arabic}
                    </span>
                  </div>
                  <h3 className="font-bold text-ink text-base mb-1">{step.title}</h3>
                  <p className="text-xs text-ink-light leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5 Learning Paths Showcase */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal text-xs font-bold uppercase tracking-wider mb-3">
            <BookOpen className="w-4 h-4" />
            Curriculum Paths
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-ink">
            Explore the 5 Sacred Paths
          </h2>
          <p className="text-ink-light text-sm max-w-xl mx-auto mt-2">
            Each path contains authentic vocalized texts, recitation coach, and interactive quizzes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paths.map((p, idx) => (
            <div
              key={idx}
              className="bg-white rounded-[20px] p-6 shadow-card-warm border border-amber-100 flex flex-col justify-between hover:shadow-card-gold transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-cream border border-amber-200 text-2xl flex items-center justify-center shadow-sm">
                    {p.iconEmoji}
                  </div>
                  <span className="font-arabic font-extrabold text-sm text-teal dir-rtl">
                    {p.arabicTitle}
                  </span>
                </div>

                <h3 className="font-bold text-ink text-lg mb-2">{p.title}</h3>
                <p className="text-xs sm:text-sm text-ink-light leading-relaxed mb-4">
                  {p.description}
                </p>
              </div>

              <div className="bg-[#FFFDF7] p-3 rounded-xl border border-amber-200/80">
                <span className="text-[10px] font-bold text-ink-light uppercase block mb-1">
                  Sample Verse / Dua
                </span>
                <p className="arabic-verse text-sm font-bold text-teal text-center dir-rtl">
                  {p.example}
                </p>
              </div>
            </div>
          ))}

          {/* AI Tutor Card */}
          <div className="bg-gradient-to-br from-teal to-teal-hover rounded-[20px] p-6 text-white shadow-bubbly flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-white/20 text-2xl flex items-center justify-center shadow-sm">
                  🤖
                </div>
                <span className="bg-gold text-amber-900 font-extrabold text-[11px] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Child-Safe AI
                </span>
              </div>

              <h3 className="font-bold text-white text-lg mb-2">NoorBot AI Tutor</h3>
              <p className="text-xs sm:text-sm text-teal-100 leading-relaxed mb-4">
                Safe, friendly Islamic tutor ready to answer questions about Wudu, Salah, Ramadan, and stories in gentle child-friendly language.
              </p>
            </div>

            <Link
              href="/child/chat"
              className="bg-white hover:bg-cream text-teal font-extrabold text-xs py-3 px-4 rounded-xl text-center shadow-sm transition-all block"
            >
              Chat with NoorBot Now
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-ink text-white py-10 mt-auto border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌙</span>
            <span className="font-extrabold text-lg text-white">
              Noor<span className="text-gold">Kids</span> v3
            </span>
          </div>

          <p className="text-xs text-slate-400 text-center">
            Decoupled Architecture (Next.js + Laravel 11 + Supabase PostgreSQL). Built with care for Islamic Education.
          </p>

          <div className="text-xs text-slate-400">
            Learn → Interact → Practice → Earn → Progress
          </div>
        </div>
      </footer>
    </div>
  );
}
