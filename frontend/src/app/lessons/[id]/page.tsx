'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function LessonRedirectPage() {
  const { id } = useParams();
  const router = useRouter();

  useEffect(() => {
    if (id) {
      router.replace(`/child/lessons/${id}`);
    }
  }, [id, router]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-teal border-t-gold rounded-full animate-spin" />
    </div>
  );
}
