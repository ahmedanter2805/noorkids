'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Camera, Image as ImageIcon, Trash2, Sparkles, Check, X } from 'lucide-react';

const PRESET_AVATARS = [
  {
    id: 'sara',
    label: '👧 سارة (Sara)',
    url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 'omar',
    label: '👦 عمر (Omar)',
    url: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 'nature',
    label: '🌿 حديقة النور (Garden)',
    url: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 'night_sky',
    label: '🌙 نجوم الليل (Starry Sky)',
    url: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=600&auto=format&fit=crop&q=80',
  },
];

export default function ChildPhotoUploader() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [currentPhoto, setCurrentPhoto] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const childId = user?.child?.id || user?.id || 'demo';

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored =
        localStorage.getItem(`nk_child_photo_${childId}`) ||
        localStorage.getItem('nk_child_photo') ||
        user?.child?.photo_path ||
        null;
      setCurrentPhoto(stored);
    }
  }, [user, childId]);

  const savePhoto = (url: string | null) => {
    if (typeof window === 'undefined') return;

    if (url) {
      localStorage.setItem(`nk_child_photo_${childId}`, url);
      localStorage.setItem('nk_child_photo', url);
      setCurrentPhoto(url);
      setSuccessMsg('تم تحديث خلفيتك بنجاح! ستظهر مموهة في خلفية كافة الصفحات 🌟');
    } else {
      localStorage.removeItem(`nk_child_photo_${childId}`);
      localStorage.removeItem('nk_child_photo');
      setCurrentPhoto(null);
      setSuccessMsg('تمت استعادة الخلفية الافتراضية.');
    }

    window.dispatchEvent(new Event('child_photo_updated'));
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Convert file to Base64
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        savePhoto(base64);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 bg-white/90 hover:bg-white text-teal font-extrabold text-xs py-2 px-3.5 rounded-xl border border-amber-200 shadow-sm transition-all hover:scale-105"
        title="تخصيص صورتك وخلفية شاشتك"
      >
        <Camera className="w-3.5 h-3.5 text-gold" />
        <span>{currentPhoto ? 'تغيير صورتي / خلفيتي 📸' : 'أضف صورتك الشخصية 📸'}</span>
      </button>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-[24px] max-w-md w-full p-6 shadow-2xl border border-amber-100 relative">
            {/* Close Button */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 text-ink-light hover:text-ink p-1 rounded-full hover:bg-amber-50"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <div className="w-14 h-14 bg-cream rounded-2xl flex items-center justify-center text-2xl mx-auto mb-2 border border-amber-200">
                🖼️
              </div>
              <h3 className="text-xl font-black text-ink">خلفية شاشتك وصورتك</h3>
              <p className="text-xs text-ink-light mt-1">
                صورتك ستظهر كخلفية سينمائية مموهة وناعمة تزين كافة صفحاتك في نور كيدز!
              </p>
            </div>

            {successMsg && (
              <div className="mb-4 p-3 bg-mint text-teal text-xs font-bold rounded-xl text-center flex items-center justify-center gap-1.5 shadow-sm">
                <Check className="w-4 h-4" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Current Active Preview */}
            <div className="mb-6 flex flex-col items-center justify-center">
              <div className="w-24 h-24 rounded-full border-4 border-gold shadow-md overflow-hidden bg-cream flex items-center justify-center relative">
                {currentPhoto ? (
                  <img
                    src={currentPhoto}
                    alt="Active Child Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-4xl">{user?.child?.avatar || '🌟'}</span>
                )}
              </div>
              {currentPhoto && (
                <button
                  onClick={() => savePhoto(null)}
                  className="mt-2 text-[11px] font-bold text-amber-800 hover:text-amber-900 flex items-center gap-1 hover:underline"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>إزالة الصورة والعودة للخلفية العادية</span>
                </button>
              )}
            </div>

            {/* Upload File Input */}
            <div className="mb-6">
              <label className="block text-xs font-extrabold text-ink uppercase tracking-wider mb-2">
                رفع صورة من جهازك
              </label>
              <label className="flex items-center justify-center gap-2 w-full bg-[#FFFDF7] hover:bg-amber-50 text-teal font-extrabold py-3 px-4 rounded-xl border-2 border-dashed border-amber-300 cursor-pointer transition-all text-xs">
                <ImageIcon className="w-4 h-4 text-gold" />
                <span>اختر صورة من هاتفك أو حاسوبك</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Preset Avatars */}
            <div>
              <label className="block text-xs font-extrabold text-ink uppercase tracking-wider mb-2">
                أو اختر صورة جاهزة وجميلة:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {PRESET_AVATARS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => savePhoto(preset.url)}
                    className="flex items-center gap-2 p-2 rounded-xl border border-amber-200 hover:border-teal hover:bg-teal-50/40 text-left transition-all text-xs font-bold text-ink"
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="w-8 h-8 rounded-lg object-cover border border-amber-200"
                    />
                    <span className="truncate">{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="mt-6 w-full bg-teal hover:bg-teal-hover text-white font-black py-3 rounded-xl text-xs transition-all shadow-bubbly"
            >
              تم وحفظ ✨
            </button>
          </div>
        </div>
      )}
    </>
  );
}
