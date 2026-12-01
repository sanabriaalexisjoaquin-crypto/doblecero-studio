import { adminDb, handle, HttpError } from '@/lib/server/core';
import { busyIntervals } from '@/lib/server/bookings';
import { fmt, freeStarts, nowBA, normalizeOrder, validateBookableDate } from '@/lib/rules';

export const dynamic = 'force-dynamic';

// Público: solo devuelve horarios libres (nunca datos de otros clientes).
export const GET = handle(async (req) => {
  const q = new URL(req.url).searchParams;
  if (q.get('blockedDays')) {
    const snap = await adminDb().collection('blockedSlots').where('date', '>=', nowBA().date).get();
    return { days: Array.from(new Set(snap.docs.filter((d) => d.data().wholeDay).map((d) => d.data().date))) };
  }
  const date = q.get('date') || '';
  const order = normalizeOrder(q.get('serviceId') || '', q.get('hours'));
  if ('error' in order) throw new HttpError(400, order.error);
  const err = validateBookableDate(date);
  if (err) return { starts: [], message: err };
  const starts = freeStarts(date, order.duration, await busyIntervals(date));
  return { starts: starts.map((s) => ({ startMin: s, start: fmt(s), end: fmt(s + order.duration * 60) })), duration: order.duration };
});
