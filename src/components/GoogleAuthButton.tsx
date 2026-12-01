'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { Alert } from '@/components/ui';
import { api } from '@/lib/api';
import { auth } from '@/lib/firebase';
import { authError } from '@/lib/validation';

export function GoogleAuthButton() {
  const router = useRouter();
  const { reloadProfile } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const signIn = async () => {
    setError('');
    setBusy(true);
    try {
      const { user } = await signInWithPopup(auth, new GoogleAuthProvider());
      await api('/api/profile', { method: 'POST' });
      await reloadProfile();
      const token = await user.getIdTokenResult(true);
      const next = new URLSearchParams(window.location.search).get('next');
      router.push(token.claims.admin === true ? '/admin' : next && next.startsWith('/') && !next.startsWith('//') ? next : '/perfil');
    } catch (err: any) {
      setError(authError(err.code));
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      {error && <Alert>{error}</Alert>}
      <button type="button" className="btn-ghost w-full" onClick={signIn} disabled={busy}>
        {busy ? <Loader2 className="animate-spin" size={14} /> : <span className="font-bold text-base text-[#4285F4]">G</span>}
        Continuar con Google
      </button>
    </div>
  );
}
