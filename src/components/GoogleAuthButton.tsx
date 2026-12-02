'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { GoogleAuthProvider, getRedirectResult, signInWithPopup, signInWithRedirect, User } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { Alert } from '@/components/ui';
import { api } from '@/lib/api';
import { auth } from '@/lib/firebase';
import { authError } from '@/lib/validation';

const PENDING_KEY = 'doblecero-google-auth-pending';
const NEXT_KEY = 'doblecero-google-auth-next';

export function GoogleAuthButton() {
  const router = useRouter();
  const { reloadProfile } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const redirectHandled = useRef(false);

  const errorMessage = (err: unknown) => {
    if (err && typeof err === 'object' && 'code' in err && typeof err.code === 'string') {
      return authError(err.code);
    }
    return err instanceof Error ? err.message : authError('');
  };

  const completeSignIn = async (user: User) => {
    const token = await user.getIdTokenResult(true);
    await api('/api/profile', { method: 'POST', user });
    await reloadProfile(user);
    const next = new URLSearchParams(window.location.search).get('next')
      || window.sessionStorage.getItem(NEXT_KEY);
    const destination = next && next.startsWith('/') && !next.startsWith('//') ? next : '/perfil';
    window.sessionStorage.removeItem(NEXT_KEY);
    window.sessionStorage.removeItem(PENDING_KEY);
    router.replace(token.claims.admin === true ? '/admin' : destination);
  };

  useEffect(() => {
    if (redirectHandled.current) return;
    redirectHandled.current = true;
    const finishRedirect = async () => {
      const pending = window.sessionStorage.getItem(PENDING_KEY) === '1';
      try {
        await auth.authStateReady();
        const result = await getRedirectResult(auth);
        const user = result?.user || (pending ? auth.currentUser : null);
        if (!user) {
          if (pending) {
            window.sessionStorage.removeItem(PENDING_KEY);
            window.sessionStorage.removeItem(NEXT_KEY);
            setError('Google volvió al sitio, pero no se pudo recuperar la sesión. Revisá la configuración del dominio autorizado e intentá otra vez.');
          }
          return;
        }
        setBusy(true);
        await completeSignIn(user);
      } catch (err: unknown) {
        setError(errorMessage(err));
        setBusy(false);
      }
    };
    void finishRedirect();
  }, []);

  const signIn = async () => {
    setError('');
    setBusy(true);
    try {
      const next = new URLSearchParams(window.location.search).get('next');
      if (next && next.startsWith('/') && !next.startsWith('//')) {
        window.sessionStorage.setItem(NEXT_KEY, next);
      }
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        const result = await signInWithPopup(auth, provider);
        await completeSignIn(result.user);
        return;
      }
      window.sessionStorage.setItem(PENDING_KEY, '1');
      await signInWithRedirect(auth, provider);
    } catch (err: unknown) {
      window.sessionStorage.removeItem(PENDING_KEY);
      setError(errorMessage(err));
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
