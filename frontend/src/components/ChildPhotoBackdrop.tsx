'use client';

import React from 'react';

interface ChildPhotoBackdropProps {
  photoPath?: string | null;
  photoConsent?: boolean;
}

export default function ChildPhotoBackdrop({ photoPath, photoConsent }: ChildPhotoBackdropProps) {
  if (!photoPath || !photoConsent) {
    return null;
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none" aria-hidden="true">
      {/* Blurred background image at 12% opacity */}
      <div
        className="absolute inset-0 bg-cover bg-center filter blur-3xl scale-110 opacity-12 transition-opacity duration-1000"
        style={{ backgroundImage: `url(${photoPath})` }}
      />
      {/* Warm Cream overlay */}
      <div className="absolute inset-0 bg-[#FFF8E7]/85 backdrop-blur-[1px]" />
    </div>
  );
}
