'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { collection, doc, getDocs, query, where } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { db } from '@/lib/firebase';
import { api } from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';
import { Alert, Confirm, Field, Spinner, statusStyle } from '@/components/ui';
import { Booking, CANCEL_LIMIT_HOURS, STATUS_LABEL, prettyDate, startTimestamp, usd } from '@/lib/rules';

export default function Perfil() {
  const { user, profile, loading, reloadProfile } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', artistName: '' });
  const [msg, setMsg] = useState<{ k: 'success' | 'error'; t: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [toCancel, setToCancel] = useState<Booking | null>(null); const [cancelling, setCancelling] = useState(false);

  useEffect(() => { if (!loading && !user) router.replace('/login?next=/perfil'); }, [loading, user, router]);
  useEffect(() => { if (profile) setForm({ firstName: profile.firstName, lastName: profile.lastName, phone: profile.phone, artistName: profile.artistName || '' }); }, [profile]);

  const load = async () => {
    if (!user) return;
    try { // Las reglas de Firestore solo dejan leer reservas con userId == uid
      const s = await getDocs(query(collection(db, 'bookings'), where('userId', '==', user.uid)));
      setBookings(s.docs.map((d) => d.data() as Booking));
    } catch { setBookings([]); setMsg({ k: 'error', t: 'No se pudieron cargar tus reservas.' }); }
  };
  useEffect(() => { load(); }, [user]); // eslint-disable-line

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    if (form.firstName.trim().length < 2 || form.lastName.trim().length < 2) return setMsg({ k: 'error', t: 'Nombre y apellido son obligatorios.' });
    if (!/^\+?[0-9][0-9\s-]{7,15}$/.test(form.phone.trim())) return setMsg({ k: 'error', t: 'Teléfono inválido.' });
    setSaving(true);
    try { await api('/api/profile', { method: 'PATCH', body: form });
      await reloadProfile(); setMsg({ k: 'success', t: 'Datos actualizados.' }); } catch (err) {
      setMsg({ k: 'error', t: err instanceof Error ? err.message : 'No se pudieron guardar los cambios.' });
    }
    setSaving(false);
  };
  const cancel = async () => {
    if (!toCancel) return; setCancelling(true);
    try { await api(`/api/bookings/${toCancel.id}`, { method: 'PATCH', body: { action: 'cancel' } }); setMsg({ k: 'success', t: 'Reserva cancelada.' }); await load(); }
    catch (e: any) { setMsg({ k: 'error', t: e.message }); }
    setCancelling(false); setToCancel(null);
  };

  if (loading || !user) return <Spinner />;
  const now = Date.now();
  const canCancel = (b: Booking) => b.status === 'confirmed' && (startTimestamp(b.date, b.startMin) - now) / 3600000 >= CANCEL_LIMIT_HOURS;
  const sorted = [...(bookings || [])].sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
  const upcoming = sorted.filter((b) => b.status === 'confirmed' && startTimestamp(b.date, b.endMin) > now);
  const history = sorted.filter((b) => !upcoming.includes(b)).reverse();

  const Row = ({ b }: { b: Booking }) => (
    <div className="glass flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
      <div><p className="font-bold">{b.serviceName}{b.songsCount > 1 && ` · ${b.songsCount} canciones`}</p>
        <p className="capitalize text-silver">{prettyDate(b.date)} · {b.startTime}–{b.endTime} ({b.duration} h)</p></div>
      <div className="flex items-center gap-3"><span className="font-bold">{usd(b.price)}</span>
        <span className={`chip ${statusStyle[b.status]}`}>{STATUS_LABEL[b.status]}</span>
        {canCancel(b) && <button className="btn-danger !px-3 !py-1.5" onClick={() => setToCancel(b)}>Cancelar</button>}
        {b.status === 'confirmed' && !canCancel(b) && upcoming.includes(b) && <span className="text-[11px] text-silver">Cancelación solo con el estudio (menos de {CANCEL_LIMIT_HOURS} h)</span>}</div>
    </div>
  );
  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-10">
      <h1 className="font-display text-2xl font-bold tracking-widest pearl-text">MI PERFIL</h1>
      {msg && <Alert kind={msg.k}>{msg.t}</Alert>}
      <form onSubmit={save} className="glass grid gap-4 p-6 sm:grid-cols-2">
        <Field label="Nombre"><input className="input" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></Field>
        <Field label="Apellido"><input className="input" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></Field>
        <Field label="Correo electrónico"><input className="input opacity-60" value={user.email || ''} disabled /></Field>
        <Field label="Teléfono"><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
        <Field label="Nombre artístico"><input className="input" value={form.artistName} onChange={(e) => setForm({ ...form, artistName: e.target.value })} /></Field>
        <div className="flex items-end"><button className="btn-primary" disabled={saving}>{saving && <Loader2 className="animate-spin" size={14} />} Guardar cambios</button></div>
      </form>
      <section className="space-y-3">
        <div className="flex items-center justify-between"><h2 className="font-display text-sm font-bold uppercase tracking-widest text-cyan">Próximas reservas</h2><Link href="/reservar" className="btn-primary">Nueva reserva</Link></div>
        {bookings === null ? <Spinner /> : upcoming.length ? upcoming.map((b) => <Row key={b.id} b={b} />) : <p className="glass p-5 text-center text-sm text-silver">No tenés reservas próximas.</p>}
      </section>
      <section className="space-y-3">
        <h2 className="font-display text-sm font-bold uppercase tracking-widest text-cyan">Historial</h2>
        {bookings !== null && (history.length ? history.map((b) => <Row key={b.id} b={b} />) : <p className="glass p-5 text-center text-sm text-silver">Todavía no hay historial.</p>)}
      </section>
      {toCancel && <Confirm title="Cancelar reserva" confirmLabel="Sí, cancelar" busy={cancelling} onClose={() => setToCancel(null)} onConfirm={cancel}
        text={`¿Cancelar ${toCancel.serviceName} del ${prettyDate(toCancel.date)} a las ${toCancel.startTime}? El horario quedará libre para otros clientes.`} />}
    </div>
  );
}
