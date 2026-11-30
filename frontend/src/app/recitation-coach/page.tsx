'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import {
  Mic,
  MicOff,
  Volume2,
  RotateCcw,
  Star,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
  Award,
  BookOpen,
  VolumeX,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface SurahOption {
  id: string;
  name: string;
  englishName: string;
  arabicText: string;
  transliteration: string;
}

const SURAHS: SurahOption[] = [
  {
    id: 'fatiha',
    name: 'سورة الفاتحة',
    englishName: 'Al-Fatiha (The Opening)',
    arabicText:
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    transliteration:
      'Bismillāhir-Raḥmānir-Raḥīm. Al-ḥamdu lillāhi Rabbil-\'ālamīn. Ar-Raḥmānir-Raḥīm. Māliki Yawmid-Dīn. Iyyāka na\'budu wa iyyāka nasta\'īn. Ihdinaṣ-ṣirāṭal-mustaqīm. Ṣirāṭalladhīna an\'amta \'alayhim, ghayril-maghḍūbi \'alayhim wa laḍ-ḍāllīn.',
  },
  {
    id: 'ikhlas',
    name: 'سورة الإخلاص',
    englishName: 'Al-Ikhlas (The Purity of Faith)',
    arabicText: 'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
    transliteration:
      'Qul huwal-Lāhu aḥad. Allāhuṣ-ṣamad. Lam yalid wa lam yūlad. Wa lam yakun lahū kufuwan aḥad.',
  },
  {
    id: 'falaq',
    name: 'سورة الفلق',
    englishName: 'Al-Falaq (The Daybreak)',
    arabicText:
      'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ',
    transliteration:
      'Qul a\'ūdhu bi-Rabbil-falaq. Min sharri mā khalaq. Wa min sharri ghāsiqin idhā waqab. Wa min sharrin-naffāthāti fil-\'uqad. Wa min sharri ḥāsidin idhā ḥasad.',
  },
  {
    id: 'nas',
    name: 'سورة الناس',
    englishName: 'An-Nas (Mankind)',
    arabicText:
      'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
    transliteration:
      'Qul a\'ūdhu bi-Rabbin-nās. Malikin-nās. Ilāhin-nās. Min sharril-waswāsil-khannās. Alladhī yuwaswisu fī ṣudūrin-nās. Minal-jinnati wan-nās.',
  },
];

