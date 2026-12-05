# /cuentanos Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Página `/cuentanos` con los 3 formularios post-evento (sin registro previo) + contador en vivo, y pantalla `/cuentanos/en-vivo` para proyectar.

**Architecture:** Dos páginas Astro con islas React (`client:only="react"`). Los envíos reutilizan `useEventData`. El contador llama cada 10 s a una RPC de Supabase `fervor_contador` (SECURITY DEFINER) que devuelve solo totales. Estética del home: `NightSky`, `bg-primary`, Bebas Neue/Montserrat, framer-motion.

**Tech Stack:** Astro 5, React 18, Tailwind 3, framer-motion 10, lucide-react, @supabase/supabase-js 2.

**Spec:** `docs/superpowers/specs/2026-12-05-cuentanos-design.md`

## Global Constraints

- Sin framework de tests en el repo y el evento es en 2 días: verificación = `pnpm build` sin errores + prueba manual en navegador (`pnpm dev`) en ancho 375px y 1440px. No se agrega vitest.
- Mismos campos, mismas tablas y mismos nombres de columna que hoy (ver spec, sección Formularios).
- `registro_id` SIEMPRE `null` en `/cuentanos` (opción A). Nunca enviar `user.id` del localStorage.
- Copy en español. Título de página: `Cuéntanos — Fervor 2026`.
- Fecha de corte del contador: `2026-12-07T00:00:00-05:00`.
- Intervalo de polling: `10000` ms.
- Commits sin atribución a Claude/Anthropic (regla del usuario). Commitear solo si el usuario lo pide; pasos de commit quedan pendientes de su visto bueno.

## Review Focus

1. Usuario en dispositivo con datos viejos de `/registro` (localStorage `app.users` con `id` numérico/uuid) → los formularios prellenan nombre/teléfono pero envían `registroId: null`.
2. RPC `fervor_contador` inexistente (SQL aún no pegado) → `/cuentanos` oculta el contador sin errores visibles; formularios funcionan.
3. Red intermitente en el coliseo → polling falla una vez; `/en-vivo` conserva el último valor y reintenta, sin parpadear a 0.
4. Doble toque en "Enviar" → un solo insert (botón deshabilitado mientras envía).
5. Duplicado (`23505`) en llenos/acompañamiento → toast de "Registro ya realizado" y el formulario NO se cierra con celebración.

---

### Task 1: SQL del contador

**Files:**
- Create: `docs/supabase/fervor_contador.sql`

**Interfaces:**
- Produces: RPC `public.fervor_contador(desde timestamptz default '2026-12-07T00:00:00-05:00')` → una fila `{ personas int, llenos int, acompanamientos int, testimonios int }`. `personas` = `count(distinct telefono)` sobre la unión de `llenosdelespiritusanto` y `acompanamientos` (teléfono `trim`), todos filtrados por `created_at >= desde`.

- [ ] **Step 1:** Escribir la función `language sql stable security definer set search_path = public`, `returns table(...)`; `revoke all ... from public; grant execute ... to anon, authenticated;`. Comentario arriba: "Pegar en Supabase → SQL Editor → Run".
- [ ] **Step 2:** Verificación: el usuario la ejecuta en Supabase y `select * from fervor_contador();` devuelve una fila con 4 enteros.

### Task 2: Hook `useContador`

**Files:**
- Create: `src/hooks/useContador.js`

**Interfaces:**
- Consumes: `getSupabase()` de `src/lib/supabaseClient.js`.
- Produces: `useContador({ intervalMs = 10000 } = {}) → { data: { personas, llenos, acompanamientos, testimonios } | null, status: 'loading' | 'ok' | 'error' }`.

- [ ] **Step 1:** Implementar: llama `supabase.rpc('fervor_contador')`, toma `data[0]`, convierte a números. En error conserva el último `data` y pone `status: 'error'` (Review Focus 3). Limpia el `setInterval` al desmontar. Pausa el polling si `document.hidden`.
- [ ] **Step 2:** `pnpm build` → OK.

### Task 3: Componentes de contador

**Files:**
- Create: `src/components/cuentanos/CountUp.jsx`
- Create: `src/components/cuentanos/Contador.jsx`

**Interfaces:**
- Consumes: `useContador` (Task 2).
- Produces:
  - `<CountUp value={number} className? />`: anima desde el valor previo al nuevo (~900 ms, `requestAnimationFrame`, easing out); respeta `prefers-reduced-motion` (salta directo). Formato `toLocaleString('es-CO')`.
  - `<Contador variant="compact" | "full" />`: `compact` para `/cuentanos` (total grande + 3 chips: 🔥 llenos, 🤝 acompañamientos, 💬 testimonios). `full` para `/en-vivo` (total gigante Bebas Neue ~`clamp(6rem,22vw,18rem)`, etiqueta "personas nos contaron lo que Dios hizo esta noche", desglose de 3 abajo, pulso `terceary` cuando `personas` sube). Si `data === null` y `status === 'error'`: `compact` devuelve `null` (Review Focus 2); `full` muestra "Conectando…".

- [ ] **Step 1:** Implementar ambos.
- [ ] **Step 2:** `pnpm build` → OK.

### Task 4: Formularios de `/cuentanos`

**Files:**
- Create: `src/components/cuentanos/FormEspiritu.jsx`
- Create: `src/components/cuentanos/FormAcompanamiento.jsx`
- Create: `src/components/cuentanos/FormTestimonio.jsx`
- Create: `src/components/cuentanos/fields.jsx` (input/label/select/textarea estilizados compartidos)

