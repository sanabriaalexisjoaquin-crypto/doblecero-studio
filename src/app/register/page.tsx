'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { auth, db } from '@/lib/firebase';
import { RegisterValues, authError, validateRegister } from '@/lib/validation';
import { Alert, Field } from '@/components/ui';
import { GoogleAuthButton } from '@/components/GoogleAuthButton';

const empty: RegisterValues = { firstName: '', lastName: '', email: '', phone: '', artistName: '', password: '', confirm: '' };

export default function Register() {
  const router = useRouter();
  const [v, setV] = useState(empty); const [errors, setErrors] = useState<any>({});
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [ok, setOk] = useState(false);
  const set = (k: keyof RegisterValues) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    const errs = validateRegister(v); setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, v.email.trim(), v.password);
      await updateProfile(user, { displayName: `${v.firstName.trim()} ${v.lastName.trim()}` });
      // El rol siempre es "client": las reglas de Firestore rechazan cualquier otro valor.
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid, firstName: v.firstName.trim(), lastName: v.lastName.trim(), email: user.email, phone: v.phone.trim(),
        artistName: v.artistName.trim(), role: 'client', createdAt: new Date().toISOString(),
      });
      setOk(true); setTimeout(() => router.push('/perfil'), 1500);
    } catch (err: any) { setError(authError(err.code) || err.message); setBusy(false); }
  };
  if (ok) return <div className="mx-auto max-w-md px-4 py-20"><Alert kind="success">¡Registro exitoso! Te estamos llevando a tu perfil…</Alert></div>;
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <form onSubmit={submit} className="glass space-y-5 p-6 sm:p-8" noValidate>
        <div>
          <p className="eyebrow">Doblecero Studio</p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-.04em]">Creá tu cuenta</h1>
          <p className="mt-2 text-sm leading-6 text-silver">Guardá tus datos y reservá sesiones desde la web.</p>
        </div>
        {error && <Alert>{error}</Alert>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nombre" error={errors.firstName}><input className="input" value={v.firstName} onChange={set('firstName')} autoComplete="given-name" /></Field>
          <Field label="Apellido" error={errors.lastName}><input className="input" value={v.lastName} onChange={set('lastName')} autoComplete="family-name" /></Field>
        </div>
        <Field label="Correo electrónico" error={errors.email}><input className="input" type="email" value={v.email} onChange={set('email')} autoComplete="email" /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Teléfono" error={errors.phone}><input className="input" type="tel" value={v.phone} onChange={set('phone')} placeholder="+54 11 1234 5678" /></Field>
          <Field label="Nombre artístico (opcional)"><input className="input" value={v.artistName} onChange={set('artistName')} /></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Contraseña" error={errors.password}><input className="input" type="password" value={v.password} onChange={set('password')} autoComplete="new-password" /></Field>
          <Field label="Confirmar contraseña" error={errors.confirm}><input className="input" type="password" value={v.confirm} onChange={set('confirm')} autoComplete="new-password" /></Field>
        </div>
        <button className="btn-primary w-full" disabled={busy}>{busy && <Loader2 className="animate-spin" size={14} />} Registrarme</button>
        <div className="flex items-center gap-3 text-xs text-silver/60">
          <span className="h-px flex-1 bg-white/10" />
          <span>o también</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>
        <GoogleAuthButton />
        <p className="text-center text-xs text-silver">Después de ingresar, completá tu teléfono en el perfil para poder reservar.</p>
        <p className="text-center text-sm text-silver">¿Ya tenés cuenta? <Link href="/login" className="text-cyan hover:underline">Iniciar sesión</Link></p>
      </form>
    </div>
  );
}
