import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Users, MessageSquare } from 'lucide-react';
import CountUp from './CountUp';

const DESGLOSE = [
  { key: 'llenos', icon: Flame, label: 'Llenos del Espíritu' },
  { key: 'acompanamientos', icon: Users, label: 'Acompañamientos' },
  { key: 'testimonios', icon: MessageSquare, label: 'Testimonios' },
];

// Pulso cada vez que sube el total.
const usePulse = (value) => {
  const prev = useRef(value);
  const [pulse, setPulse] = useState(0);
  useEffect(() => {
    if (value != null && prev.current != null && value > prev.current) {
      setPulse((p) => p + 1);
    }
    prev.current = value;
  }, [value]);
  return pulse;
};

const LiveDot = () => (
  <span className="relative flex h-2.5 w-2.5">
    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-terceary opacity-60" />
    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-terceary" />
  </span>
);

const Compact = ({ data }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    className="mx-auto w-full max-w-xl rounded-3xl bg-white/[0.04] px-6 py-6 text-center ring-1 ring-white/10 backdrop-blur-md"
  >
    <div className="flex items-center justify-center gap-2 text-[10px] font-montserratBold uppercase tracking-[0.35em] text-terceary/80">
      <LiveDot />
      En vivo
    </div>
    <CountUp
      value={data.total}
      className="mt-2 block font-bebasNeue text-6xl leading-none text-white sm:text-7xl"
    />
    <p className="mt-1 font-montserratMedium text-sm text-white/60">
      veces nos han contado lo que Dios hizo esta noche
    </p>
    <div className="mt-5 grid grid-cols-3 gap-2">
      {DESGLOSE.map(({ key, icon: Icon, label }) => (
        <div
          key={key}
          className="rounded-2xl bg-white/[0.04] px-2 py-3 ring-1 ring-white/[0.06]"
        >
          <Icon className="mx-auto h-4 w-4 text-terceary" aria-hidden="true" />
          <CountUp
            value={data[key]}
            className="mt-1 block font-bebasNeue text-2xl leading-none text-white"
          />
          <span className="mt-1 block text-[10px] font-montserratMedium leading-tight text-white/50 sm:text-xs">
            {label}
          </span>
        </div>
      ))}
    </div>
  </motion.div>
);

const Full = ({ data }) => {
  const pulse = usePulse(data?.total);
  return (
    // Tamaños atados al alto de la pantalla (vh) para que quepa en cualquier proyector.
    <div className="flex w-full flex-col items-center text-center">
      <div className="flex items-center gap-3 text-xs font-montserratBold uppercase tracking-[0.45em] text-terceary/85 sm:text-sm">
        <LiveDot />
        En vivo
      </div>

      <div className="relative mt-[1.5vh]">
        <AnimatePresence>
          <motion.span
            key={pulse}
            initial={{ opacity: pulse ? 0.55 : 0, scale: 0.8 }}
            animate={{ opacity: 0, scale: 1.5 }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 rounded-full bg-terceary/30 blur-3xl"
            aria-hidden="true"
          />
        </AnimatePresence>
        {data ? (
          <CountUp
            value={data.total}
            duration={1400}
            className="relative block font-bebasNeue text-[min(30vw,26vh,18rem)] leading-[0.9] text-white drop-shadow-[0_0_40px_rgba(5,219,242,0.35)]"
          />
        ) : (
          <span className="relative block font-bebasNeue text-[min(10vw,8vh,5rem)] text-white/60">
            Conectando…
          </span>
        )}
      </div>

      {data && (
        <>
          <p className="mt-[1.5vh] max-w-3xl text-balance font-montserratMedium text-[clamp(1rem,2.6vh,1.75rem)] leading-snug text-white/70">
            veces nos han contado lo que Dios hizo esta noche
          </p>

          <div className="mt-[4vh] grid w-full max-w-4xl grid-cols-3 gap-2 sm:gap-5">
            {DESGLOSE.map(({ key, icon: Icon, label }) => (
              <div
                key={key}
                className="flex flex-col items-center rounded-2xl bg-white/[0.04] px-2 py-[2vh] ring-1 ring-white/10 backdrop-blur-md sm:rounded-3xl sm:px-4"
              >
                <Icon
                  className="h-[clamp(1.25rem,3.2vh,2rem)] w-[clamp(1.25rem,3.2vh,2rem)] text-terceary"
                  aria-hidden="true"
                />
                <CountUp
                  value={data[key]}
                  className="mt-[0.8vh] block font-bebasNeue text-[clamp(2.25rem,8vh,5rem)] leading-none text-white"
                />
                <span className="mt-[0.8vh] block text-balance font-montserratMedium text-[11px] leading-tight text-white/55 sm:text-[clamp(0.85rem,1.9vh,1.1rem)]">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// `data` viene de useContador() en el padre, para que sobreviva a los cambios de vista.
const Contador = ({ variant = 'compact', data }) => {
  if (variant === 'full') return <Full data={data} />;
  // Sin datos (RPC aún no creada o sin red): no se muestra nada en /cuentanos.
  if (!data) return null;
  return <Compact data={data} />;
};

export default Contador;
