import { useEffect, useState } from 'react';
import { getSupabase } from '@/lib/supabaseClient';

const TIMEOUT_MS = 8000;

// Desde cuándo contar (opcional). Sin la variable, la RPC cuenta todo lo que hay en las tablas.
const DESDE = import.meta.env.PUBLIC_CONTADOR_DESDE || null;

const toInt = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

// Totales en vivo de /cuentanos vía la RPC `fervor_contador` (ver docs/supabase).
// Si una consulta falla se conserva el último valor conocido.
// Con `realtime`, además escucha el broadcast `fervor-contador` que emite la base en
// cada envío y refresca al instante. El polling sigue como respaldo: si se supera el
// límite de conexiones Realtime del plan, ese cliente solo se actualiza por intervalo.
// `jitterMs` reparte las consultas tras cada aviso para no golpear la base a la vez.
export const useContador = ({
  intervalMs = 10000,
  realtime = false,
  jitterMs = 0,
} = {}) => {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setStatus('error');
      return undefined;
    }

    let cancelled = false;
    let inFlight = false;
    let pending = false;

    const fetchTotals = async () => {
      if (document.hidden) return;
      if (inFlight) {
        // Llegó un aviso mientras se consultaba: repetir al terminar.
        pending = true;
        return;
      }
      inFlight = true;
      try {
        // Timeout: una petición colgada no debe congelar el contador.
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
        let result;
        try {
          result = await supabase
            .rpc('fervor_contador', DESDE ? { desde: DESDE } : {})
            .abortSignal(controller.signal);
        } finally {
          clearTimeout(timer);
        }
        const { data: rows, error } = result;
        if (cancelled) return;
        const row = Array.isArray(rows) ? rows[0] : rows;
        if (error || !row) {
          setStatus('error');
          return;
        }
        const llenos = toInt(row.llenos);
        const acompanamientos = toInt(row.acompanamientos);
        const testimonios = toInt(row.testimonios);
        setData({
          // Total mostrado en grande: suma de los 3 formularios (coincide con las tarjetas).
          total: llenos + acompanamientos + testimonios,
          personas: toInt(row.personas),
          llenos,
          acompanamientos,
          testimonios,
        });
        setStatus('ok');
      } catch (_) {
        if (!cancelled) setStatus('error');
      } finally {
        inFlight = false;
        if (pending && !cancelled) {
          pending = false;
          fetchTotals();
        }
      }
    };

    fetchTotals();
    const id = setInterval(fetchTotals, intervalMs);
    const onVisible = () => {
      if (!document.hidden) fetchTotals();
    };
    document.addEventListener('visibilitychange', onVisible);

    let jitterTimer = null;
    const onAviso = () => {
      if (!jitterMs) {
        fetchTotals();
        return;
      }
      // Varios avisos seguidos dentro de la ventana se agrupan en una sola consulta.
      if (jitterTimer) return;
      jitterTimer = setTimeout(() => {
        jitterTimer = null;
        fetchTotals();
      }, Math.random() * jitterMs);
    };

    const channel = realtime
      ? supabase
          .channel('fervor-contador')
          .on('broadcast', { event: 'nuevo' }, onAviso)
          .subscribe()
      : null;

    return () => {
      cancelled = true;
      clearInterval(id);
      clearTimeout(jitterTimer);
      document.removeEventListener('visibilitychange', onVisible);
      if (channel) supabase.removeChannel(channel);
    };
  }, [intervalMs, realtime, jitterMs]);

  return { data, status };
};
