import 'server-only';
import { FieldValue } from 'firebase-admin/firestore';
import { adminDb, HttpError } from './core';
import {
  ACTIVE_STATUSES, BlockedSlot, Booking, CANCEL_LIMIT_HOURS, Interval, fmt, nowBA, normalizeOrder,
  overlaps, startTimestamp, validateRange,
} from '../rules';

const db = () => adminDb();

/** Intervalos ocupados de un día (reservas activas + bloqueos). */
export async function busyIntervals(date: string, excludeId?: string): Promise<Interval[]> {
  const [b, k] = await Promise.all([
    db().collection('bookings').where('date', '==', date).get(),
    db().collection('blockedSlots').where('date', '==', date).get(),
  ]);
  const out: Interval[] = [];
  b.forEach((d) => { const x = d.data(); if (ACTIVE_STATUSES.includes(x.status) && d.id !== excludeId) out.push({ startMin: x.startMin, endMin: x.endMin }); });
  k.forEach((d) => out.push({ startMin: d.data().startMin, endMin: d.data().endMin }));
  return out;
}

/**
 * Lee el día dentro de una transacción y escribe `days/{date}`: dos clientes que reserven
 * el mismo día compiten por el mismo documento, y Firestore reintenta/rechaza a uno de ellos.
 */
async function lockedDay(tx: FirebaseFirestore.Transaction, date: string, excludeId?: string) {
  const dayRef = db().doc(`days/${date}`);
  const [, bs, ks] = await Promise.all([
    tx.get(dayRef),
    tx.get(db().collection('bookings').where('date', '==', date)),
    tx.get(db().collection('blockedSlots').where('date', '==', date)),
  ]);
  const bookings = bs.docs.filter((d) => ACTIVE_STATUSES.includes(d.data().status) && d.id !== excludeId).map((d) => d.data() as Booking);
  const blocks = ks.docs.map((d) => d.data() as BlockedSlot);
  return { dayRef, bookings, blocks };
}
const touch = (tx: FirebaseFirestore.Transaction, ref: FirebaseFirestore.DocumentReference) =>
  tx.set(ref, { updatedAt: FieldValue.serverTimestamp() }, { merge: true });

function assertFree(iv: Interval, bookings: Booking[], blocks: BlockedSlot[]) {
  if (blocks.some((b) => overlaps(iv, b))) throw new HttpError(409, 'Ese horario está bloqueado por el estudio.');
  if (bookings.some((b) => overlaps(iv, b))) throw new HttpError(409, 'Ese horario se superpone con otra reserva. Elegí otro.');
}

export interface CreateInput {
  userId: string; userName: string; userEmail: string; userPhone?: string;
  serviceId: string; date: string; startMin: number; hours?: any; createdBy: 'client' | 'admin';
}
export async function createBooking(i: CreateInput): Promise<Booking> {
  const admin = i.createdBy === 'admin';
  const order = normalizeOrder(i.serviceId, i.hours);
  if ('error' in order) throw new HttpError(400, order.error);
  const err = validateRange(i.date, i.startMin, order.duration, { admin });
  if (err) throw new HttpError(400, err);
  const iv = { startMin: i.startMin, endMin: i.startMin + order.duration * 60 };
  const ref = db().collection('bookings').doc();
  const now = new Date().toISOString();
  const booking: Booking = {
    id: ref.id, userId: i.userId, userName: i.userName, userEmail: i.userEmail, userPhone: i.userPhone || '',
    serviceId: order.service.id, serviceName: order.service.name, date: i.date,
    startTime: fmt(iv.startMin), endTime: fmt(iv.endMin), startMin: iv.startMin, endMin: iv.endMin,
    duration: order.duration, songsCount: 0, price: order.price,
    status: 'confirmed', createdBy: i.createdBy, createdAt: now, updatedAt: now,
  };
  await db().runTransaction(async (tx) => {
    const { dayRef, bookings, blocks } = await lockedDay(tx, i.date);
    assertFree(iv, bookings, blocks);
    touch(tx, dayRef);
    tx.create(ref, booking);
  });
  return booking;
}

