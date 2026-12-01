'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { Calendar } from '@/components/Calendar';
import { Alert, Spinner } from '@/components/ui';
import { api } from '@/lib/api';
import { MAX_DAYS_AHEAD, MAX_HOURS, MIN_HOURS, SERVICES, ServiceId, addDays, fmt, isClosedDay, nowBA, normalizeOrder, prettyDate, usd } from '@/lib/rules';

interface Slot { startMin: number; start: string; end: string }
const STEPS = ['Servicio', 'Duración', 'Fecha', 'Horario', 'Confirmar'];

export default function Reservar() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [serviceId, setServiceId] = useState<ServiceId | ''>('');
  const [hours, setHours] = useState(1);
  const [date, setDate] = useState(''); const [slots, setSlots] = useState<Slot[] | null>(null); const [slotMsg, setSlotMsg] = useState('');
  const [start, setStart] = useState<Slot | null>(null);
  const [blockedDays, setBlockedDays] = useState<string[]>([]);
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const [done, setDone] = useState<any>(null);

  useEffect(() => { if (!loading && !user) router.replace('/login?next=/reservar'); }, [loading, user, router]);
  useEffect(() => { api('/api/availability?blockedDays=1').then((r) => setBlockedDays(r.days)).catch(() => {}); }, []);

  const order = useMemo(() => serviceId ? normalizeOrder(serviceId, hours) : null, [serviceId, hours]);
  const ok = order && !('error' in order) ? order : null;
  const today = nowBA().date, last = addDays(today, MAX_DAYS_AHEAD);
  const disabled = (d: string) => d < today || d > last || isClosedDay(d) || blockedDays.includes(d);

  const loadSlots = async (d: string) => {
    if (!ok) return; setSlots(null); setSlotMsg(''); setStart(null);
    try { const r = await api(`/api/availability?date=${d}&serviceId=${serviceId}&hours=${hours}`); setSlots(r.starts); setSlotMsg(r.message || ''); }
    catch (e: any) { setSlots([]); setSlotMsg(e.message); }
  };
  const pickDate = (d: string) => { setDate(d); setError(''); loadSlots(d); setStep(4); };

  const confirm = async () => {
    if (!start) return; setBusy(true); setError('');
    try { setDone(await api('/api/bookings', { method: 'POST', body: { serviceId, date, startMin: start.startMin, hours } })); }
    catch (e: any) { setError(e.message); if (e.status === 409) { setStep(4); loadSlots(date); } }
    setBusy(false);
  };

  if (loading || !user) return <Spinner />;
  if (done) {
    const b = done.booking;
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <CheckCircle2 className="mx-auto mb-4 text-emerald-300" size={56} />
        <h1 className="font-display text-2xl font-bold tracking-widest pearl-text">¡RESERVA CONFIRMADA!</h1>
        <div className="glass mt-6 space-y-1 p-5 text-left text-sm">
          <p><b>{b.serviceName}</b></p><p className="capitalize">{prettyDate(b.date)}</p><p>{b.startTime} a {b.endTime} ({b.duration} h)</p><p>Precio estimado: {usd(b.price)}</p>
        </div>
        <div className="mt-6 flex justify-center gap-3"><Link href="/perfil" className="btn-primary">Mis reservas</Link><Link href="/" className="btn-ghost">Inicio</Link></div>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-6 font-display text-2xl font-bold tracking-widest pearl-text">RESERVAR SESIÓN</h1>
      <ol className="mb-8 flex gap-1 text-[10px] uppercase tracking-wider sm:text-xs">
        {STEPS.map((s, i) => <li key={s} className={`flex-1 border-b-2 pb-1 ${i + 1 <= step ? 'border-cyan text-cyan' : 'border-silver/20 text-silver/50'}`}>{i + 1}. {s}</li>)}
      </ol>
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}

      {step === 1 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {SERVICES.map((s) => (
            <button key={s.id} onClick={() => { setServiceId(s.id); setStart(null); setDate(''); setStep(2); }}
              className={`glass glass-hover p-5 text-left ${serviceId === s.id ? '!border-cyan' : ''}`}>
              <h3 className="font-display text-sm font-bold tracking-widest">{s.name}</h3>
              <p className="mt-2 font-display text-2xl font-black">{s.price}<span className="ml-1 text-xs font-normal text-silver">{s.unitLabel}</span></p>
              <p className="mt-2 text-sm text-silver">{s.description}</p>
            </button>
          ))}
        </div>
      )}

      {step === 2 && serviceId && (
        <div className="glass space-y-5 p-6">
          <div>
            <p className="label">Duración de la sesión</p>
            <div className="flex flex-wrap gap-2">{Array.from({ length: MAX_HOURS - MIN_HOURS + 1 }, (_, i) => i + MIN_HOURS).map((h) => (
              <button key={h} onClick={() => setHours(h)} className={h === hours ? 'btn-primary' : 'btn-ghost'}>{h} h</button>))}</div>
            <p className="mt-3 text-xs text-silver">Todos los servicios se reservan y cobran por hora.</p>
          </div>
          {ok && <p className="font-display text-xl">Precio estimado: <span className="pearl-text">{usd(ok.price)}</span></p>}
          <div className="flex justify-between"><button className="btn-ghost" onClick={() => setStep(1)}>Atrás</button><button className="btn-primary" onClick={() => setStep(3)}>Continuar</button></div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <Calendar value={date} onChange={pickDate} isDisabled={disabled} minMonth={today.slice(0, 7)} maxMonth={last.slice(0, 7)} />
          <p className="text-xs text-silver">Abierto de martes a domingo, de 12:00 a 00:00. Hasta {MAX_DAYS_AHEAD} días de anticipación.</p>
          <button className="btn-ghost" onClick={() => setStep(2)}>Atrás</button>
        </div>
      )}

      {step === 4 && (
        <div className="glass p-6">
          <p className="mb-4 capitalize text-silver">{date && prettyDate(date)} · sesión de {ok?.duration} h</p>
          {slots === null ? <Spinner label="Buscando horarios…" /> : slots.length === 0 ? <Alert kind="info">{slotMsg || 'No quedan horarios libres para esa duración ese día. Probá con otra fecha.'}</Alert> : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {slots.map((s) => <button key={s.startMin} onClick={() => { setStart(s); setStep(5); }} className={start?.startMin === s.startMin ? 'btn-primary' : 'btn-ghost'}>{s.start} – {s.end}</button>)}
            </div>)}
          <button className="btn-ghost mt-6" onClick={() => setStep(3)}>Cambiar fecha</button>
        </div>
      )}

      {step === 5 && ok && start && (
        <div className="glass space-y-3 p-6">
          <h2 className="font-display text-sm font-bold uppercase tracking-widest text-cyan">Resumen</h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
            <dt className="text-silver">Cliente</dt><dd>{profile ? `${profile.firstName} ${profile.lastName}` : user.email}</dd>
            <dt className="text-silver">Servicio</dt><dd>{ok.service.name}</dd>
            <dt className="text-silver">Fecha</dt><dd className="capitalize">{prettyDate(date)}</dd>
            <dt className="text-silver">Inicio</dt><dd>{start.start}</dd><dt className="text-silver">Fin</dt><dd>{start.end}</dd>
            <dt className="text-silver">Duración</dt><dd>{ok.duration} h</dd>
            <dt className="text-silver">Precio estimado</dt><dd className="font-bold">{usd(ok.price)}</dd>
          </dl>
          <p className="text-xs text-silver">No se realizan pagos online. El precio final se abona en el estudio.</p>
          <div className="flex justify-between pt-2"><button className="btn-ghost" onClick={() => setStep(4)} disabled={busy}>Atrás</button>
            <button className="btn-primary" onClick={confirm} disabled={busy}>{busy && <Loader2 className="animate-spin" size={14} />} Confirmar reserva</button></div>
        </div>
      )}
    </div>
  );
}
