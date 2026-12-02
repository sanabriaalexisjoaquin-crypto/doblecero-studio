'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FirebaseError } from 'firebase/app';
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
    setBusy(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const { user } = await signInWithPopup(auth, provider);
      await api('/api/profile', { method: 'POST', user });
      await reloadProfile(user);
      const token = await user.getIdTokenResult(true);
      const next = new URLSearchParams(window.location.search).get('next');
      const destination = next && next.startsWith('/') && !next.startsWith('//') ? next : '/perfil';
      router.replace(token.claims.admin === true ? '/admin' : destination);
    } catch (err) {
      if (err instanceof FirebaseError) {
        setError(authError(err.code));
      } else {
        setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión con Google.');
      }
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      {error && <Alert>{error}</Alert>}
      <button type="button" className="btn-ghost w-full normal-case tracking-normal" onClick={signIn} disabled={busy}>
        {busy ? <Loader2 className="animate-spin" size={16} /> : <span className="font-sans text-base font-bold text-violet">G</span>}
        Continuar con Google
      </button>
    </div>
  );
}
