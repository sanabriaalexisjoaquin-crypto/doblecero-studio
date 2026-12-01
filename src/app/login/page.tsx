'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { authError } from '@/lib/validation';
import { Alert, Field } from '@/components/ui';
import { GoogleAuthButton } from '@/components/GoogleAuthButton';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (!email.trim() || !password) return setError('Completá correo y contraseña.');
    setBusy(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const tok = await cred.user.getIdTokenResult(true);
      const next = new URLSearchParams(window.location.search).get('next');
      router.push(tok.claims.admin === true ? '/admin' : next && next.startsWith('/') ? next : '/perfil');
    } catch (err: any) { setError(authError(err.code)); setBusy(false); }
  };
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <form onSubmit={submit} className="glass space-y-4 p-6">
        <h1 className="font-display text-xl font-bold tracking-widest pearl-text">INICIAR SESIÓN</h1>
        {error && <Alert>{error}</Alert>}
        <Field label="Correo electrónico"><input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label="Contraseña"><input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        <button className="btn-primary w-full" disabled={busy}>{busy && <Loader2 className="animate-spin" size={14} />} Ingresar</button>
        <div className="flex items-center gap-3 text-xs text-silver/70"><span className="h-px flex-1 bg-white/10" />o también<span className="h-px flex-1 bg-white/10" /></div>
        <GoogleAuthButton />
        <p className="text-center text-sm text-silver">¿No tenés cuenta? <Link href="/register" className="text-cyan hover:underline">Registrate</Link></p>
      </form>
    </div>
  );
}