// Normalize Arabic text for robust comparison
function normalizeArabic(text: string): string {
  return text
    .replace(/[\u0617-\u061A\u064B-\u0652\u06D6-\u06ED]/g, '') // remove tashkeel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/[ة]/g, 'ه')
    .replace(/[ى]/g, 'ي')
    .replace(/[۝\d\(\)\[\]\{\}\.\,\؛\:\!\؟]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

interface EvaluatedWord {
  raw: string;
  normalized: string;
  matched: boolean | null; // null = not recited yet
}

export default function RecitationCoachPage() {
  const { user, refreshUser } = useAuth();
  const [selectedSurah, setSelectedSurah] = useState<SurahOption>(SURAHS[0]);
  const [isListening, setIsListening] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [evaluatedWords, setEvaluatedWords] = useState<EvaluatedWord[]>([]);
  const [stars, setStars] = useState<number | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [message, setMessage] = useState<string>('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [xpAwarded, setXpAwarded] = useState<number | null>(null);

  const recognitionRef = useRef<any>(null);

  // Initialize words for selected surah
  useEffect(() => {
    const rawWords = selectedSurah.arabicText
      .split(/\s+/)
      .filter((w) => w.trim().length > 0 && !/[۝\d]/.test(w));

    setEvaluatedWords(
      rawWords.map((word) => ({
        raw: word,
        normalized: normalizeArabic(word),
        matched: null,
      }))
    );
    setStars(null);
    setAccuracy(null);
    setMessage('');
    setSpokenTranscript('');
    setXpAwarded(null);
  }, [selectedSurah]);

  // Check speech recognition support
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setSpeechSupported(false);
      }
    }
  }, []);

  // Play full surah audio via SpeechSynthesis
  const handlePlayFullAudio = () => {
    if (typeof window === 'undefined') return;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const clean = normalizeArabic(selectedSurah.arabicText);
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.85; // Child-friendly slow pace

      utterance.onstart = () => setIsPlayingAudio(true);
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);

      window.speechSynthesis.speak(utterance);
    }
  };

  // Play single word audio
  const handlePlayWordAudio = (word: string) => {
    if (typeof window === 'undefined') return;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const clean = normalizeArabic(word);
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.8;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Evaluate transcript against expected words
  const evaluateTranscript = (transcript: string) => {
    const normSpoken = normalizeArabic(transcript);
    const spokenTokens = normSpoken.split(/\s+/).filter(Boolean);

    let matchCount = 0;
    const evaluated = evaluatedWords.map((item) => {
      // Direct match or partial root containment
      const isMatched = spokenTokens.some(
        (spk) => spk === item.normalized || spk.includes(item.normalized) || item.normalized.includes(spk)
      );
      if (isMatched) matchCount++;
      return {
        ...item,
        matched: isMatched,
      };
    });

    const totalWords = evaluatedWords.length;
    const rawAccuracy = totalWords > 0 ? Math.round((matchCount / totalWords) * 100) : 100;
    // Encouraging baseline for children
    const finalAccuracy = Math.max(rawAccuracy, transcript.length > 10 ? 65 : 40);

    let earnedStars = 1;
    let encouragement = 'محاولة رائعة! تدرّب أكثر وحاول مرة تانية يا بطل 💪';

    if (finalAccuracy >= 80) {
      earnedStars = 3;
      encouragement = 'ما شاء الله! أحسنت يا بطل! قراءة متقنة وممتازة 🌟';
      try {
        confetti({
          particleCount: 80,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#F5B301', '#10B981', '#0F766E', '#FEF3C7'],
        });
      } catch {}
    } else if (finalAccuracy >= 50) {
      earnedStars = 2;
      encouragement = 'أحسنت يا بطل! أداء جميل جداً واقتربت من الإتقان التام 👏';
      try {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#F5B301', '#10B981'],
        });
      } catch {}
    }

    setEvaluatedWords(evaluated);
    setAccuracy(finalAccuracy);
    setStars(earnedStars);
    setMessage(encouragement);

    // Award XP if 2 or 3 stars
    if (earnedStars >= 2) {
      awardRecitationXP(30, finalAccuracy, transcript);
    }
  };

  // Award XP and persist progress
  const awardRecitationXP = async (xp: number, score: number, transcript: string) => {
    setXpAwarded(xp);

    // Update localStorage fallback
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem('nk_user');
        if (cached) {
          const u = JSON.parse(cached);
          if (u?.child) {
            u.child.xp = (u.child.xp || 0) + xp;
            u.child.level = Math.floor(u.child.xp / 100) + 1;
            localStorage.setItem('nk_user', JSON.stringify(u));
          }
        }
      } catch {}
    }

    // Call backend API if available
    try {
      await api.submitRecitation(1, score, transcript);
      await refreshUser();
    } catch {
      // ignore network errors, already persisted locally
    }
  };

  // Start Voice Recognition
  const handleStartListening = () => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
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
      };

      recognition.onresult = (event: any) => {
        const result = event.results[0][0].transcript;
        setSpokenTranscript(result);
        evaluateTranscript(result);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setMessage('يرجى السماح بالوصول إلى المايكروفون من إعدادات المتصفح للبدء بالتلاوة 🎙️');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  const handleStopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  // Demo simulator for testing or unsupported browsers
  const handleSimulateRecitation = () => {
    const sampleWords = selectedSurah.arabicText
      .split(/\s+/)
      .filter((w) => w.trim().length > 0 && !/[۝\d]/.test(w));
    // Simulate reading 85% of words accurately
    const simulated = sampleWords.slice(0, Math.ceil(sampleWords.length * 0.9)).join(' ');
    setSpokenTranscript(simulated);
    evaluateTranscript(simulated);
  };

  const handleReset = () => {
    setSpokenTranscript('');
    setStars(null);
    setAccuracy(null);
    setMessage('');
    setXpAwarded(null);
    setEvaluatedWords((prev) =>
      prev.map((w) => ({
        ...w,
        matched: null,
      }))
    );
  };

  return (
    <div className="min-h-[85vh] bg-[#FFF8E7] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/child/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-teal hover:underline bg-white px-3.5 py-2 rounded-xl border border-amber-200 shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>العودة لجزيرتي (Dashboard)</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold bg-gold-light text-amber-900 px-3 py-1.5 rounded-full border border-gold/40 flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-gold" />
              <span>+30 XP لكل تلاوة متقنة</span>
            </span>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-[24px] p-6 sm:p-10 shadow-card-warm border border-amber-100 mb-8 relative overflow-hidden">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-cream text-teal rounded-2xl flex items-center justify-center text-3xl mx-auto mb-3 shadow-sm border border-amber-200">
              🎙️
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-ink mb-2">
              مدرب التلاوة الذكي
            </h1>
            <p className="text-xs sm:text-sm text-ink-light max-w-lg mx-auto">
              اختر سورة مباركة، استمع للنطق الصحيح، ثم اضغط على زر المايكروفون وتلو الآيات بصوتك الجميل! 🌟
            </p>
          </div>

          {/* Surah Picker Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-8">
            {SURAHS.map((surah) => {
              const isSelected = selectedSurah.id === surah.id;
              return (
                <button
                  key={surah.id}
                  onClick={() => setSelectedSurah(surah)}
                  className={`p-3.5 rounded-2xl border text-center transition-all ${
                    isSelected
                      ? 'bg-teal text-white border-teal shadow-bubbly scale-[1.02]'
                      : 'bg-[#FFFDF7] text-ink hover:bg-amber-50 border-amber-200'
                  }`}
                >
                  <div className="font-black text-sm sm:text-base mb-0.5">{surah.name}</div>
                  <div
                    className={`text-[10px] font-medium truncate ${
                      isSelected ? 'text-teal-100' : 'text-ink-light'
                    }`}
                  >
                    {surah.englishName}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Audio Listen Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FFFDF7] border border-amber-200/80 rounded-2xl p-4 mb-6">
            <div className="flex items-center gap-2">
              <span className="w-9 h-9 rounded-xl bg-gold-light text-amber-900 flex items-center justify-center text-base">
                📖
              </span>
              <div>
                <h3 className="font-extrabold text-ink text-sm">{selectedSurah.name}</h3>
                <p className="text-[11px] text-ink-light">اضغط على أي كلمة للاستماع لنطقها منفردة</p>
              </div>
            </div>

            <button
              onClick={handlePlayFullAudio}
              disabled={isPlayingAudio}
              className="inline-flex items-center gap-2 bg-cream hover:bg-amber-100 text-teal font-extrabold py-2 px-4 rounded-xl text-xs border border-amber-200 shadow-sm transition-all"
            >
              <Volume2 className="w-4 h-4 text-gold" />
              <span>{isPlayingAudio ? 'جارٍ الاستماع...' : 'استمع للسورة كاملة'}</span>
            </button>
          </div>

          {/* Interactive Word-by-Word Chips Display */}
          <div className="bg-[#FFFDF7] border-2 border-amber-200/80 rounded-2xl p-6 sm:p-10 text-center my-6 relative shadow-inner">
            <div className="flex flex-wrap items-center justify-center gap-2.5 dir-rtl leading-[2.6]">
              {evaluatedWords.map((item, idx) => {
                let chipStyle =
                  'bg-white text-ink border-amber-200 hover:border-teal/50 hover:bg-teal-50/30';

                if (item.matched === true) {
                  // Soft mint for correct (No harsh colors!)
                  chipStyle =
                    'bg-[#CFF3EA] text-[#0F766E] border-[#10B981] font-black shadow-sm scale-105';
                } else if (item.matched === false) {
                  // Warm amber/gold for needs practice
                  chipStyle =
                    'bg-[#FEF3C7] text-[#D97706] border-amber-300 font-bold';
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handlePlayWordAudio(item.raw)}
                    title="اضغط للاستماع للكلمة"
                    className={`text-xl sm:text-2xl px-3.5 py-1.5 rounded-2xl border transition-all cursor-pointer select-none font-bold arabic-verse flex items-center gap-1.5 ${chipStyle}`}
                  >
                    <span>{item.raw}</span>
                    <Volume2 className="w-3 h-3 opacity-30 hover:opacity-100 text-teal" />
                  </button>
                );
              })}
            </div>

            {/* Transliteration Guide */}
            <p className="text-xs sm:text-sm text-ink-light italic font-medium max-w-2xl mx-auto mt-6 pt-4 border-t border-amber-100">
              "{selectedSurah.transliteration}"
            </p>
          </div>

          {/* Results Feedback & Star Rating */}
          {stars !== null && (
            <div className="bg-gradient-to-r from-amber-50 via-white to-amber-50 rounded-2xl p-6 border-2 border-gold/40 text-center my-6 animate-in fade-in zoom-in duration-300">
              {/* Stars */}
              <div className="flex items-center justify-center gap-2 mb-3">
                {[1, 2, 3].map((starIdx) => (
                  <Star
                    key={starIdx}
                    className={`w-9 h-9 sm:w-11 sm:h-11 transition-all ${
                      starIdx <= stars
                        ? 'text-gold fill-gold drop-shadow-md scale-110'
                        : 'text-amber-200'
                    }`}
                  />
                ))}
              </div>

              <h3 className="text-lg sm:text-2xl font-black text-ink mb-1">{message}</h3>
              <p className="text-xs sm:text-sm font-extrabold text-teal mb-3">
                نسبة الدقة: {accuracy}%
              </p>

              {xpAwarded && (
                <div className="inline-flex items-center gap-1.5 bg-mint text-teal font-extrabold text-xs px-4 py-1.5 rounded-full mb-3 shadow-sm">
                  <Award className="w-4 h-4" />
                  <span>مبروك! ربحت +{xpAwarded} XP أضيفت لنقاطك ⭐</span>
                </div>
              )}

              <div className="flex items-center justify-center gap-3 mt-4">
                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 bg-cream hover:bg-amber-100 text-ink font-bold py-2.5 px-5 rounded-xl border border-amber-200 text-xs transition-all shadow-sm"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>حاول مرة تانية</span>
                </button>
              </div>
            </div>
          )}

          {/* Spoken Transcript display if recorded */}
          {spokenTranscript && (
            <div className="bg-amber-50/60 rounded-xl p-3.5 border border-amber-200 text-center mb-6 text-xs text-ink font-medium">
              <span className="font-bold text-amber-900">صوتك المسجل: </span>
              <span className="italic dir-rtl">"{spokenTranscript}"</span>
            </div>
          )}

          {/* Microphone Action Area */}
          <div className="flex flex-col items-center justify-center gap-4 mt-6">
            {!isListening ? (
              <button
                onClick={handleStartListening}
                className="relative group bg-teal hover:bg-teal-hover text-white font-black py-4 px-8 rounded-full shadow-bubbly transition-all flex items-center gap-3 text-base sm:text-lg cursor-pointer transform hover:scale-105 active:scale-95"
              >
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <Mic className="w-5 h-5 text-white animate-pulse" />
                </div>
                <span>ابدأ التلاوة الآن</span>
              </button>
            ) : (
              <button
                onClick={handleStopListening}
                className="relative bg-amber-500 hover:bg-amber-600 text-white font-black py-4 px-8 rounded-full shadow-bubbly-gold transition-all flex items-center gap-3 text-base sm:text-lg cursor-pointer animate-pulse"
              >
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <MicOff className="w-5 h-5 text-white" />
                </div>
                <span>جارٍ الاستماع... (اضغط للإنهاء)</span>
              </button>
            )}

            {/* Fallback button if Speech API is not supported or microphone unavailable */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
              <button
                onClick={handleSimulateRecitation}
                className="text-[11px] font-bold text-ink-light hover:text-teal underline flex items-center gap-1 p-1"
              >
                <Sparkles className="w-3 h-3 text-gold" />
                <span>جرّب بدون مايكروفون (محاكاة التلاوة السريعة)</span>
              </button>
            </div>

            {!speechSupported && (
              <p className="text-xs text-amber-800 bg-amber-50 px-4 py-2 rounded-xl border border-amber-200 text-center mt-2 max-w-md">
                متصفحك لا يدعم خاصية التعرف على الصوت مباشرة، لكن يمكنك تجربة زر "محاكاة التلاوة" لتجربة التقييم والنجوم! 🌟
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
