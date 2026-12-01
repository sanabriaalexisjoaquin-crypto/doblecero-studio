'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { api } from '@/lib/api';
import type { UserProfile } from '@/lib/rules';

interface Ctx { user: User | null; profile: UserProfile | null; isAdmin: boolean; loading: boolean; logout: () => Promise<void>; reloadProfile: (user?: User | null) => Promise<void> }
const AuthCtx = createContext<Ctx>({} as Ctx);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async (u: User | null) => {
    if (!u) { setProfile(null); setIsAdmin(false); return; }
    const tok = await u.getIdTokenResult();
    setIsAdmin(tok.claims.admin === true);
    try { const result = await api<{ profile: UserProfile | null }>('/api/profile', { user: u }); setProfile(result.profile); } catch { setProfile(null); }
  };
  useEffect(() => onAuthStateChanged(auth, async (u) => { setUser(u); await load(u); setLoading(false); }), []);

  return (
    <AuthCtx.Provider value={{ user, profile, isAdmin, loading, logout: () => signOut(auth), reloadProfile: (u) => load(u === undefined ? auth.currentUser : u) }}>
      {children}
    </AuthCtx.Provider>
  );
}
