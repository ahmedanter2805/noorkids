'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

interface ChildPhotoBackdropProps {
  photoPath?: string | null;
  photoConsent?: boolean;
}

export default function ChildPhotoBackdrop({ photoPath: propPhotoPath }: ChildPhotoBackdropProps = {}) {
  const { user } = useAuth();
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    const updatePhoto = () => {
      if (typeof window === 'undefined') return;

      const childId = user?.child?.id || user?.id || 'demo';
      const storedPhoto =
        propPhotoPath ||
        localStorage.getItem(`nk_child_photo_${childId}`) ||
        localStorage.getItem('nk_child_photo') ||
        user?.child?.photo_path ||
        null;

      setPhotoUrl(storedPhoto);
    };

    updatePhoto();

    // Listen for custom photo update events
    window.addEventListener('storage', updatePhoto);
    window.addEventListener('child_photo_updated', updatePhoto);
    return () => {
      window.removeEventListener('storage', updatePhoto);
      window.removeEventListener('child_photo_updated', updatePhoto);
    };
  }, [user]);

  // Only show for child users with an active photo
  if (!user || user.role !== 'CHILD' || !photoUrl) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 pointer-events-none -z-10 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Blurred background photo at 25% opacity with 35px blur */}
      <div
        className="absolute inset-0 bg-cover bg-center filter scale-110 transition-all duration-700"
        style={{
          backgroundImage: `url(${photoUrl})`,
          filter: 'blur(35px)',
          opacity: 0.25,
        }}
      />
      {/* Soft cream overlay ensuring WCAG AA contrast and text readability */}
      <div className="absolute inset-0 bg-[#FFF8E7]/80 backdrop-blur-[2px]" />
    </div>
  );
}
