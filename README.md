# CondoRD

Plataforma SaaS multi-condominio para la administración de condominios en República Dominicana.

## Stack

- **Frontend:** Next.js 15 (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- **Backend:** Next.js API Routes
- **Base de datos:** PostgreSQL + Prisma ORM
- **Autenticación:** NextAuth.js v5 (Auth.js)
- **Validación:** Zod + React Hook Form
- **Estado:** Zustand + TanStack Query

## Requisitos

- Node.js 20+
- PostgreSQL (local, [Neon](https://neon.tech) o [Supabase](https://supabase.com))

## Configuración

1. **Clonar e instalar dependencias:**

```bash
npm install
```

2. **Configurar variables de entorno:**

```bash
cp .env.example .env
```

Edita `.env` con tu `DATABASE_URL` y genera un `AUTH_SECRET`:

```bash
openssl rand -base64 32
```

3. **Sincronizar base de datos:**

```bash
npm run db:push
npm run db:generate
npm run db:seed
```

4. **Iniciar servidor de desarrollo:**

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

## Usuarios de prueba

Contraseña para todos: `Admin123!`

| Rol | Correo |
|-----|--------|
| Super Admin | admin@condord.com |
| Admin Condominio | admin@torredelmar.com |
| Tesorero | tesorero@torredelmar.com |
| Residente | residente@torredelmar.com |
| Proveedor | proveedor@torredelmar.com |

## Estructura del proyecto

```
app/           # Rutas Next.js App Router
components/    # Componentes React reutilizables
lib/           # Lógica de negocio, auth, prisma, validaciones
prisma/        # Schema y seeds de base de datos
types/         # Tipos TypeScript globales
hooks/         # Custom React hooks
utils/         # Utilidades generales
```

## Multi-tenant

El sistema usa **tenantId compartido** (`condominioId`) en un schema PostgreSQL único. Cada usuario puede pertenecer a múltiples condominios con roles distintos mediante la tabla `UserCondominio`.

## Roles

- `SUPER_ADMIN` — Acceso total al sistema
- `ADMIN_CONDOMINIO` — Administración de un condominio
- `TESORERO` — Gestión financiera
- `RESIDENTE` — Acceso a su unidad
- `VIGILANTE` — Control de acceso
- `PROVEEDOR` — Mantenimiento asignado

## Despliegue en Render (provisional)

Mientras se resuelve el acceso a Vercel, usa **Render** (plan gratuito).

### Paso 1 — Subir código a GitHub

1. Crea un repo en [github.com/new](https://github.com/new) llamado `condord`
2. Sube la carpeta del proyecto (GitHub Desktop, o arrastra archivos en la web)
3. **No subas** el archivo `.env` (ya está en `.gitignore`)

### Paso 2 — Crear servicio en Render

1. Entra en [dashboard.render.com](https://dashboard.render.com) y crea cuenta
2. **New → Blueprint** → conecta tu repo de GitHub
3. Render detectará `render.yaml` automáticamente
4. Al pedir variables, pega los valores de tu `.env`:
   - `DATABASE_URL`
   - `AUTH_SECRET`
   - `AUTH_URL` = `https://condord.onrender.com` (ajusta con la URL real)

Para ver tus variables locales ejecuta:
```powershell
powershell -File scripts/set-render-env.ps1
```

### Paso 3 — Esperar el deploy

El primer build tarda ~5–10 minutos. La URL será algo como:
`https://condord-xxxx.onrender.com`

**Nota:** En el plan gratuito el servicio se duerme tras ~15 min sin uso; la primera carga puede tardar ~30 s.

### Alternativa: Web Service manual

| Campo | Valor |
|-------|-------|
| Runtime | Node |
| Build Command | `npm install && npx prisma generate && npm run build` |
| Start Command | `npm start` |
| Health Check | `/login` |

### Script local

Ejecuta **`desplegar-render.bat`** para verificar BD, build y ver las instrucciones.

---

## Despliegue en Vercel

### Opción rápida (Windows)

1. Asegúrate de que `.env` tenga `DATABASE_URL` (pooler Supabase) y `AUTH_SECRET`
2. Ejecuta **`desplegar-vercel.bat`** en la raíz del proyecto
3. Inicia sesión en Vercel cuando el navegador lo pida
4. Tras el despliegue, copia la URL de producción y añade en Vercel → Settings → Environment Variables:
   - `AUTH_URL` = `https://tu-app.vercel.app`

### Variables requeridas en Vercel

| Variable | Descripción |
|----------|-------------|
| `DATABASE_URL` | Session pooler de Supabase (puerto 5432) |
| `AUTH_SECRET` | Secreto para NextAuth (`openssl rand -base64 32`) |
| `AUTH_URL` | URL pública HTTPS de la app (opcional si `trustHost` está activo) |

### Conexión Supabase

Usa el **Session pooler** en Supabase → Settings → Database → Connection string.  
El formato directo `db.xxx.supabase.co:5432` suele fallar desde redes locales o serverless.

## Despliegue (Vercel + Neon/Supabase)

1. Conecta el repositorio a Vercel
2. Configura `DATABASE_URL`, `AUTH_SECRET` y `AUTH_URL` (URL pública HTTPS, ej. `https://tu-app.vercel.app`) en variables de entorno
3. Ejecuta `npx prisma migrate deploy` en el build o manualmente

## Uso en móvil y PC

CondoRD es una aplicación web responsive que funciona en **cualquier navegador** (Chrome, Safari, Edge, Firefox) en teléfonos, tablets y computadoras.

### En el navegador

- Abre la URL de la app (local: `http://localhost:3000` o la URL de producción)
- Inicia sesión con tu correo y contraseña
- En móvil: menú inferior con accesos rápidos + botón **Más** para el menú lateral completo

### Instalar en el teléfono (PWA)

En **Android (Chrome):** Menú ⋮ → *Instalar aplicación* o *Añadir a pantalla de inicio*

En **iPhone (Safari):** Compartir → *Añadir a pantalla de inicio*

La app se abre en pantalla completa, con icono propio, como una app nativa.

### Acceso desde la red local (desarrollo)

Si quieres probar en tu teléfono conectado a la misma Wi‑Fi:

1. Ejecuta `npm run dev -- -H 0.0.0.0`
2. Usa la IP de tu PC (ej. `http://192.168.1.10:3000`)
3. Añade en `.env`: `AUTH_URL="http://TU_IP:3000"`

**Nota:** Para que los clientes usen la app de forma estable, despliega en Vercel (o similar) con HTTPS.

## Fases de desarrollo

- [x] **Fase 1:** Configuración inicial, auth, multi-tenant, roles
- [x] **Fase 2:** Condominios, usuarios, unidades (CRUD)
- [x] **Fase 3:** Módulo financiero
- [x] **Fase 4:** Mantenimiento
- [x] **Fase 5:** Comunicación
- [x] **Fase 6:** Documentos y asambleas
- [x] **Fase 7:** Reportes y dashboard

## Módulos disponibles

| Módulo | Ruta | Descripción |
|--------|------|-------------|
| Dashboard | `/dashboard` | KPIs por rol |
| Condominios | `/condominios` | CRUD multi-tenant (Super Admin) |
| Unidades | `/unidades` | Apartamentos, villas, locales |
| Usuarios | `/usuarios` | Invitaciones y membresías |
| Finanzas | `/finanzas` | Cuotas, cargos, pagos, mora |
| Mantenimiento | `/mantenimiento` | Tickets y categorías |
| Comunicación | `/comunicacion` | Anuncios, notificaciones, tablón |
| Documentos | `/documentos` | Repositorio de archivos |
| Asambleas | `/asambleas` | Convocatorias y votación electrónica |
| Reportes | `/reportes` | Morosidad, ingresos, mantenimiento |

## Licencia

Privado — CondoRD © 2026
