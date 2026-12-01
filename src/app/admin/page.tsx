'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Ban, CalendarDays, CheckCircle2, Clock, Loader2, Users, XCircle, BarChart3, ClipboardList } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { Calendar } from '@/components/Calendar';
import { Alert, Confirm, Field, Modal, Spinner, statusStyle } from '@/components/ui';
import { api } from '@/lib/api';
import { BlockedSlot, Booking, MAX_HOURS, MIN_HOURS, SERVICES, STATUS_LABEL, UserProfile, fmt, isClosedDay, nowBA, prettyDate, usd } from '@/lib/rules';

type Data = { bookings: Booking[]; blocks: BlockedSlot[]; clients: UserProfile[] };
const TABS = [['resumen', 'Resumen', BarChart3], ['reservas', 'Reservas', ClipboardList], ['calendario', 'Calendario', CalendarDays], ['clientes', 'Clientes', Users]] as const;
const HOURS_OPTS = Array.from({ length: 12 }, (_, i) => 12 + i); // inicios 12..23

export default function Admin() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<string>('resumen');
  const [data, setData] = useState<Data | null>(null);
  const [flash, setFlash] = useState<{ k: 'success' | 'error' | 'info'; t: string } | null>(null);

  const load = async () => { try { setData(await api('/api/admin/data')); } catch (e: any) { setFlash({ k: 'error', t: e.message }); } };
  useEffect(() => { if (!loading && (!user || !isAdmin)) router.replace('/login'); }, [loading, user, isAdmin, router]);
  useEffect(() => { if (isAdmin) load(); }, [isAdmin]);

  const done = async (t: string) => { setFlash({ k: 'success', t }); await load(); };

  if (loading || !isAdmin) return <Spinner />;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-4 font-display text-2xl font-bold tracking-widest pearl-text">PANEL ADMIN</h1>
      <div className="mb-6 flex gap-2 overflow-x-auto">{TABS.map(([id, label, Icon]) => (
        <button key={id} onClick={() => setTab(id)} className={`${tab === id ? 'btn-primary' : 'btn-ghost'} shrink-0`}><Icon size={14} />{label}</button>))}</div>
      {flash && <div className="mb-4" onClick={() => setFlash(null)}><Alert kind={flash.k}>{flash.t}</Alert></div>}
      {!data ? <Spinner /> : tab === 'resumen' ? <Resumen d={data} /> : tab === 'reservas' ? <Reservas d={data} done={done} setFlash={setFlash} />
        : tab === 'calendario' ? <Calendario d={data} done={done} setFlash={setFlash} /> : <Clientes d={data} />}
    </div>
  );
}

function Stat({ icon: Icon, label, value }: any) {
  return <div className="glass p-4"><Icon className="mb-2 text-cyan" size={18} /><p className="font-display text-2xl font-black">{value}</p><p className="text-xs uppercase tracking-wider text-silver">{label}</p></div>;
}
function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  return <div className="mb-2 text-xs"><div className="mb-1 flex justify-between text-silver"><span>{label}</span><span>{value}</span></div>
    <div className="h-2 rounded bg-ink"><div className="h-2 rounded bg-gradient-to-r from-violet to-cyan" style={{ width: `${max ? (value / max) * 100 : 0}%` }} /></div></div>;
}

function Resumen({ d }: { d: Data }) {
  const today = nowBA().date;
  const c = (s: string) => d.bookings.filter((b) => b.status === s).length;
  const upcoming = d.bookings.filter((b) => b.status === 'confirmed' && b.date >= today).length;
  const hours = d.bookings.filter((b) => b.status !== 'cancelled').reduce((a, b) => a + b.duration, 0);
  const bySvc = SERVICES.map((s) => ({ n: s.name, v: d.bookings.filter((b) => b.serviceId === s.id && b.status !== 'cancelled').length }));
  const max = Math.max(1, ...bySvc.map((x) => x.v));
  return (<div className="space-y-6">
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
      <Stat icon={ClipboardList} label="Total reservas" value={d.bookings.length} /><Stat icon={Clock} label="Próximas" value={upcoming} />
      <Stat icon={CheckCircle2} label="Completadas" value={c('completed')} /><Stat icon={XCircle} label="Canceladas" value={c('cancelled')} />
      <Stat icon={Users} label="Clientes" value={d.clients.length} /><Stat icon={Clock} label="Horas reservadas" value={hours} /></div>
    <div className="glass p-5"><h2 className="mb-3 font-display text-xs uppercase tracking-widest text-cyan">Reservas por servicio (sin canceladas)</h2>
      {bySvc.map((x) => <Bar key={x.n} label={x.n} value={x.v} max={max} />)}</div></div>);
}