export async function modifyBooking(id: string, p: { date: string; startMin: number; hours?: any }): Promise<Booking> {
  const ref = db().doc(`bookings/${id}`);
  return db().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpError(404, 'Reserva no encontrada.');
    const cur = snap.data() as Booking;
    if (cur.status !== 'confirmed') throw new HttpError(400, 'Solo se pueden modificar reservas confirmadas.');
    const order = normalizeOrder(cur.serviceId, p.hours ?? cur.duration);
    if ('error' in order) throw new HttpError(400, order.error);
    const err = validateRange(p.date, p.startMin, order.duration, { admin: true });
    if (err) throw new HttpError(400, err);
    const iv = { startMin: p.startMin, endMin: p.startMin + order.duration * 60 };
    const { dayRef, bookings, blocks } = await lockedDay(tx, p.date, id);
    assertFree(iv, bookings, blocks);
    touch(tx, dayRef);
    const next: Booking = { ...cur, date: p.date, startMin: iv.startMin, endMin: iv.endMin, startTime: fmt(iv.startMin), endTime: fmt(iv.endMin),
      duration: order.duration, songsCount: cur.songsCount, price: order.price, updatedAt: new Date().toISOString() };
    tx.set(ref, next);
    return next;
  });
}

export async function changeStatus(id: string, action: 'cancel' | 'complete', actor: { uid: string; admin: boolean }): Promise<Booking> {
  const ref = db().doc(`bookings/${id}`);
  return db().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpError(404, 'Reserva no encontrada.');
    const cur = snap.data() as Booking;
    if (!actor.admin && cur.userId !== actor.uid) throw new HttpError(403, 'No podés modificar reservas de otros usuarios.');
    if (cur.status !== 'confirmed') throw new HttpError(400, 'La reserva ya no está confirmada.');
    if (action === 'complete' && !actor.admin) throw new HttpError(403, 'Solo el administrador puede completar reservas.');
    if (action === 'cancel' && !actor.admin) {
      const hoursLeft = (startTimestamp(cur.date, cur.startMin) - Date.now()) / 3600000;
      if (hoursLeft < CANCEL_LIMIT_HOURS)
        throw new HttpError(403, `Solo podés cancelar hasta ${CANCEL_LIMIT_HOURS} horas antes. Contactá al estudio.`);
    }
    const next: Booking = { ...cur, status: action === 'cancel' ? 'cancelled' : 'completed', updatedAt: new Date().toISOString() };
    tx.set(ref, next);
    return next;
  });
}

export async function createBlock(p: { date: string; wholeDay: boolean; startMin?: number; endMin?: number; reason?: string; force?: boolean }) {
  const dateErr = validateRange(p.date, 12 * 60, 0, { admin: true }) ;
  // Para bloqueos solo exigimos fecha válida y no pasada (el horario de inicio ya pasado del día de hoy sí se permite).
  if (dateErr && !/ya pasó/.test(dateErr)) throw new HttpError(400, dateErr.replace('El estudio está cerrado los lunes.', 'Los lunes ya está cerrado.'));
  const startMin = p.wholeDay ? 12 * 60 : Number(p.startMin);
  const endMin = p.wholeDay ? 24 * 60 : Number(p.endMin);
  if (!Number.isInteger(startMin) || !Number.isInteger(endMin) || startMin % 60 || endMin % 60 || startMin < 720 || endMin > 1440 || endMin <= startMin)
    throw new HttpError(400, 'Rango horario inválido.');
  const ref = db().collection('blockedSlots').doc();
  const block: BlockedSlot = { id: ref.id, date: p.date, startMin, endMin, startTime: fmt(startMin), endTime: fmt(endMin),
    wholeDay: !!p.wholeDay, reason: (p.reason || '').slice(0, 200), createdAt: new Date().toISOString() };
  await db().runTransaction(async (tx) => {
    const { dayRef, bookings } = await lockedDay(tx, p.date);
    const conflicts = bookings.filter((b) => overlaps({ startMin, endMin }, b));
    if (conflicts.length && !p.force)
      throw new HttpError(409, `Hay ${conflicts.length} reserva(s) confirmada(s) en ese rango.`,
        { needsConfirm: true, conflicts: conflicts.map((c) => `${c.userName} ${c.startTime}-${c.endTime}`) });
    touch(tx, dayRef);
    tx.create(ref, block);
  });
  return block;
}
export { nowBA };
