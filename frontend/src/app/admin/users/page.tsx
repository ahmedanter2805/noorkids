'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import RoleGuard from '@/components/RoleGuard';
import { api } from '@/lib/api';
import { ArrowLeft, Trash2, Shield, Users, Sparkles } from 'lucide-react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    try {
      const res = await api.getAdminUsers();
      setUsers(res.users || []);
    } catch (err) {
      console.error('Failed to load users', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleDeleteUser = async (id: number) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.deleteAdminUser(id);
      await loadUsers();
    } catch (err: any) {
      alert(err.message || 'Failed to delete user');
    }
  };

  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/admin/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-teal hover:underline mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Admin Dashboard
        </Link>

        <div className="bg-white rounded-[20px] p-6 sm:p-8 shadow-card-warm border border-amber-100 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-ink">User Directory</h1>
              <p className="text-xs sm:text-sm text-ink-light">
                {users.length} accounts registered across Child, Parent, and Admin roles
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-amber-200 text-ink-light uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Stats</th>
                  <th className="py-3 px-4">Created</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-cream/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-ink">
                      <div>{u.full_name}</div>
                      <div className="text-[11px] text-ink-light font-normal">{u.email}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      {u.role === 'CHILD' && (
                        <span className="bg-gold text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase">
                          Child
                        </span>
                      )}
                      {u.role === 'PARENT' && (
                        <span className="bg-teal text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                          Parent
                        </span>
                      )}
                      {u.role === 'ADMIN' && (
                        <span className="bg-slate-800 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                          Admin
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-xs font-semibold text-ink-light">
                      {u.role === 'CHILD' && u.child && (
                        <span>
                          {u.child.xp} XP • Lvl {u.child.level} • {u.child.streak}d streak
                        </span>
                      )}
                      {u.role === 'PARENT' && u.parent_profile && (
                        <span>{u.parent_profile.phone_number || 'No phone'}</span>
                      )}
                      {u.role === 'ADMIN' && <span className="text-teal font-bold">System Admin</span>}
                    </td>

                    <td className="py-3.5 px-4 text-xs text-ink-light">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {u.role !== 'ADMIN' && (
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="text-amber-800 hover:text-amber-950 p-1.5 hover:bg-cream rounded-lg transition-all"
                          title="Delete User"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </RoleGuard>
  );
}