function BookingForm({ initial, onSubmit, busy, submitLabel }: { initial: Partial<Booking>; onSubmit: (v: any) => void; busy: boolean; submitLabel: string }) {
  const [date, setDate] = useState(initial.date || nowBA().date);
  const [startMin, setStartMin] = useState(initial.startMin || 720);
  const [hours, setHours] = useState(initial.duration || MIN_HOURS);
  return (<div className="space-y-3">
    <Field label="Fecha"><input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
    {isClosedDay(date) && <Alert>Los lunes el estudio está cerrado.</Alert>}
    <div className="grid grid-cols-2 gap-3">
      <Field label="Inicio"><select className="input" value={startMin} onChange={(e) => setStartMin(Number(e.target.value))}>{HOURS_OPTS.map((h) => <option key={h} value={h * 60}>{fmt(h * 60)}</option>)}</select></Field>
      <Field label="Horas"><select className="input" value={hours} onChange={(e) => setHours(Number(e.target.value))}>{Array.from({ length: MAX_HOURS - MIN_HOURS + 1 }, (_, i) => i + MIN_HOURS).map((h) => <option key={h}>{h}</option>)}</select></Field>
    </div>
    <button className="btn-primary w-full" disabled={busy} onClick={() => onSubmit({ date, startMin, hours })}>{busy && <Loader2 className="animate-spin" size={14} />}{submitLabel}</button></div>);
}

