import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Users, MessageSquare, ArrowRight } from 'lucide-react';
import { Toaster } from '@/components/ui/Toaster';
import NightSky from '@/components/ui/NightSky';
import { useEventData } from '@/hooks/useEventData';
import { useContador } from '@/hooks/useContador';
import Contador from './Contador';
import Celebracion from './Celebracion';
import FormEspiritu from './FormEspiritu';
import FormAcompanamiento from './FormAcompanamiento';
import FormTestimonio from './FormTestimonio';

const OPCIONES = [
  {
    key: 'espiritu',
    icon: Flame,
    title: 'Fui lleno con el Espíritu Santo',
    desc: 'Nos alegra saber que el Señor sigue bautizando con su Espíritu y obrando de manera poderosa.',
    cta: 'Recibí el Espíritu Santo',
  },
  {
    key: 'acompanamiento',
    icon: Users,
    title: 'Deseo acompañamiento',
    desc: 'Bautismo, volver a los caminos del Señor o encontrar una congregación cerca de ti.',
    cta: 'Solicitar acompañamiento',
  },
  {
    key: 'testimonio',
    icon: MessageSquare,
    title: 'Compártenos tu testimonio',
    desc: 'Cuéntanos brevemente una experiencia vivida durante esta noche de FERVOR.',
    cta: 'Compartir testimonio',
  },
];

const COMET_INTERVAL = [7, 16];

const Opciones = ({ onSelect, contador }) => (
  <motion.div
    key="opciones"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0, y: -16 }}
    transition={{ duration: 0.4 }}
    className="w-full"
  >
    <header className="mx-auto max-w-2xl text-center">
      <span className="inline-block rounded-full border border-terceary/20 bg-terceary/[0.06] px-4 py-1.5 text-[10px] font-montserratBold uppercase tracking-[0.4em] text-terceary/85">
        Tu experiencia importa
      </span>
      <h1 className="mt-5 text-balance font-bebasNeue text-[2.5rem] leading-[0.95] tracking-wide text-white sm:text-6xl">
        Cuéntanos lo que Dios{' '}
        <span className="text-terceary sm:block">hizo esta noche</span>
      </h1>
    </header>

    <div className="mt-8 sm:mt-10">
      <Contador variant="compact" data={contador} />
    </div>

    {/* Celular y tablet: filas (icono + texto). Escritorio: 3 tarjetas en columnas. */}
    <div className="mx-auto mt-8 grid max-w-2xl gap-3 sm:mt-10 sm:gap-4 lg:max-w-5xl lg:grid-cols-3">
      {OPCIONES.map((op, i) => {
        const Icon = op.icon;
        return (
          <motion.button
            key={op.key}
            type="button"
            onClick={() => onSelect(op.key)}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.12 * i + 0.1,
              duration: 0.6,
              ease: [0.16, 1, 0.3, 1],
            }}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            className="group flex h-full items-start gap-4 rounded-3xl bg-white/[0.05] p-5 text-left ring-1 ring-white/10 backdrop-blur-md transition-colors hover:bg-white/[0.08] hover:ring-terceary/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-terceary sm:gap-5 sm:p-6 lg:flex-col lg:gap-0 lg:p-7"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-terceary/15 ring-1 ring-terceary/25 transition-transform group-hover:scale-105 sm:h-12 sm:w-12">
              <Icon className="h-6 w-6 text-terceary" aria-hidden="true" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col self-stretch">
              <h2 className="text-balance font-bebasNeue text-[1.4rem] leading-tight tracking-wide text-white sm:text-2xl lg:mt-5 lg:text-[1.75rem]">
                {op.title}
              </h2>
              <p className="mt-1.5 flex-1 font-montserratRegular text-sm leading-relaxed text-white/60 lg:mt-2">
                {op.desc}
              </p>
              <span className="mt-4 inline-flex items-center gap-2 font-montserratBold text-[11px] uppercase tracking-[0.18em] text-terceary sm:text-xs lg:mt-6">
                {op.cta}
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </div>
          </motion.button>
        );
      })}
    </div>

    <p className="mx-auto mt-12 max-w-md text-center text-xs text-white/35">
      Tus datos solo los usa el equipo pastoral de Fervor para acompañarte.
    </p>
  </motion.div>
);

const CuentanosApp = () => {
  const [view, setView] = useState('opciones');
  const [celebrar, setCelebrar] = useState(null);
  // En vivo por Realtime; el polling de 30 s queda de respaldo. El jitter evita que
  // cientos de celulares consulten en el mismo instante tras cada envío.
  const { data: contador } = useContador({
    intervalMs: 30000,
    realtime: true,
    jitterMs: 2000,
  });
  const {
    handleEspirituSantoSubmit,
    handleAcompanamientoSubmit,
    handleTestimonioTextoSubmit,
  } = useEventData();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view]);

  const volver = useCallback(() => setView('opciones'), []);
  const terminar = (tipo) => () => {
    setCelebrar(tipo);
    setView('opciones');
  };
  const cerrarCelebracion = useCallback(() => setCelebrar(null), []);

  return (
    <div className="relative min-h-[80svh] overflow-hidden bg-primary">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <NightSky
          density={1.15}
          cometInterval={COMET_INTERVAL}
          className="absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(ellipse_70%_60%_at_50%_100%,rgba(0,153,170,0.22),transparent)]" />
      </div>

      <main className="relative z-10 mx-auto flex min-h-[80svh] w-full max-w-6xl flex-col items-center px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-16">
        <AnimatePresence mode="wait">
          {view === 'opciones' && <Opciones key="opciones" onSelect={setView} contador={contador} />}
          {view === 'espiritu' && (
            <FormEspiritu
              key="espiritu"
              onSubmit={handleEspirituSantoSubmit}
              onDone={terminar('espiritu')}
              onBack={volver}
            />
          )}
          {view === 'acompanamiento' && (
            <FormAcompanamiento
              key="acompanamiento"
              onSubmit={handleAcompanamientoSubmit}
              onDone={terminar('acompanamiento')}
              onBack={volver}
            />
          )}
          {view === 'testimonio' && (
            <FormTestimonio
              key="testimonio"
              onSubmit={handleTestimonioTextoSubmit}
              onDone={terminar('testimonio')}
              onBack={volver}
            />
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {celebrar && (
          <Celebracion
            key={celebrar}
            tipo={celebrar}
            onFinish={cerrarCelebracion}
          />
        )}
      </AnimatePresence>

      <Toaster />
    </div>
  );
};

export default CuentanosApp;