**Interfaces:**
- Consumes: `useForm` (`src/hooks/useForm.js`), `getUser`/`setUser` (`src/lib/userLocal.js`).
- Produces: cada form `({ onSubmit: (payload) => Promise<boolean>, onDone: () => void, onBack: () => void })`.
  - `FormEspiritu` payload: `{ nombre, telefono, distrito, congregacion, recibielespiritusanto: boolean, registroId: null }`.
  - `FormAcompanamiento` payload: `{ nombre, telefono, distrito, congregacion, tipoAcompanamiento, mensaje, registroId: null }`; opciones exactas: `Deseo ser bautizado`, `Deseo volver a los caminos del Señor`, `Deseo saber donde congregarme en mi barrio o ciudad`.
  - `FormTestimonio` payload: `{ testimonio, registroId: null }`.

- [ ] **Step 1:** Prellenar nombre/teléfono/distrito/congregación desde `getUser()` (Review Focus 1: ignorar su `id`).
- [ ] **Step 2:** Botón enviar con estado `sending` → `disabled` + texto "Enviando…" (Review Focus 4).
- [ ] **Step 3:** Si `onSubmit` devuelve `true`: en Espíritu/Acompañamiento llamar `setUser({ id: telefono, nombre, telefono, distrito, congregacion })` para prellenar el siguiente; luego `onDone()`. Si `false`: quedarse en el form (Review Focus 5).
- [ ] **Step 4:** Estilo: panel blanco `rounded-3xl` sobre fondo nocturno, header `bg-gradient-to-br from-primary to-celestial` con icono `terceary`, inputs `h-12` con foco `ring-terceary`. Botón "Volver" arriba.
- [ ] **Step 5:** `pnpm build` → OK.

### Task 5: App `/cuentanos` + celebración

**Files:**
- Create: `src/components/cuentanos/CuentanosApp.jsx`
- Create: `src/components/cuentanos/Celebracion.jsx`
- Create: `src/pages/cuentanos.astro`

**Interfaces:**
- Consumes: Tasks 3 y 4; `useEventData` (`handleEspirituSantoSubmit`, `handleAcompanamientoSubmit`, `handleTestimonioTextoSubmit`); `NightSky`; `Toaster`.
- Produces: estado `view: 'opciones' | 'espiritu' | 'acompanamiento' | 'testimonio' | 'gracias'`.

- [ ] **Step 1:** Layout: fondo `bg-primary` + `<NightSky className="fixed inset-0" />`; hero con `/logo-fervor-2026.png` y "Cuéntanos lo que Dios hizo esta noche"; `<Contador variant="compact" />`; 3 tarjetas glass (`bg-white/5 ring-1 ring-white/10 backdrop-blur`) con títulos/descr/CTA de `OPCIONES` en `OpcionesView.jsx`. Transiciones `AnimatePresence`. Scroll al tope al cambiar de vista.
- [ ] **Step 2:** `Celebracion`: overlay ~2.5 s con llama/estrellas (framer-motion, sin librerías nuevas) y mensaje según formulario; luego vuelve a `opciones`. Respeta `prefers-reduced-motion`.
- [ ] **Step 3:** `cuentanos.astro`: `BaseLayout` con `title="Cuéntanos — Fervor 2026"`, `<CuentanosApp client:only="react" />`.
- [ ] **Step 4:** `pnpm dev`, abrir `/cuentanos` a 375px y 1440px: tarjetas visibles, cada form abre y vuelve, sin scroll horizontal.

### Task 6: Pantalla `/cuentanos/en-vivo` + redirect

**Files:**
- Create: `src/components/cuentanos/EnVivo.jsx`
- Create: `src/pages/cuentanos/en-vivo.astro`
- Modify: `src/pages/registro.astro` (reemplazar contenido por `return Astro.redirect('/cuentanos', 301)` en el frontmatter, con `export const prerender = false`)

**Interfaces:**
- Consumes: `<Contador variant="full" />`, `NightSky`.

- [ ] **Step 1:** `EnVivo`: pantalla completa `h-svh overflow-hidden bg-primary`, NightSky, logo arriba, `<Contador variant="full" />` centrado, abajo a la derecha QR a `${location.origin}/cuentanos` + texto "Escanea y cuéntanos". QR: `<img>` desde `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=<encoded url>` con fondo blanco y `rounded-2xl` (sin dependencia nueva). Botón discreto de pantalla completa (`requestFullscreen`).
- [ ] **Step 2:** Redirect de `/registro`.
- [ ] **Step 3:** `pnpm build` → OK. `pnpm dev`: `/registro` → `/cuentanos`; `/cuentanos/en-vivo` a 1920×1080 sin scroll.

### Task 7: Verificación end-to-end

- [ ] **Step 1:** Con el SQL ya pegado en Supabase: enviar un form de cada tipo desde `/cuentanos` (datos de prueba marcados "PRUEBA"); `/en-vivo` refleja el cambio en ≤10 s.
- [ ] **Step 2:** Sin el SQL (o RPC caída): `/cuentanos` no muestra contador ni errores; formularios guardan.
- [ ] **Step 3:** Pedir al usuario borrar las filas "PRUEBA" en Supabase antes del evento.
- [ ] **Step 4:** Commit (si el usuario lo pide): `feat(cuentanos): página de formularios y contador en vivo`.
