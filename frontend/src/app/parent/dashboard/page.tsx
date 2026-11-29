'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import RoleGuard from '@/components/RoleGuard';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import {
  Users,
  Plus,
  Sparkles,
  Trophy,
  Flame,
  Camera,
  CheckCircle2,
  Trash2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export default function ParentDashboardPage() {
  const { user } = useAuth();
  const [parentData, setParentData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Add child modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newChildName, setNewChildName] = useState('');
  const [newChildEmail, setNewChildEmail] = useState('');
  const [newChildPassword, setNewChildPassword] = useState('noorkids123');
  const [newChildAge, setNewChildAge] = useState(7);
  const [addLoading, setAddLoading] = useState(false);

  // Photo upload state
  const [uploadChildId, setUploadChildId] = useState<number | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoConsent, setPhotoConsent] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoMsg, setPhotoMsg] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const res = await api.getParentOverview();
      setParentData(res);
    } catch (err) {
      console.error('Failed to load parent overview', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'PARENT') {
      loadData();
    }
  }, [user]);

  const handleAddChild = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddLoading(true);
    try {
      await api.addChild({
        full_name: newChildName,
        email: newChildEmail,
        password: newChildPassword,
        age: newChildAge,
      });
      setShowAddModal(false);
      setNewChildName('');
      setNewChildEmail('');
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to add child account');
    } finally {
      setAddLoading(false);
    }
  };

  const handleUploadPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadChildId || !photoFile || !photoConsent) return;

    setPhotoUploading(true);
    setPhotoMsg(null);
    try {
      await api.uploadChildPhoto(uploadChildId, photoFile, photoConsent);
      setPhotoMsg('Photo uploaded successfully with parental consent!');
      setUploadChildId(null);
      setPhotoFile(null);
      setPhotoConsent(false);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Photo upload failed');
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleDeletePhoto = async (childId: number) => {
    if (!confirm('Are you sure you want to remove this photo?')) return;
    try {
      await api.deleteChildPhoto(childId);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete photo');
    }
  };

  return (
    <RoleGuard allowedRoles={['PARENT']}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Parent Header */}
        <div className="bg-white rounded-[20px] p-6 sm:p-8 shadow-card-warm border border-amber-100 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-teal text-white flex items-center justify-center text-3xl shadow-bubbly">
              👨‍👩‍👧
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-teal text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Parent Guardian Portal
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-ink">
                Welcome, {parentData?.parent?.full_name || user?.full_name}!
              </h1>
              <p className="text-xs sm:text-sm text-ink-light">
                Monitor your children's Islamic learning, review recitation scores, and celebrate their badges.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center justify-center gap-2 bg-teal hover:bg-teal-hover text-white font-extrabold py-3 px-5 rounded-xl shadow-bubbly text-xs sm:text-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Child Account</span>
          </button>
        </div>

        {/* Children Grid */}
        <div className="mb-8">
          <h2 className="text-xl sm:text-2xl font-black text-ink mb-4">My Children</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {parentData?.children?.map((child: any) => (
              <div
                key={child.id}
                className="bg-white rounded-[20px] p-6 shadow-card-warm border border-amber-100 flex flex-col justify-between hover:shadow-card-gold transition-all"
              >
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-cream border border-amber-200 flex items-center justify-center text-3xl shadow-sm relative overflow-hidden">
                        {child.photo_path && child.photo_consent ? (
                          <img
                            src={child.photo_path}
                            alt={child.full_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          child.avatar || '👦'
                        )}
                      </div>

                      <div>
                        <h3 className="font-black text-ink text-lg">{child.full_name}</h3>
                        <p className="text-xs text-ink-light">{child.email} • Age {child.age}</p>
                      </div>
                    </div>

                    <span className="bg-gold-light border border-gold/40 text-amber-900 font-extrabold text-xs px-3 py-1 rounded-full">
                      Level {child.level}
                    </span>
                  </div>

                  {/* Child Quick Stats */}
                  <div className="grid grid-cols-3 gap-2 bg-[#FFFDF7] p-3 rounded-xl border border-amber-200/80 mb-4 text-center">
                    <div>
                      <div className="text-lg font-black text-teal flex items-center justify-center gap-1">
                        <Sparkles className="w-4 h-4 text-gold" />
                        <span>{child.xp}</span>
                      </div>
                      <span className="text-[10px] text-ink-light font-bold uppercase">Stars XP</span>
                    </div>

                    <div>
                      <div className="text-lg font-black text-amber-600 flex items-center justify-center gap-1">
                        <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
                        <span>{child.streak}d</span>
                      </div>
                      <span className="text-[10px] text-ink-light font-bold uppercase">Streak</span>
                    </div>

                    <div>
                      <div className="text-lg font-black text-ink flex items-center justify-center gap-1">
                        <Trophy className="w-4 h-4 text-gold" />
                        <span>{child.unlocked_badges_count}</span>
                      </div>
                      <span className="text-[10px] text-ink-light font-bold uppercase">Badges</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-amber-100">
                  <div className="flex items-center gap-2">
                    {/* Photo upload trigger */}
                    <button
                      onClick={() => setUploadChildId(child.id)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-teal hover:bg-cream p-2 rounded-lg border border-amber-200 transition-all"
                      title="Upload custom photo with consent"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>{child.photo_path ? 'Change Photo' : 'Add Photo'}</span>
                    </button>

                    {child.photo_path && (
                      <button
                        onClick={() => handleDeletePhoto(child.id)}
                        className="text-xs text-amber-700 hover:text-amber-900 p-2 rounded-lg transition-all"
                        title="Remove photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <Link
                    href={`/parent/children/${child.id}`}
                    className="inline-flex items-center gap-1.5 bg-teal hover:bg-teal-hover text-white font-extrabold text-xs py-2.5 px-4 rounded-xl shadow-bubbly transition-all"
                  >
                    <span>View Detailed Progress</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modal: Add Child */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-[20px] p-6 sm:p-8 max-w-md w-full shadow-2xl border border-amber-100">
              <h3 className="text-xl font-black text-ink mb-2">Add New Child Account</h3>
              <p className="text-xs text-ink-light mb-6">
                Create a child login connected directly to your family dashboard.
              </p>

              <form onSubmit={handleAddChild} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-ink uppercase mb-1">
                    Child's Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newChildName}
                    onChange={(e) => setNewChildName(e.target.value)}
                    placeholder="e.g. Zayd Al-Hassan"
                    className="w-full bg-[#FFFDF7] border border-amber-200 rounded-xl px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-teal"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink uppercase mb-1">
                    Child's Email (Unique login)
                  </label>
                  <input
                    type="email"
                    required
                    value={newChildEmail}
                    onChange={(e) => setNewChildEmail(e.target.value)}
                    placeholder="zayd@noorkids.com"
                    className="w-full bg-[#FFFDF7] border border-amber-200 rounded-xl px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-teal"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink uppercase mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={newChildPassword}
                    onChange={(e) => setNewChildPassword(e.target.value)}
                    className="w-full bg-[#FFFDF7] border border-amber-200 rounded-xl px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-teal"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink uppercase mb-1">
                    Age: {newChildAge} years old
                  </label>
                  <input
                    type="range"
                    min={4}
                    max={15}
                    value={newChildAge}
                    onChange={(e) => setNewChildAge(parseInt(e.target.value))}
                    className="w-full accent-teal"
                  />
                </div>

                <div className="flex items-center gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 bg-cream hover:bg-amber-100 text-ink font-bold py-3 rounded-xl text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={addLoading}
                    className="flex-1 bg-teal hover:bg-teal-hover text-white font-extrabold py-3 rounded-xl shadow-bubbly text-xs"
                  >
                    {addLoading ? 'Adding...' : 'Create Child Account'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Photo Upload with Parental Consent Checkbox */}
        {uploadChildId && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-[20px] p-6 sm:p-8 max-w-md w-full shadow-2xl border border-amber-100">
              <div className="flex items-center gap-2 mb-2 text-teal font-extrabold text-sm">
                <ShieldCheck className="w-5 h-5 text-teal" />
                <span>Parental Consent Required</span>
              </div>
              <h3 className="text-xl font-black text-ink mb-1">Upload Child Photo</h3>
              <p className="text-xs text-ink-light mb-6">
                Under child safety standards, photos are securely stored in private storage and require explicit parental consent.
              </p>

              <form onSubmit={handleUploadPhoto} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-ink uppercase mb-1.5">
                    Select Image File (Max 2MB)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-ink-light file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-cream file:text-teal hover:file:bg-amber-100"
                  />
                </div>

                {/* Explicit Consent Checkbox */}
                <div className="bg-amber-50 p-4 rounded-xl border border-amber-200">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={photoConsent}
                      onChange={(e) => setPhotoConsent(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded text-teal accent-teal cursor-pointer"
                    />
                    <span className="text-xs text-ink font-semibold leading-relaxed">
                      I confirm that I am the legal parent/guardian of this child and give explicit consent for this photo to be used inside their private NoorKids learning dashboard.
                    </span>
                  </label>
                </div>

                <div className="flex items-center gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setUploadChildId(null);
                      setPhotoConsent(false);
                      setPhotoFile(null);
                    }}
                    className="flex-1 bg-cream hover:bg-amber-100 text-ink font-bold py-3 rounded-xl text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={photoUploading || !photoConsent || !photoFile}
                    className="flex-1 bg-teal hover:bg-teal-hover text-white font-extrabold py-3 rounded-xl shadow-bubbly text-xs disabled:opacity-50"
                  >
                    {photoUploading ? 'Uploading...' : 'Save with Consent'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </RoleGuard>
  );
}
