// Reglas de negocio compartidas (cliente + servidor). Una sola fuente de verdad.
export const TZ = 'America/Argentina/Buenos_Aires';
export const OPEN_MIN = 12 * 60;      // 12:00
export const CLOSE_MIN = 24 * 60;     // 00:00
export const MAX_DAYS_AHEAD = 30;
export const CANCEL_LIMIT_HOURS = 24;
export const ACTIVE_STATUSES = ['confirmed', 'completed'];

export type ServiceId = 'recording' | 'mix' | 'mix_master' | 'pack';
export interface ServiceDef {
  id: ServiceId; name: string; description: string; price: number;
  unitLabel: string; conditions: string;
}

export const SERVICES: ServiceDef[] = [
  { id: 'recording', name: 'GRABACIÓN', price: 20, unitLabel: 'USD / hora',
    description: 'Uso del estudio y del equipamiento para grabar.', conditions: 'Sesiones de 1 a 12 horas.' },
  { id: 'mix', name: 'MIX', price: 25, unitLabel: 'USD / hora',
    description: 'Tiempo de trabajo dedicado a la mezcla de audio.', conditions: 'Duración flexible de 1 a 12 horas.' },
  { id: 'mix_master', name: 'MIX + MASTER', price: 37.5, unitLabel: 'USD / hora',
    description: 'Mezcla y masterización con tiempo para cuidar cada detalle.', conditions: 'Duración flexible de 1 a 12 horas.' },
  { id: 'pack', name: 'PACK COMPLETO', price: 40, unitLabel: 'USD / hora',
    description: 'Sesión integral de grabación, mezcla y masterización.', conditions: 'Duración flexible de 1 a 12 horas.' },
];
export const getService = (id: string) => SERVICES.find((s) => s.id === id);

export const MIN_HOURS = 1, MAX_HOURS = 12;

/** Valida la duración de la sesión y calcula el precio por hora. */
export function normalizeOrder(serviceId: string, hoursReq: any):
  { error: string } | { duration: number; price: number; service: ServiceDef } {
  const service = getService(serviceId);
  if (!service) return { error: 'Servicio inválido.' };
  const hours = Number(hoursReq);
  if (!Number.isInteger(hours) || hours < MIN_HOURS || hours > MAX_HOURS)
    return { error: `La duración debe ser de ${MIN_HOURS} a ${MAX_HOURS} horas.` };
  return { duration: hours, price: service.price * hours, service };
}

// ---------- Fechas y horas (siempre en hora de Buenos Aires) ----------
const pad = (n: number) => String(n).padStart(2, '0');

export function nowBA() {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const g = (t: string) => p.find((x) => x.type === t)!.value;
  return { date: `${g('year')}-${g('month')}-${g('day')}`, minutes: Number(g('hour')) * 60 + Number(g('minute')) };
}
export function addDays(date: string, n: number) {
  const d = new Date(date + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10);
}
export const isValidDateStr = (s: any) =>
  typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(s + 'T12:00:00Z').toISOString().slice(0, 10) === s;
export const isClosedDay = (date: string) => new Date(date + 'T12:00:00Z').getUTCDay() === 1; // lunes
export const fmt = (m: number) => `${pad(Math.floor((m % 1440) / 60))}:${pad(m % 60)}`; // 1440 -> 00:00
export const startTimestamp = (date: string, startMin: number) => Date.parse(`${date}T${fmt(startMin)}:00-03:00`);

/** Devuelve un mensaje de error si la fecha no se puede reservar. */
export function validateBookableDate(date: string, opts: { admin?: boolean } = {}): string | null {
  if (!isValidDateStr(date)) return 'Fecha inválida.';
  const today = nowBA().date;
  if (date < today) return 'No se pueden reservar fechas pasadas.';
  if (!opts.admin && date > addDays(today, MAX_DAYS_AHEAD)) return `Solo se puede reservar con hasta ${MAX_DAYS_AHEAD} días de anticipación.`;
  if (isClosedDay(date)) return 'El estudio está cerrado los lunes.';
  return null;
}
export function validateRange(date: string, startMin: number, duration: number, opts: { admin?: boolean } = {}): string | null {
  const e = validateBookableDate(date, opts); if (e) return e;
  if (!Number.isInteger(startMin) || startMin % 60 !== 0) return 'El horario de inicio debe ser en punto.';
  if (startMin < OPEN_MIN || startMin + duration * 60 > CLOSE_MIN) return 'La sesión debe estar dentro del horario de atención (12:00 a 00:00).';
  const now = nowBA();
  if (date === now.date && startMin <= now.minutes) return 'Ese horario ya pasó.';
  return null;
}

export interface Interval { startMin: number; endMin: number }
export const overlaps = (a: Interval, b: Interval) => a.startMin < b.endMin && b.startMin < a.endMin;

/** Horarios de inicio posibles para una duración, descartando los que se superponen con `busy`. */
export function freeStarts(date: string, durationHours: number, busy: Interval[]): number[] {
  const out: number[] = [];
  const now = nowBA();
  for (let s = OPEN_MIN; s + durationHours * 60 <= CLOSE_MIN; s += 60) {
    if (date === now.date && s <= now.minutes) continue;
    const cand = { startMin: s, endMin: s + durationHours * 60 };
    if (!busy.some((b) => overlaps(cand, b))) out.push(s);
  }
  return out;
}

export const STATUS_LABEL: Record<string, string> = { confirmed: 'Confirmado', cancelled: 'Cancelado', completed: 'Completado' };
export const usd = (n: number) => `USD ${new Intl.NumberFormat('en-US', {
  minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
  maximumFractionDigits: 2,
}).format(n)}`;
export const prettyDate = (d: string) =>
  new Date(d + 'T12:00:00Z').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

export interface Booking {
  id: string; userId: string; userName: string; userEmail: string; userPhone?: string;
  serviceId: ServiceId; serviceName: string; date: string; startTime: string; endTime: string;
  startMin: number; endMin: number; duration: number; songsCount: number; price: number;
  status: 'confirmed' | 'cancelled' | 'completed'; createdBy: 'client' | 'admin'; createdAt: string; updatedAt: string;
}
export interface BlockedSlot { id: string; date: string; startTime: string; endTime: string; startMin: number; endMin: number; wholeDay: boolean; reason: string; createdAt: string }
export interface UserProfile { uid: string; firstName: string; lastName: string; email: string; phone: string; artistName: string; role: string; createdAt: string }
