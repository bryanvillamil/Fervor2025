-- Contador en vivo de /cuentanos (Fervor 2026).
-- Ya aplicado en el proyecto fervor-2026 (onenmddpidmoafvehiik) junto con las tablas.
-- Se puede volver a ejecutar sin problema en el SQL Editor.
--
-- Devuelve SOLO totales (nunca nombres ni teléfonos), por eso es SECURITY DEFINER
-- y no requiere dar permisos de lectura sobre las tablas al rol anon.
--
-- personas = teléfonos únicos (últimos 10 dígitos, así +57 300… = 300…) entre llenos del Espíritu y acompañamientos.
-- Los testimonios son anónimos, por eso se cuentan aparte.

create or replace function public.fervor_contador(
  desde timestamptz default '-infinity'  -- sin corte: cuenta todo; las pruebas se borran antes del evento
)
returns table (
  personas integer,
  llenos integer,
  acompanamientos integer,
  testimonios integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    (
      select count(distinct tel)::int
      from (
        select right(regexp_replace(telefono, '\D', '', 'g'), 10) as tel
        from public.llenosdelespiritusanto
        where created_at >= desde
        union all
        select right(regexp_replace(telefono, '\D', '', 'g'), 10)
        from public.acompanamientos
        where created_at >= desde
      ) t
      where tel <> ''
    ),
    (select count(*)::int from public.llenosdelespiritusanto where created_at >= desde),
    (select count(*)::int from public.acompanamientos where created_at >= desde),
    (select count(*)::int from public.testimonios where created_at >= desde);
$$;

revoke all on function public.fervor_contador(timestamptz) from public;
grant execute on function public.fervor_contador(timestamptz) to anon, authenticated;

-- Prueba:
-- select * from public.fervor_contador();
-- select * from public.fervor_contador('2020-01-01');  -- histórico completo

-- Aviso en vivo (aplicado como migración `fervor_contador_broadcast`):
-- cada INSERT en llenos / acompañamientos / testimonios emite un broadcast público
-- `nuevo` en el topic `fervor-contador` con solo {tabla}. /cuentanos/en-vivo lo escucha
-- y vuelve a pedir los totales.
create or replace function public.fervor_notificar_contador()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform realtime.send(
    jsonb_build_object('tabla', tg_table_name),
    'nuevo',
    'fervor-contador',
    false
  );
  return null;
end;
$$;

revoke all on function public.fervor_notificar_contador() from public, anon, authenticated;

create trigger fervor_notificar_llenos
  after insert on public.llenosdelespiritusanto
  for each row execute function public.fervor_notificar_contador();
create trigger fervor_notificar_acompanamientos
  after insert on public.acompanamientos
  for each row execute function public.fervor_notificar_contador();
create trigger fervor_notificar_testimonios
  after insert on public.testimonios
  for each row execute function public.fervor_notificar_contador();
