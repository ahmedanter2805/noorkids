'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { User, Mail, Lock, Phone, ArrowRight, Sparkles } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { register, loading } = useAuth();

  const [role, setRole] = useState<'CHILD' | 'PARENT'>('CHILD');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState(8);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await register({
        full_name: fullName,
        email,
        password,
        role,
        age: role === 'CHILD' ? age : undefined,
        phone_number: role === 'PARENT' ? phone : undefined,
      });
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please verify your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 sm:p-6 bg-[#FFF8E7]">
      <div className="bg-white rounded-[20px] shadow-card-warm p-6 sm:p-10 max-w-md w-full border border-amber-100">
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-cream text-teal rounded-2xl flex items-center justify-center text-3xl mx-auto mb-3 shadow-sm border border-amber-200">
            ✨
          </div>
          <h1 className="text-2xl font-black text-ink">Join NoorKids</h1>
          <p className="text-xs sm:text-sm text-ink-light mt-1">
            Create an account to start your glowing Islamic journey
          </p>
        </div>

        {/* Role Toggle */}
        <div className="flex bg-cream p-1 rounded-xl mb-6 border border-amber-200">
          <button
            type="button"
            onClick={() => setRole('CHILD')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              role === 'CHILD'
                ? 'bg-teal text-white shadow-sm'
                : 'text-ink-light hover:text-ink'
            }`}
          >
            👦 I am a Child Learner
          </button>
          <button
            type="button"
            onClick={() => setRole('PARENT')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              role === 'PARENT'
                ? 'bg-teal text-white shadow-sm'
                : 'text-ink-light hover:text-ink'
            }`}
          >
            👨‍👩‍👧 I am a Parent
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-gold text-amber-900 text-xs font-bold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-ink-light absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={role === 'CHILD' ? 'e.g. Tariq Ahmad' : 'e.g. Dr. Amina'}
                className="w-full bg-[#FFFDF7] border border-amber-200 rounded-xl pl-10 pr-4 py-3 text-sm text-ink font-medium focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-ink-light absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-[#FFFDF7] border border-amber-200 rounded-xl pl-10 pr-4 py-3 text-sm text-ink font-medium focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-ink-light absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full bg-[#FFFDF7] border border-amber-200 rounded-xl pl-10 pr-4 py-3 text-sm text-ink font-medium focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
              />
            </div>
          </div>

          {role === 'CHILD' ? (
            <div>
              <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
                Age: {age} years old
              </label>
              <input
                type="range"
                min={4}
                max={15}
                value={age}
                onChange={(e) => setAge(parseInt(e.target.value))}
                className="w-full accent-teal cursor-pointer"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
                Phone Number (Optional)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-ink-light absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+966 50 123 4567"
                  className="w-full bg-[#FFFDF7] border border-amber-200 rounded-xl pl-10 pr-4 py-3 text-sm text-ink font-medium focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || loading}
            className="w-full bg-teal hover:bg-teal-hover text-white font-extrabold py-3.5 px-4 rounded-xl shadow-bubbly transition-all text-sm flex items-center justify-center gap-2 mt-4"
          >
            {submitting ? 'Creating Account...' : 'Complete Registration'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-ink-light mt-6">
          Already registered?{' '}
          <Link href="/login" className="text-teal font-bold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
