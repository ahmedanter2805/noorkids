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
    try {
      const cachedUser = localStorage.getItem('nk_user');
      const token = localStorage.getItem('nk_token');
      if (cachedUser && token) {
        setUser(JSON.parse(cachedUser));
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
        .catch(() => {
          // Token expired or invalid
          localStorage.removeItem('nk_token');
          localStorage.removeItem('nk_user');
          setUser(null);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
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
