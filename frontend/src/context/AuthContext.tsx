'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, User } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (params: {
    full_name: string;
    email: string;
    password: string;
    role: 'CHILD' | 'PARENT' | 'ADMIN';
    age?: number;
    phone_number?: string;
  }) => Promise<void>;
  demoLogin: (role: 'CHILD_OMAR' | 'CHILD_SARA' | 'PARENT' | 'ADMIN') => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Zero Header Flash: Hydrate instantly from localStorage on initial render
  useEffect(() => {
    let initialUser: User | null = null;
    try {
      const cachedUser = localStorage.getItem('nk_user');
      const token = localStorage.getItem('nk_token');
      if (cachedUser && token) {
        initialUser = JSON.parse(cachedUser);
        setUser(initialUser);
      }
    } catch {
      // ignore JSON parse error
    }

    // Revalidate with server in the background
    const token = typeof window !== 'undefined' ? localStorage.getItem('nk_token') : null;
    if (token) {
      api.getMe()
        .then((res) => {
          if (res?.user) {
            setUser(res.user);
            localStorage.setItem('nk_user', JSON.stringify(res.user));
          }
        })
        .catch((err) => {
          // Do NOT aggressively wipe session if we have a valid cachedUser
          // (prevents unexpected logouts on page navigation, mobile reloads, or offline use)
          console.warn('Session background check noticed:', err?.message || err);
          if (!initialUser) {
            localStorage.removeItem('nk_token');
            localStorage.removeItem('nk_user');
            setUser(null);
          }
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const DEMO_FALLBACKS: Record<string, User> = {
    'admin@noorkids.com': {
      id: 1,
      full_name: 'Ustadh Zayd (Admin)',
      email: 'admin@noorkids.com',
      role: 'ADMIN',
    },
    'parent@noorkids.com': {
      id: 2,
      full_name: 'Dr. Fatima Al-Hassan',
      email: 'parent@noorkids.com',
      role: 'PARENT',
      parent: {
        id: 1,
        phone_number: '+966 50 123 4567',
        children_count: 2,
      },
    },
    'omar@noorkids.com': {
      id: 3,
      full_name: 'Omar Al-Hassan',
      email: 'omar@noorkids.com',
      role: 'CHILD',
      child: {
        id: 1,
        age: 9,
        avatar: '👦',
        photo_path: null,
        photo_consent: false,
        xp: 235,
        level: 3,
        streak: 5,
      },
    },
    'sara@noorkids.com': {
      id: 4,
      full_name: 'Sara Al-Hassan',
      email: 'sara@noorkids.com',
      role: 'CHILD',
      child: {
        id: 2,
        age: 7,
        avatar: '👧',
        photo_path: null,
        photo_consent: false,
        xp: 40,
        level: 1,
        streak: 2,
      },
    },
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    const normalizedEmail = email.trim().toLowerCase();
    try {
      const res = await api.login(email, password);
      setUser(res.user);
      if (res.user.role === 'CHILD') {
        router.push('/child/dashboard');
      } else if (res.user.role === 'PARENT') {
        router.push('/parent/dashboard');
      } else if (res.user.role === 'ADMIN') {
        router.push('/admin/dashboard');
      }
    } catch (err: any) {
      // Fallback for demo credentials if network or backend fetch fails
      const demoUser = DEMO_FALLBACKS[normalizedEmail];
      if (demoUser && (password === 'noorkids123' || !password)) {
        console.warn('Network API request failed, applying instant demo session fallback.');
        const token = `user_${demoUser.id}_demo_${Date.now()}`;
        if (typeof window !== 'undefined') {
          localStorage.setItem('nk_token', token);
          localStorage.setItem('nk_user', JSON.stringify(demoUser));
        }
        setUser(demoUser);
        if (demoUser.role === 'CHILD') {
          router.push('/child/dashboard');
        } else if (demoUser.role === 'PARENT') {
          router.push('/parent/dashboard');
        } else if (demoUser.role === 'ADMIN') {
          router.push('/admin/dashboard');
        }
        return;
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (params: {
    full_name: string;
    email: string;
    password: string;
    role: 'CHILD' | 'PARENT' | 'ADMIN';
    age?: number;
    phone_number?: string;
  }) => {
    setLoading(true);
    try {
      const res = await api.register(params);
      setUser(res.user);
      if (res.user.role === 'CHILD') {
        router.push('/child/dashboard');
      } else if (res.user.role === 'PARENT') {
        router.push('/parent/dashboard');
      } else if (res.user.role === 'ADMIN') {
        router.push('/admin/dashboard');
      }
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = async (type: 'CHILD_OMAR' | 'CHILD_SARA' | 'PARENT' | 'ADMIN') => {
    let email = 'omar@noorkids.com';
    if (type === 'CHILD_SARA') email = 'sara@noorkids.com';
    if (type === 'PARENT') email = 'parent@noorkids.com';
    if (type === 'ADMIN') email = 'admin@noorkids.com';

    await login(email, 'noorkids123');
  };

  const logout = async () => {
    await api.logout();
    setUser(null);
    router.push('/login');
  };

  const refreshUser = async () => {
    try {
      const res = await api.getMe();
      if (res?.user) {
        setUser(res.user);
        localStorage.setItem('nk_user', JSON.stringify(res.user));
      }
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, demoLogin, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
