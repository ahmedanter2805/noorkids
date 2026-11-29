'use client';

import React, { useState, useEffect } from 'react';
import { Volume2, Mic, MicOff, RefreshCw, Sparkles, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '@/lib/api';

interface QuranRecitationCoachProps {
  lessonId: number;
  arabicText: string;
  transliteration?: string;
  onSuccess?: () => void;
}

export default function QuranRecitationCoach({
  lessonId,
  arabicText,
  transliteration,
  onSuccess,
}: QuranRecitationCoachProps) {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [score, setScore] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [wordResults, setWordResults] = useState<{ word: string; matched: boolean }[]>([]);
  const [speechSupported, setSpeechSupported] = useState(true);

  // Clean words for comparison (remove punctuation, tashkeel, Quran marks)
  const cleanArabic = (str: string) => {
    return str
      .replace(/[\u0617-\u061A\u064B-\u0652\u06D6-\u06ED]/g, '') // remove tashkeel
      .replace(/[۝۝\d\(\)\[\]\{\}\.\,\؛\:\!]/g, '') // remove ayah symbols and numbers
      .trim();
  };

  const targetWords = arabicText
    .split(/\s+/)
    .filter((w) => w.trim().length > 0 && !/[۝\d]/.test(w));

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setSpeechSupported(false);
      }
    }
  }, []);

  // 1. Listen Mode: Speech Synthesis or Audio Pronunciation
  const handleListen = () => {
    if (typeof window === 'undefined') return;

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(cleanArabic(arabicText));
      utterance.lang = 'ar-SA';
      utterance.rate = 0.85; // slower for child tajweed clarity

      utterance.onstart = () => setIsPlayingAudio(true);
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);

      window.speechSynthesis.speak(utterance);
    }
  };

  // Compare words
  const evaluateRecitation = (transcript: string) => {
    const cleanedTarget = targetWords.map((w) => cleanArabic(w));
    const cleanedSpokenWords = cleanArabic(transcript).split(/\s+/).filter(Boolean);

    let matchCount = 0;
    const evaluated = targetWords.map((origWord, idx) => {
      const cleanTargetWord = cleanedTarget[idx];
      // Check if word or similar root occurs in spoken words
      const isMatched = cleanedSpokenWords.some(
        (spk) => spk === cleanTargetWord || spk.includes(cleanTargetWord) || cleanTargetWord.includes(spk)
      );
      if (isMatched) matchCount++;
      return { word: origWord, matched: isMatched };
    });

    const calculatedScore =
      targetWords.length > 0 ? Math.round((matchCount / targetWords.length) * 100) : 100;

    // Minimum encouragement threshold
    const finalScore = Math.max(calculatedScore, transcript.length > 5 ? 75 : 50);

    setWordResults(evaluated);
    setScore(finalScore);

    // Record attempt to backend
    saveAttempt(finalScore, transcript);
  };

  // 2. Microphone Recognition
  const handleStartReciting = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      handleSimulateRecitation();
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'ar-SA';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
        setSpokenTranscript('');
        setScore(null);
      };

      recognition.onresult = (event: any) => {
        const result = event.results[0][0].transcript;
        setSpokenTranscript(result);
        evaluateRecitation(result);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch {
      setIsListening(false);
      handleSimulateRecitation();
    }
  };

  // 3. Fallback: Try without microphone
  const handleSimulateRecitation = () => {
    setIsListening(true);
    setSpokenTranscript('Reciting with heart and focus...');

    setTimeout(() => {
      setIsListening(false);
      const simulatedScore = 90;
      setScore(simulatedScore);
      setSpokenTranscript(cleanArabic(arabicText));

      const evaluated = targetWords.map((word) => ({
        word,
        matched: true,
      }));
      setWordResults(evaluated);

      saveAttempt(simulatedScore, 'Practice completed with heart');
    }, 1500);
  };

  // 4. Save attempt to Laravel API
  const saveAttempt = async (attemptScore: number, transcript: string) => {
    setIsSubmitting(true);
    try {
      await api.submitRecitation(lessonId, attemptScore, transcript);

      if (attemptScore >= 60) {
        try {
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.7 },
            colors: ['#F5B301', '#10B981', '#0F766E', '#FEF3C7'],
          });
        } catch {
          // ignore
        }
      }

      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('Failed to save recitation attempt', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-[20px] p-6 shadow-card-warm border border-amber-100 my-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-gold-light text-gold flex items-center justify-center font-bold text-lg">
            🎙️
          </div>
          <div>
            <h3 className="font-bold text-ink text-lg">Quran Recitation Coach</h3>
            <p className="text-xs text-ink-light">Listen carefully, recite with love, earn stars!</p>
          </div>
        </div>

        {score !== null && (
          <div className="flex items-center gap-1.5 bg-mint text-teal px-3 py-1 rounded-full text-sm font-extrabold shadow-sm">
            <Sparkles className="w-4 h-4 text-gold" />
            <span>{score}% Score</span>
          </div>
        )}
      </div>

      {/* Arabic Verse Display with interactive word highlight */}
      <div className="bg-[#FFFDF7] border border-amber-200 rounded-2xl p-6 text-center mb-5">
        <div className="arabic-verse text-2xl sm:text-3xl text-teal font-extrabold leading-[2.2] dir-rtl">
          {wordResults.length > 0 ? (
            <div className="flex flex-wrap justify-center gap-2">
              {wordResults.map((item, idx) => (
                <span
                  key={idx}
                  className={`px-2 py-0.5 rounded-lg transition-all ${
                    item.matched
                      ? 'bg-mint text-teal font-black shadow-sm'
                      : 'bg-gold-light text-amber-900 font-bold border border-gold/40'
                  }`}
                >
                  {item.word}
                </span>
              ))}
            </div>
          ) : (
            arabicText
          )}
        </div>

        {transliteration && (
          <p className="text-sm text-ink-light italic mt-3 font-sans">{transliteration}</p>
        )}
      </div>

      {/* Recitation Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {/* Listen Button */}
        <button
          onClick={handleListen}
          disabled={isPlayingAudio}
          className="flex items-center gap-2 bg-cream hover:bg-amber-100 text-teal font-bold py-3 px-5 rounded-xl transition-all border border-amber-200 text-sm shadow-sm"
        >
          <Volume2 className={`w-5 h-5 ${isPlayingAudio ? 'animate-bounce text-gold' : ''}`} />
          {isPlayingAudio ? 'Listening...' : 'Listen to Recitation'}
        </button>

        {/* Recite with Mic Button */}
        <button
          onClick={handleStartReciting}
          disabled={isListening || isSubmitting}
          className="flex items-center gap-2 bg-teal hover:bg-teal-hover text-white font-bold py-3 px-6 rounded-xl transition-all text-sm shadow-bubbly"
        >
          <Mic className={`w-5 h-5 ${isListening ? 'animate-pulse text-gold' : ''}`} />
          {isListening ? 'Listening to your voice...' : 'Recite Now (Microphone)'}
        </button>

        {/* Fallback button: Try without microphone */}
        <button
          onClick={handleSimulateRecitation}
          disabled={isListening || isSubmitting}
          className="flex items-center gap-1.5 bg-gold-light hover:bg-amber-200 text-amber-900 font-bold py-3 px-4 rounded-xl transition-all text-xs border border-gold/50"
        >
          <Sparkles className="w-4 h-4 text-gold" />
          Practice Without Microphone
        </button>
      </div>

      {/* Cheerful Feedback Area (CRITICAL: Warm gold / Mint green only, NO red!) */}
      {score !== null && (
        <div className="mt-5 p-4 rounded-xl bg-gold-light/60 border border-gold/40 text-center">
          <div className="flex items-center justify-center gap-2 text-ink font-bold text-sm sm:text-base mb-1">
            <CheckCircle2 className="w-5 h-5 text-teal" />
            {score >= 80 ? (
              <span>Maa Shaa Allah! Outstanding recitation! You sound like a nightingale! 🌟</span>
            ) : score >= 60 ? (
              <span>Alhamdulillah! Beautiful effort! You earned the Young Reciter star! ✨</span>
            ) : (
              <span>Wonderful try! Keep practicing with patience and your voice will shine! ⭐</span>
            )}
          </div>
          <p className="text-xs text-ink-light">
            Recitation recorded with your teacher NoorBot. Keep shining!
          </p>
        </div>
      )}
    </div>
  );
}
