# DOBLECERO STUDIO — Sistema de reservas

Next.js 14 (App Router) · React · TypeScript · Tailwind · Firebase Auth + Firestore + Admin SDK · Lucide.

## Instalación paso a paso
1. **Dependencias:** `npm install`
2. **Firebase:** creá un proyecto en https://console.firebase.google.com
3. **Authentication:** Build > Authentication > Comenzar > habilitá **Correo electrónico/contraseña** y, en Proveedores, habilitá también **Google**. Agregá `localhost` y el dominio de producción en **Settings > Authorized domains**.
   - Para que Google funcione en navegadores que bloquean cookies de terceros, el sitio usa su propio dominio como `authDomain` y Next.js deriva `/__/auth/*` a Firebase. Para producción, agregá `doblecero-studio.vercel.app` en Firebase > Authentication > Settings > Authorized domains y `https://doblecero-studio.vercel.app/__/auth/handler` en el cliente OAuth de Google > Authorized redirect URIs. El URI de redirección no va en Authorized JavaScript origins.
4. **Firestore:** Build > Firestore Database > Crear base de datos (modo producción, región cercana).
5. **Variables de entorno:** `cp .env.example .env.local` y completá:
   - `NEXT_PUBLIC_FIREBASE_*`: Configuración del proyecto > Tus apps > agregar app Web.
   - `FIREBASE_PROJECT_ID / CLIENT_EMAIL / PRIVATE_KEY`: Configuración > Cuentas de servicio > *Generar nueva clave privada* (JSON). Nunca subas ese archivo.
   - `ADMIN_EMAIL` y `ADMIN_PASSWORD` (mín. 10 caracteres): tus credenciales de administrador.
6. **Crear el administrador:** `npm run create-admin` (crea el usuario y le asigna la Custom Claim `admin: true`). Después, borrá `ADMIN_PASSWORD` de `.env.local`.
7. **Reglas de seguridad:** copiá `firestore.rules` en Firestore > Reglas > Publicar (o `npx firebase-tools deploy --only firestore:rules`).
8. **Local:** `npm run dev` → http://localhost:3000 · **Vercel:** subí el repo, cargá las mismas variables (en `FIREBASE_PRIVATE_KEY` pegá la clave con los `\n`) y desplegá.

## Cómo está resuelta la seguridad
- El rol sale de **Custom Claims** verificadas en el servidor (`verifyIdToken`). El registro siempre crea `role: 'client'` y las reglas rechazan otro valor.
- Los clientes **no escriben reservas desde el navegador** (reglas: `bookings` write = false). Todo pasa por `/api/*`, que valida horarios, calcula el precio y verifica identidad y rol.
- **Sin reservas superpuestas:** cada creación/modificación/bloqueo corre en una *transacción* que lee las reservas y bloqueos del día y escribe `days/{fecha}`; dos pedidos simultáneos para el mismo día compiten por ese documento y solo uno se completa. Se compara el intervalo completo (`inicio < fin ajeno && inicio ajeno < fin`).
- El precio nunca viene del navegador. La disponibilidad pública solo devuelve horarios libres.

## Supuestos que tomé (cambialos en `src/lib/rules.ts`)
- Todos los servicios se reservan de **1 a 12 horas** y se cobran por hora: Grabación **USD 20/h**, Mix **USD 25/h**, Mix+Master **USD 37.50/h** y Pack **USD 40/h**. Las tarifas conservan aproximadamente los precios originales para sus duraciones anteriores.
- Horarios de inicio **en punto** (12:00, 13:00…). Hora de Buenos Aires.
- El admin puede modificar reservas y crearlas a más de 30 días; el cliente no.
- Los servicios están en configuración centralizada (`SERVICES`), no en Firestore.

## Cómo probar
1. Registrate con correo o Google → debe aparecer el usuario en Authentication y `users/{uid}` con `role: client`. Si usás Google, completá el teléfono desde Mi perfil antes de reservar.
2. Reservá una sesión → aparece en Firestore (`bookings`) y en "Mi perfil".
3. Con otra cuenta (otro navegador), intentá el mismo horario o uno que se superponga → debe rechazarlo.
4. Entrá con el admin → bloqueá un horario → desde la cuenta cliente ese horario ya no aparece.
5. Cancelá una reserva con más de 24 h de margen (OK) y probá con una de menos de 24 h (rechazada; solo admin).
6. Probá un lunes, una fecha pasada y una a +31 días: deben estar deshabilitadas.
