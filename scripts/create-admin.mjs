// Uso: npm run create-admin  (lee .env.local)
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('Faltan variables en .env.local (FIREBASE_*, ADMIN_EMAIL, ADMIN_PASSWORD).');
  process.exit(1);
}
if (ADMIN_PASSWORD.length < 10) { console.error('ADMIN_PASSWORD debe tener al menos 10 caracteres.'); process.exit(1); }

initializeApp({ credential: cert({ projectId: FIREBASE_PROJECT_ID, clientEmail: FIREBASE_CLIENT_EMAIL, privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') }) });
const auth = getAuth();
let user;
try {
  user = await auth.getUserByEmail(ADMIN_EMAIL);
  await auth.updateUser(user.uid, { password: ADMIN_PASSWORD });
} catch (error) {
  const code = error && typeof error === 'object' && 'code' in error ? error.code : '';
  if (code !== 'auth/user-not-found') throw error;
  user = await auth.createUser({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD, displayName: 'Administrador' });
}
await auth.setCustomUserClaims(user.uid, { admin: true, role: 'admin' });
await getFirestore().doc(`users/${user.uid}`).set({ uid: user.uid, firstName: 'Admin', lastName: 'Doblecero', email: ADMIN_EMAIL, phone: '', artistName: '', role: 'admin', createdAt: new Date().toISOString() }, { merge: true });
console.log(`Administrador listo: ${ADMIN_EMAIL} (uid ${user.uid}). Cerrá sesión y volvé a entrar para que se apliquen los permisos.`);
