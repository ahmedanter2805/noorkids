'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import RoleGuard from '@/components/RoleGuard';
import { useAuth } from '@/context/AuthContext';
import { Bot, Send, Sparkles, ArrowLeft, Heart, MessageCircle } from 'lucide-react';

interface Message {
  id: string;
  sender: 'user' | 'noorbot';
  text: string;
  arabic?: string;
  time: string;
}

export default function ChildChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'noorbot',
      text: `As-Salāmu ‘Alaykum ${user?.full_name?.split(' ')[0] || 'friend'}! I am NoorBot, your friendly Islamic learning companion. Ask me anything about Wudu, Salah, Ramadan, or how to be kind and truthful! 🌟`,
      arabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
      time: 'Just now',
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Knowledge base responses for NoorBot
  const getBotResponse = (query: string): { text: string; arabic?: string } => {
    const q = query.toLowerCase();

    if (q.includes('wudu') || q.includes('wash')) {
      return {
        text: 'Wudu is washing with clean water before prayer. We start with Bismillah, wash hands 3 times, mouth, nose, face, arms to elbows, wipe head and ears, and wash feet! It washes away bad deeds like droplets of light!',
        arabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا إِذَا قُمْتُمْ إِلَى الصَّلَاةِ فَاغْسِلُوا وُجُوهَكُمْ',
      };
    }
    if (q.includes('salah') || q.includes('pray') || q.includes('prayer')) {
      return {
        text: 'We have 5 daily prayers: Fajr (2 rakahs before sunrise), Dhuhr (4 at noon), Asr (4 in afternoon), Maghrib (3 at sunset), and Isha (4 at night). When you pray, you are speaking directly to Allah!',
        arabic: 'إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا',
      };
    }
    if (q.includes('ramadan') || q.includes('fast') || q.includes('suhoor') || q.includes('iftar')) {
      return {
        text: 'Ramadan is the blessed month of the Quran! We eat Suhoor before dawn, fast with patience and smiles during daylight, and enjoy sweet dates at Iftar sunset while thanking Allah!',
        arabic: 'تَسَحَّرُوا فَإِنَّ فِي السُّحُورِ بَرَكَةً',
      };
    }
    if (q.includes('parent') || q.includes('mother') || q.includes('father') || q.includes('mom') || q.includes('dad')) {
      return {
        text: 'Honoring parents (Birr al-Walidayn) is one of the highest deeds in Islam! Give them warm hugs, listen when they speak, help around the home, and make this dua: Rabbi irhamhuma kama rabbayani saghira.',
        arabic: 'رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
      };
    }
    if (q.includes('prophet') || q.includes('muhammad') || q.includes('messenger')) {
      return {
        text: 'Prophet Muhammad (peace be upon him) was known as As-Sadiq Al-Amin (The Truthful & Trustworthy). He was sent as a gentle mercy to the whole world, loved children, and smiled brightly!',
        arabic: 'وَمَا أَرْسَلْنَاكَ إِلَّا رَحْمَةً لِّلْعَالَمِينَ',
      };
    }
    if (q.includes('smile') || q.includes('charity') || q.includes('sadaqah')) {
      return {
        text: 'Yes! The Prophet taught us that smiling warmly in your brother or sister\'s face is counted as Sadaqah (charity)! Kindness is always rewarded.',
        arabic: 'تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ',
      };
    }

    return {
      text: 'Maa Shaa Allah, what a wonderful question! Remember that Allah is Always Watching with love, and whenever you seek knowledge or do a good deed, angels spread their wings over you! Keep exploring your learning paths! ✨',
      arabic: 'وَقُل رَّبِّ زِدْنِي عِلْمًا',
    };
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue;
    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: userText,
      time: 'Now',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      const botReply = getBotResponse(userText);
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'noorbot',
        text: botReply.text,
        arabic: botReply.arabic,
        time: 'Just now',
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 1200);
  };

  return (
    <RoleGuard allowedRoles={['CHILD']}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col h-[calc(100vh-8rem)]">
        <div className="flex items-center justify-between mb-4">
          <Link
            href="/child/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-teal hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to My Island
          </Link>
          <div className="flex items-center gap-1.5 bg-mint text-teal font-extrabold text-xs px-3 py-1 rounded-full shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-gold" />
            <span>Child-Safe Islamic Tutor</span>
          </div>
        </div>

        {/* Chat Window */}
        <div className="flex-1 bg-white rounded-[20px] shadow-card-warm border border-amber-100 p-4 sm:p-6 flex flex-col justify-between overflow-hidden">
          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {messages.map((m) => {
              const isUser = m.sender === 'user';
              return (
                <div
                  key={m.id}
                  className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
                >
                  <div
                    className={`w-9 h-9 rounded-2xl flex items-center justify-center text-lg shrink-0 ${
                      isUser
                        ? 'bg-cream text-ink border border-amber-200'
                        : 'bg-teal text-white shadow-bubbly'
                    }`}
                  >
                    {isUser ? user?.child?.avatar || '👦' : '🤖'}
                  </div>

                  <div
                    className={`max-w-[80%] rounded-2xl p-4 shadow-sm text-sm ${
                      isUser
                        ? 'bg-teal text-white font-medium rounded-tr-none'
                        : 'bg-[#FFFDF7] text-ink border border-amber-200/80 rounded-tl-none'
                    }`}
                  >
                    <p className="leading-relaxed">{m.text}</p>

                    {m.arabic && (
                      <div className="mt-2.5 pt-2.5 border-t border-amber-200/60 text-right">
                        <span className="arabic-verse text-base text-teal font-extrabold dir-rtl">
                          {m.arabic}
                        </span>
                      </div>
                    )}

                    <span
                      className={`text-[10px] mt-1.5 block font-bold ${
                        isUser ? 'text-teal-200 text-right' : 'text-ink-light'
                      }`}
                    >
                      {m.time}
                    </span>
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-teal text-white flex items-center justify-center text-lg">
                  🤖
                </div>
                <div className="bg-[#FFFDF7] border border-amber-200 rounded-2xl p-3 text-xs text-ink-light flex items-center gap-1.5 shadow-sm">
                  <span className="w-2 h-2 bg-teal rounded-full animate-bounce" />
                  <span className="w-2 h-2 bg-gold rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 bg-mint rounded-full animate-bounce [animation-delay:0.4s]" />
                  <span className="ml-1 font-bold">NoorBot is thinking...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Prompt Suggestions */}
          <div className="py-2 flex flex-wrap gap-2">
            {['How do I make Wudu?', 'Tell me about the 5 prayers', 'What is Laylatul Qadr?', 'How do I honor my parents?'].map(
              (suggestion, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setInputValue(suggestion)}
                  className="bg-cream hover:bg-amber-100 text-teal border border-amber-200 text-xs font-bold py-1 px-3 rounded-full transition-all"
                >
                  {suggestion}
                </button>
              )
            )}
          </div>

          {/* Input Box */}
          <form onSubmit={handleSend} className="pt-2 border-t border-amber-100 flex items-center gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask NoorBot a question..."
              className="flex-1 bg-[#FFFDF7] border border-amber-200 rounded-xl px-4 py-3 text-sm text-ink font-medium focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="bg-teal hover:bg-teal-hover text-white p-3 rounded-xl shadow-bubbly transition-all disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </RoleGuard>
  );
}
