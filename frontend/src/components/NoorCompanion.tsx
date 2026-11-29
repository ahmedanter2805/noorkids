'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Heart } from 'lucide-react';

interface NoorCompanionProps {
  level?: number;
  xp?: number;
  interactive?: boolean;
}

export default function NoorCompanion({ level = 1, xp = 0, interactive = true }: NoorCompanionProps) {
  const [speech, setSpeech] = useState<string | null>(null);

  const phrases = [
    'As-Salāmu ‘Alaykum! Ready to shine with knowledge today? 🌟',
    'Maa Shaa Allah! You are doing amazing! Keep learning! ✨',
    'Every verse you read brings light to your heart! 💖',
    'Allah loves those who seek knowledge with a kind heart! 🕌',
    'You are a shining star of NoorKids! Keep up your streak! ⭐',
    'Did you smile today? A smile is charity (Sadaqah)! 😊',
  ];

  const handleClick = () => {
    if (!interactive) return;
    const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
    setSpeech(randomPhrase);
    setTimeout(() => {
      setSpeech(null);
    }, 4500);
  };

  const isLevel1_2 = level <= 2;
  const isLevel3_4 = level >= 3 && level <= 4;
  const isLevel5Plus = level >= 5;

  return (
    <div className="relative inline-flex flex-col items-center">
      {/* Speech bubble */}
      <AnimatePresence>
        {speech && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.9 }}
            className="absolute -top-16 z-30 bg-white border-2 border-gold text-ink font-bold text-xs sm:text-sm py-2 px-4 rounded-2xl shadow-card-gold max-w-[240px] text-center"
          >
            {speech}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-r-2 border-b-2 border-gold rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mascot Star Container */}
      <motion.div
        onClick={handleClick}
        whileHover={interactive ? { scale: 1.08 } : undefined}
        whileTap={interactive ? { scale: 0.95 } : undefined}
        className={`relative cursor-pointer select-none ${
          isLevel3_4 ? 'animate-pulse-glow' : ''
        }`}
      >
        {/* Glow Aura for Level 3+ */}
        {(isLevel3_4 || isLevel5Plus) && (
          <div className="absolute inset-0 bg-gold opacity-25 blur-xl rounded-full scale-125" />
        )}

        {/* Level 5+ Sparkles */}
        {isLevel5Plus && (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              className="absolute -top-3 -right-3 text-gold text-xl"
            >
              ✨
            </motion.div>
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -bottom-2 -left-2 text-gold text-lg"
            >
              ⭐
            </motion.div>
          </>
        )}

        <svg
          width="110"
          height="110"
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-md"
        >
          {/* Level 5+ Royal Crown */}
          {isLevel5Plus && (
            <g transform="translate(36, 6)">
              <polygon
                points="0,18 8,4 24,14 40,4 48,18 44,22 4,22"
                fill="#F59E0B"
                stroke="#D97706"
                strokeWidth="1.5"
              />
              <circle cx="8" cy="4" r="2.5" fill="#10B981" />
              <circle cx="24" cy="14" r="3" fill="#0EA5E9" />
              <circle cx="40" cy="4" r="2.5" fill="#10B981" />
            </g>
          )}

          {/* Star Body */}
          <polygon
            points="60,18 73,44 102,48 81,68 86,96 60,82 34,96 39,68 18,48 47,44"
            fill="url(#starGradient)"
            stroke="#D97706"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Cheerful Eyes */}
          <ellipse cx="50" cy="56" rx="4" ry="5.5" fill="#1F2937" />
          <ellipse cx="70" cy="56" rx="4" ry="5.5" fill="#1F2937" />
          {/* Eye Shine */}
          <circle cx="51.5" cy="54" r="1.8" fill="#FFFFFF" />
          <circle cx="71.5" cy="54" r="1.8" fill="#FFFFFF" />

          {/* Rosy Cheeks */}
          <ellipse cx="43" cy="64" rx="4" ry="2.5" fill="#FCA5A5" opacity="0.75" />
          <ellipse cx="77" cy="64" rx="4" ry="2.5" fill="#FCA5A5" opacity="0.75" />

          {/* Smile */}
          <path
            d="M 52 65 Q 60 74 68 65"
            stroke="#1F2937"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Gradients */}
          <defs>
            <linearGradient id="starGradient" x1="60" y1="18" x2="60" y2="96" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDE68A" />
              <stop offset="0.6" stopColor="#F5B301" />
              <stop offset="1" stopColor="#D97706" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>

      {/* Level Tag Pill */}
      <div className="mt-2 flex items-center gap-1.5 bg-white border border-amber-200 px-3 py-1 rounded-full shadow-sm text-xs font-bold text-ink">
        <span className="text-gold">★</span>
        <span>
          {isLevel1_2 && 'Noor Little Star'}
          {isLevel3_4 && 'Glowing Star'}
          {isLevel5Plus && 'Crowned Champion'}
        </span>
        <span className="text-teal font-extrabold ml-1">Lvl {level}</span>
      </div>
    </div>
  );
}
