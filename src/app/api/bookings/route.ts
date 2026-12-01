import { adminDb, getUser, handle, readJson, HttpError } from '@/lib/server/core';
import { createBooking } from '@/lib/server/bookings';

export const POST = handle(async (req) => {
  const u = await getUser(req);
  const b = await readJson(req);
  // Nombre/correo salen de Firestore y del token, no del navegador.
  const prof = (await adminDb().doc(`users/${u.uid}`).get()).data();
  if (!prof) throw new HttpError(400, 'No se encontró tu perfil. Cerrá sesión y volvé a ingresar.');
  const booking = await createBooking({
    userId: u.uid, userName: `${prof.firstName} ${prof.lastName}`.trim(), userEmail: u.email || prof.email, userPhone: prof.phone,
    serviceId: String(b.serviceId), date: String(b.date), startMin: Number(b.startMin), hours: b.hours, createdBy: 'client',
  });
  return { booking };
});