function Reservas({ d, done, setFlash }: { d: Data; done: (t: string) => Promise<void>; setFlash: any }) {
  const [q, setQ] = useState(''); const [status, setStatus] = useState(''); const [svc, setSvc] = useState(''); const [date, setDate] = useState('');
  const [sort, setSort] = useState('date_desc');
  const [sel, setSel] = useState<Booking | null>(null); const [mode, setMode] = useState<'view' | 'modify' | 'cancel' | 'complete'>('view'); const [busy, setBusy] = useState(false);
  const rows = useMemo(() => {
    const t = q.toLowerCase();
    const r = d.bookings.filter((b) => (!status || b.status === status) && (!svc || b.serviceId === svc) && (!date || b.date === date)
      && (!t || `${b.userName} ${b.userEmail} ${b.serviceName}`.toLowerCase().includes(t)));
    const key = (b: Booking) => sort.startsWith('price') ? b.price : sort.startsWith('client') ? b.userName.toLowerCase() : b.date + b.startTime;
    return r.sort((a, b) => (key(a) > key(b) ? 1 : -1) * (sort.endsWith('desc') ? -1 : 1));
  }, [d, q, status, svc, date, sort]);

  const act = async (body: any, okMsg: string) => {
    if (!sel) return; setBusy(true);
    try { await api(`/api/bookings/${sel.id}`, { method: 'PATCH', body }); setSel(null); setMode('view'); await done(okMsg); }
    catch (e: any) { setFlash({ k: 'error', t: e.message }); }
    setBusy(false);
  };
  return (<div className="space-y-4">
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
      <input className="input" placeholder="Buscar cliente, correo o servicio…" value={q} onChange={(e) => setQ(e.target.value)} />
      <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Todos los estados</option>{Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <select className="input" value={svc} onChange={(e) => setSvc(e.target.value)}><option value="">Todos los servicios</option>{SERVICES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
      <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
      <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}><option value="date_desc">Fecha ↓</option><option value="date_asc">Fecha ↑</option><option value="price_desc">Precio ↓</option><option value="price_asc">Precio ↑</option><option value="client_asc">Cliente A-Z</option></select>
    </div>
    <div className="glass overflow-x-auto"><table className="w-full min-w-[800px] text-left text-sm">
      <thead className="text-xs uppercase text-silver"><tr>{['Cliente', 'Servicio', 'Fecha', 'Inicio', 'Fin', 'Dur.', 'Precio', 'Estado'].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
      <tbody>{rows.map((b) => (<tr key={b.id} onClick={() => { setSel(b); setMode('view'); }} className="cursor-pointer border-t border-cyan/10 hover:bg-cyan/5">
        <td className="p-3">{b.userName}</td><td className="p-3">{b.serviceName}</td><td className="p-3">{b.date}</td><td className="p-3">{b.startTime}</td><td className="p-3">{b.endTime}</td>
        <td className="p-3">{b.duration} h</td><td className="p-3">{usd(b.price)}</td><td className="p-3"><span className={`chip ${statusStyle[b.status]}`}>{STATUS_LABEL[b.status]}</span></td></tr>))}</tbody></table>
      {!rows.length && <p className="p-6 text-center text-sm text-silver">No hay reservas con esos filtros.</p>}</div>
    {sel && mode === 'view' && (<Modal title="Detalle de la reserva" onClose={() => setSel(null)}>
      <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 text-sm">
        <dt className="text-silver">Cliente</dt><dd>{sel.userName}</dd><dt className="text-silver">Correo</dt><dd>{sel.userEmail || '—'}</dd><dt className="text-silver">Teléfono</dt><dd>{sel.userPhone || '—'}</dd>
        <dt className="text-silver">Servicio</dt><dd>{sel.serviceName}{sel.songsCount > 1 && ` · ${sel.songsCount} canciones`}</dd><dt className="text-silver">Fecha</dt><dd className="capitalize">{prettyDate(sel.date)}</dd>
        <dt className="text-silver">Horario</dt><dd>{sel.startTime} a {sel.endTime} ({sel.duration} h)</dd><dt className="text-silver">Precio</dt><dd>{usd(sel.price)}</dd>
        <dt className="text-silver">Estado</dt><dd>{STATUS_LABEL[sel.status]}</dd><dt className="text-silver">Creada por</dt><dd>{sel.createdBy === 'admin' ? 'Administrador' : 'Cliente'}</dd></dl>
      {sel.status === 'confirmed' && <div className="mt-5 flex flex-wrap gap-2"><button className="btn-ghost" onClick={() => setMode('modify')}>Modificar</button>
        <button className="btn-primary" onClick={() => setMode('complete')}>Marcar completada</button><button className="btn-danger" onClick={() => setMode('cancel')}>Cancelar</button></div>}</Modal>)}
    {sel && mode === 'modify' && <Modal title="Modificar reserva" onClose={() => setMode('view')}><BookingForm initial={sel} busy={busy} submitLabel="Guardar cambios" onSubmit={(v) => act({ action: 'modify', ...v }, 'Reserva modificada.')} /></Modal>}
    {sel && mode === 'cancel' && <Confirm title="Cancelar reserva" confirmLabel="Sí, cancelar" busy={busy} onClose={() => setMode('view')} text={`¿Cancelar la reserva de ${sel.userName} (${sel.date} ${sel.startTime})?`} onConfirm={() => act({ action: 'cancel' }, 'Reserva cancelada.')} />}
    {sel && mode === 'complete' && <Confirm title="Completar reserva" busy={busy} onClose={() => setMode('view')} text="¿Marcar esta reserva como completada?" onConfirm={() => act({ action: 'complete' }, 'Reserva completada.')} />}
  </div>);
}

function Calendario({ d, done, setFlash }: { d: Data; done: (t: string) => Promise<void>; setFlash: any }) {
  const [date, setDate] = useState(nowBA().date);
  const [busy, setBusy] = useState(false);
  const [bs, setBs] = useState(15 * 60); const [be, setBe] = useState(16 * 60); const [reason, setReason] = useState('');
  const [manual, setManual] = useState<any>({ clientId: '', guestName: '', guestEmail: '', serviceId: 'recording' });
  const [showManual, setShowManual] = useState(false); const [unlock, setUnlock] = useState<BlockedSlot | null>(null);
  const marks = useMemo(() => { const m: Record<string, number> = {}; d.bookings.filter((b) => b.status === 'confirmed').forEach((b) => (m[b.date] = (m[b.date] || 0) + 1)); return m; }, [d]);
  const dayB = d.bookings.filter((b) => b.date === date && b.status !== 'cancelled').sort((a, b) => a.startMin - b.startMin);
  const dayK = d.blocks.filter((k) => k.date === date);
  const slotState = (h: number) => { const iv = { startMin: h * 60, endMin: h * 60 + 60 };
    const k = dayK.find((x) => x.startMin < iv.endMin && iv.startMin < x.endMin); if (k) return { t: `Bloqueado${k.reason ? ': ' + k.reason : ''}`, c: 'text-red-300' };
    const b = dayB.find((x) => x.startMin < iv.endMin && iv.startMin < x.endMin); if (b) return { t: `${b.userName} · ${b.serviceName}`, c: 'text-cyan' };
    return { t: 'Libre', c: 'text-silver/60' }; };

  const block = async (wholeDay: boolean, force = false) => {
    setBusy(true);
    try { await api('/api/admin/blocks', { method: 'POST', body: { date, wholeDay, startMin: bs, endMin: be, reason, force } }); await done(wholeDay ? 'Día bloqueado.' : 'Horario bloqueado.'); }
    catch (e: any) {
      if (e.data?.needsConfirm && window.confirm(`${e.message}\n${e.data.conflicts.join('\n')}\n\nEl bloqueo NO cancela esas reservas. ¿Bloquear de todas formas?`)) { setBusy(false); return block(wholeDay, true); }
      if (!e.data?.needsConfirm) setFlash({ k: 'error', t: e.message });
    }
    setBusy(false);
  };
  const createManual = async (v: any) => {
    setBusy(true);
    try { await api('/api/admin/bookings', { method: 'POST', body: { ...manual, ...v } }); setShowManual(false); await done('Reserva manual creada.'); }
    catch (e: any) { setFlash({ k: 'error', t: e.message }); }
    setBusy(false);
  };
  const removeBlock = async () => {
    if (!unlock) return; setBusy(true);
    try { await api(`/api/admin/blocks/${unlock.id}`, { method: 'DELETE' }); setUnlock(null); await done('Bloqueo eliminado.'); } catch (e: any) { setFlash({ k: 'error', t: e.message }); }
    setBusy(false);
  };
  return (<div className="grid gap-6 lg:grid-cols-[360px_1fr]">
    <Calendar value={date} onChange={setDate} marks={marks} isDisabled={(x) => isClosedDay(x)} />
    <div className="space-y-5">
      <h2 className="font-display text-sm uppercase tracking-widest text-cyan capitalize">{prettyDate(date)}</h2>
      {isClosedDay(date) ? <Alert kind="info">Lunes: el estudio está cerrado.</Alert> : (<>
        <div className="glass divide-y divide-cyan/10 text-sm">{HOURS_OPTS.map((h) => { const s = slotState(h); return <div key={h} className="flex gap-4 px-4 py-2"><span className="w-14 text-silver">{fmt(h * 60)}</span><span className={s.c}>{s.t}</span></div>; })}</div>
        <div className="glass space-y-3 p-4"><h3 className="font-display text-xs uppercase tracking-widest">Bloquear</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <select className="input" value={bs} onChange={(e) => setBs(Number(e.target.value))}>{HOURS_OPTS.map((h) => <option key={h} value={h * 60}>Desde {fmt(h * 60)}</option>)}</select>
            <select className="input" value={be} onChange={(e) => setBe(Number(e.target.value))}>{[13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24].map((h) => <option key={h} value={h * 60}>Hasta {fmt(h * 60)}</option>)}</select>
            <input className="input" placeholder="Motivo (opcional)" value={reason} onChange={(e) => setReason(e.target.value)} /></div>
          <div className="flex flex-wrap gap-2"><button className="btn-ghost" disabled={busy} onClick={() => block(false)}><Ban size={14} />Bloquear horario</button>
            <button className="btn-danger" disabled={busy} onClick={() => block(true)}>Bloquear día completo</button>
            <button className="btn-primary" onClick={() => setShowManual(true)}>Reserva manual</button></div>
          {dayK.map((k) => <div key={k.id} className="flex items-center justify-between rounded-lg border border-red-400/30 px-3 py-2 text-sm"><span>{k.wholeDay ? 'Día completo' : `${k.startTime}–${k.endTime}`} {k.reason && `· ${k.reason}`}</span>
            <button className="btn-ghost !px-3 !py-1" onClick={() => setUnlock(k)}>Desbloquear</button></div>)}</div></>)}
    </div>
    {unlock && <Confirm title="Desbloquear" busy={busy} onClose={() => setUnlock(null)} onConfirm={removeBlock} text="¿Eliminar este bloqueo? El horario volverá a estar disponible al público." />}
    {showManual && (<Modal title="Reserva manual" onClose={() => setShowManual(false)}><div className="space-y-3">
      <Field label="Cliente registrado"><select className="input" value={manual.clientId} onChange={(e) => setManual({ ...manual, clientId: e.target.value })}><option value="">— Cliente sin cuenta —</option>{d.clients.map((c) => <option key={c.uid} value={c.uid}>{c.firstName} {c.lastName} ({c.email})</option>)}</select></Field>
      {!manual.clientId && <div className="grid gap-3 sm:grid-cols-2"><Field label="Nombre"><input className="input" value={manual.guestName} onChange={(e) => setManual({ ...manual, guestName: e.target.value })} /></Field>
        <Field label="Correo (opcional)"><input className="input" value={manual.guestEmail} onChange={(e) => setManual({ ...manual, guestEmail: e.target.value })} /></Field></div>}
      <Field label="Servicio"><select className="input" value={manual.serviceId} onChange={(e) => setManual({ ...manual, serviceId: e.target.value })}>{SERVICES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
      <BookingForm key={manual.serviceId} initial={{ date, serviceId: manual.serviceId }} busy={busy} submitLabel="Crear reserva" onSubmit={createManual} /></div></Modal>)}
  </div>);
}

function Clientes({ d }: { d: Data }) {
  const [open, setOpen] = useState<string | null>(null); const [q, setQ] = useState('');
  const list = d.clients.filter((c) => `${c.firstName} ${c.lastName} ${c.email} ${c.artistName}`.toLowerCase().includes(q.toLowerCase()));
  return (<div className="space-y-3">
    <input className="input max-w-sm" placeholder="Buscar cliente…" value={q} onChange={(e) => setQ(e.target.value)} />
    {list.map((c) => { const hist = d.bookings.filter((b) => b.userId === c.uid).sort((a, b) => b.date.localeCompare(a.date));
      return (<div key={c.uid} className="glass p-4"><button className="flex w-full flex-wrap items-center justify-between gap-2 text-left" onClick={() => setOpen(open === c.uid ? null : c.uid)}>
        <span><b>{c.firstName} {c.lastName}</b> {c.artistName && <span className="text-cyan">({c.artistName})</span>}<br /><span className="text-xs text-silver">{c.email} · {c.phone}</span></span>
        <span className="chip border-cyan/40 text-cyan">{hist.length} reservas</span></button>
        {open === c.uid && <div className="mt-3 space-y-1 border-t border-cyan/10 pt-3 text-sm">{hist.length ? hist.map((b) => <p key={b.id}>{b.date} {b.startTime}–{b.endTime} · {b.serviceName} · {usd(b.price)} · <span className="text-silver">{STATUS_LABEL[b.status]}</span></p>) : <p className="text-silver">Sin reservas.</p>}</div>}</div>); })}
    {!list.length && <p className="glass p-6 text-center text-sm text-silver">No hay clientes registrados.</p>}</div>);
}
