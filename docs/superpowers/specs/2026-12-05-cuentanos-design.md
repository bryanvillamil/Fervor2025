# /cuentanos — formularios del evento + contador en vivo

Fecha: 2026-12-05 · Evento: 7–8 dic 2026 (vigilia Fervor 2026 — Identidad Celestial)

## Intención

Durante la vigilia, los asistentes escanean un QR y cuentan lo que Dios hizo esa noche:
si fueron llenos del Espíritu Santo, si desean acompañamiento o un testimonio.
El equipo pastoral usa esos datos para seguimiento. Un contador en vivo, proyectado en
el coliseo, muestra cuántas personas se han registrado esa noche.

El home (`/`) queda como está. Las entradas siguen en Movendi.

## Metas

- Página nueva `/cuentanos` con las 3 opciones, visualmente alineada al home actual
  (NightSky, paleta `primary`/`celestial`/`terceary`, Bebas Neue + Montserrat, framer-motion).
- Mismos campos y mismas tablas de Supabase que hoy.
- Pantalla `/cuentanos/en-vivo` solo con el contador, a pantalla completa, para proyectar.
- Mobile-first: la mayoría llega desde el celular, con QR.

## No-metas

- Integración con Movendi (entradas vendidas / check-in).
- Panel de administración o exportación de datos.
- Cambiar el home.

## Anti-metas (fracaso aunque “funcione”)

- Exponer nombres o teléfonos al público (el contador nunca lee las tablas directamente).
- Fricción: obligar a registrarse antes de llenar un formulario.

## Decisiones (usuario)

- Nombre: `/cuentanos`.
- **Opción A:** sin registro previo; se entra directo a las 3 opciones. `registro_id` se envía `null`.
- Contador en vivo = cuántas personas se registraron en el evento vía `/cuentanos`.
- Enfoque 1: página + pantalla de proyección, polling a una función de Supabase que devuelve solo totales.

## Enfoques considerados

1. **Página + `/en-vivo` + polling a RPC de totales** — elegido. Seguro, simple, cabe en 2 días.
2. Supabase Realtime — instantáneo, pero exige permitir lectura de tablas con datos personales. Descartado.
3. Solo `/cuentanos` sin pantalla de proyección — más rápido, pierde el momento en tarima. Descartado.

## Diseño

### Rutas
- `src/pages/cuentanos.astro` → isla React `CuentanosApp` (BaseLayout, sin `immersive`).
- `src/pages/cuentanos/en-vivo.astro` → isla React `EnVivoView`.
- `src/pages/registro.astro` → redirect a `/cuentanos` (`Astro.redirect`; el adapter Vercel lo soporta).

### Flujo `/cuentanos`
Hero corto (logo Fervor 2026 + “Cuéntanos lo que Dios hizo esta noche”) → contador compacto →
3 tarjetas (Espíritu Santo · Acompañamiento · Testimonio). La tarjeta abre su formulario en la
misma página; al enviar con éxito, animación de celebración (llama/estrellas) y vuelta a las opciones.

### Formularios (campos idénticos a hoy)
- **Lleno del Espíritu Santo** → `llenosdelespiritusanto`: nombre*, teléfono*, distrito, congregación,
  `recibielespiritusanto`* (checkbox → `'SI'`).
- **Acompañamiento** → `acompanamientos`: nombre*, teléfono*, distrito, congregación,
  `tipo_acompanamiento`* (Deseo ser bautizado / Deseo volver a los caminos del Señor /
  Deseo saber dónde congregarme en mi barrio o ciudad), mensaje.
- **Testimonio** → `testimonios`: testimonio* (anónimo, como hoy).
- Lógica de envío: reutilizar `useEventData` (validación, duplicados, toasts).
- Prellenado: tras el primer envío, guardar nombre/teléfono/distrito/congregación con `userLocal`
  para prellenar el siguiente formulario.

### Contador
- Función SQL `public.fervor_contador(desde timestamptz)` `SECURITY DEFINER`, ejecutable por `anon`,
  devuelve solo enteros:
  - `personas`: teléfonos únicos entre `llenosdelespiritusanto` ∪ `acompanamientos`
  - `llenos`, `acompanamientos`, `testimonios`
  - todos filtrados por `created_at >= desde` (default `2026-12-07 00:00 America/Bogota`).
- Cliente: `supabase.rpc('fervor_contador')` cada 10 s; números animados (count-up) al cambiar.
- Si la RPC falla o no existe: el contador se oculta en `/cuentanos` (los formularios siguen
  funcionando); en `/en-vivo` muestra el último valor conocido.
- El SQL se entrega en `docs/supabase/fervor_contador.sql` para pegarlo en el SQL editor de Supabase.

### `/cuentanos/en-vivo`
Fondo NightSky a pantalla completa, número total gigante (Bebas Neue) + desglose de 3,
QR hacia `/cuentanos` en una esquina, pulso/llama cuando sube el número.

## Supuestos a verificar
- Las 4 tablas existen y tienen `created_at` (default de Supabase).
- El proyecto Supabase está activo (no se pudo verificar desde el entorno local).
- Env vars `PUBLIC_SUPABASE_*` configuradas en Vercel producción.

## Queda al constructor
Estructura de componentes, animaciones exactas, librería de QR (o imagen estática).
