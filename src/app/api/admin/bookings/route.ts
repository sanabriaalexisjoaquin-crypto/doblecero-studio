import { adminDb, handle, readJson, requireAdmin, HttpError } from '@/lib/server/core';
import { createBooking } from '@/lib/server/bookings';

// Reserva manual creada por el administrador (cliente registrado o invitado).
export const POST = handle(async (req) => {
  await requireAdmin(req);
  const b = await readJson(req);
  let userId = 'guest', name = String(b.guestName || '').trim(), email = String(b.guestEmail || '').trim(), phone = '';
  if (b.clientId) {
    const p = (await adminDb().doc(`users/${b.clientId}`).get()).data();
    if (!p) throw new HttpError(404, 'Cliente no encontrado.');
    userId = p.uid; name = `${p.firstName} ${p.lastName}`.trim(); email = p.email; phone = p.phone;
  }
  if (!name) throw new HttpError(400, 'Elegí un cliente o escribí el nombre del cliente.');
  const booking = await createBooking({ userId, userName: name, userEmail: email, userPhone: phone, serviceId: String(b.serviceId),
    date: String(b.date), startMin: Number(b.startMin), hours: b.hours, createdBy: 'admin' });
  return { booking };
});
