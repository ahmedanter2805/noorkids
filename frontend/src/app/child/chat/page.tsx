'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import RoleGuard from '@/components/RoleGuard';
import { useAuth } from '@/context/AuthContext';
import { Bot, Send, Sparkles, ArrowLeft, Heart, MessageCircle, AlertCircle } from 'lucide-react';

interface Message {
  id: string;
  sender: 'user' | 'noorbot';
  text: string;
  arabic?: string;
  time: string;
}

const SUGGESTED_CHIPS = [
  'كيف أتوضأ للصلاة؟ 💧',
  'ما هو فضل بر الوالدين؟ 💖',
  'لماذا نصوم شهر رمضان؟ 🌙',
  'من هو نبينا الحبيب محمد ﷺ؟ 🌸',
  'ما هي أركان الإسلام الخمسة؟ 🕌',
  'ماذا أقول عند العطاس أو السفر؟ 🤲',
];

export default function ChildChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'noorbot',
      text: `السَّلَامُ عَلَيْكُمْ يا بطل! أنا رفيقك "نور" (NoorBot) معلمك اللطيف 🌟 اسألني عن الصلاة، الوضوء، شهر رمضان، أو كيف تكون بطلاً صادقاً وباراً بوالديك!`,
      arabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
      time: 'الآن',
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const sendMessage = async (userText: string) => {
    if (!userText.trim()) return;

    setErrorMessage(null);
    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: userText,
      time: 'الآن',
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInputValue('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/noorbot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userText,
          messages: newHistory.map((m) => ({
            sender: m.sender,
            text: m.text,
          })),
        }),
      });

      if (!res.ok) {
        throw new Error('Server response failed');
      }

      const data = await res.json();
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'noorbot',
        text: data.reply || 'ما شاء الله يا بطل، سؤال جميل! استمر في طلب العلم النافع دائماً! 🌟',
        time: 'الآن',
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.warn('NoorBot API notice:', err);
      // Friendly encouraging fallback if network drops
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'noorbot',
        text: 'ما شاء الله على حرصك وسؤالك الطيب! 🌟 تذكر دائماً أن تبدأ كل عمل ببسم الله الرحمن الرحيم، وأن الصلاة وبر الوالدين هما أعظم الأعمال عند الله. اسألني أي سؤال آخر وسأجيبك!',
        time: 'الآن',
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  return (
    <RoleGuard allowedRoles={['CHILD']}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col h-[calc(100vh-8rem)]">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-4">
          <Link
            href="/child/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-teal hover:underline bg-white px-3.5 py-2 rounded-xl border border-amber-200 shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>العودة لجزيرتي (Dashboard)</span>
          </Link>
          <div className="flex items-center gap-1.5 bg-mint text-teal font-extrabold text-xs px-3.5 py-1.5 rounded-full shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-gold" />
            <span>معلم إسلامي ذكي وآمن للأطفال</span>
          </div>
        </div>

        {/* Chat Window */}
        <div className="flex-1 bg-white rounded-[24px] shadow-card-warm border border-amber-100 p-4 sm:p-6 flex flex-col justify-between overflow-hidden">
          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 sm:pr-2">
            {messages.map((m) => {
              const isUser = m.sender === 'user';
              return (
                <div
                  key={m.id}
                  className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
                >
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center text-lg shrink-0 ${
                      isUser
                        ? 'bg-cream text-ink border border-amber-200'
                        : 'bg-teal text-white shadow-bubbly'
                    }`}
                  >
                    {isUser ? user?.child?.avatar || '👦' : '🤖'}
                  </div>

                  <div
                    className={`max-w-[85%] sm:max-w-[80%] rounded-2xl p-4 shadow-sm text-sm ${
                      isUser
                        ? 'bg-teal text-white font-medium rounded-tr-none'
                        : 'bg-[#FFFDF7] text-ink border border-amber-200/80 rounded-tl-none'
                    }`}
                  >
                    <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>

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

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-teal text-white flex items-center justify-center text-lg">
                  🤖
                </div>
                <div className="bg-[#FFFDF7] border border-amber-200 rounded-2xl p-3 text-xs text-ink-light flex items-center gap-1.5 shadow-sm">
                  <span className="w-2 h-2 bg-teal rounded-full animate-bounce" />
                  <span className="w-2 h-2 bg-gold rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 bg-mint rounded-full animate-bounce [animation-delay:0.4s]" />
                  <span className="ml-1 font-bold text-teal">نور يفكر في إجابة جميلة ومفيدة... 🌟</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Question Chips */}
          <div className="py-2.5 border-t border-amber-100 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-extrabold text-ink-light uppercase tracking-wider shrink-0 hidden sm:inline">
              اقتراحات سريعة:
            </span>
            {SUGGESTED_CHIPS.map((suggestion, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => sendMessage(suggestion)}
                className="bg-cream hover:bg-amber-100 text-teal border border-amber-200 text-xs font-bold py-1.5 px-3 rounded-full transition-all shrink-0 hover:scale-105"
              >
                {suggestion}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={handleSend}
            className="pt-2 border-t border-amber-100 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="اكتب سؤالك لنور (مثلاً: كيف أصلي صلاة العصر؟)..."
              disabled={isTyping}
              className="flex-1 bg-[#FFFDF7] border border-amber-200 rounded-xl px-4 py-3 text-sm text-ink font-medium focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal placeholder:text-ink-light/60"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              className="bg-teal hover:bg-teal-hover text-white p-3 rounded-xl shadow-bubbly transition-all disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </RoleGuard>
  );
}
