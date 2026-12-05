import React, { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';

const MENSAJES = {
  espiritu: {
    title: '¡Gloria a Dios!',
    text: 'Gracias por contarnos que recibiste el Espíritu Santo.',
  },
  acompanamiento: {
    title: 'No caminas solo',
    text: 'Recibimos tu solicitud. Pronto nos pondremos en contacto contigo.',
  },
  testimonio: {
    title: '¡Gracias por compartir!',
    text: 'Tu testimonio edifica a otros. Dios te bendiga.',
  },
};

// Overlay breve tras un envío exitoso: llama + chispas que suben.
const Celebracion = ({ tipo, onFinish, duration = 2600 }) => {
  const msg = MENSAJES[tipo] || MENSAJES.testimonio;

  const sparks = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * 320,
        delay: Math.random() * 0.6,
        size: 3 + Math.random() * 5,
        rise: 180 + Math.random() * 220,
      })),
    [],
  );

  useEffect(() => {
    const id = setTimeout(onFinish, duration);
    return () => clearTimeout(id);
  }, [onFinish, duration]);

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onFinish}
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary/85 px-6 backdrop-blur-sm"
    >
      <div className="relative flex flex-col items-center text-center">
        <div className="pointer-events-none absolute left-1/2 top-12 motion-reduce:hidden" aria-hidden="true">
          {sparks.map((s) => (
            <motion.span
              key={s.id}
              initial={{ x: 0, y: 0, opacity: 0 }}
              animate={{ x: s.x, y: -s.rise, opacity: [0, 1, 0] }}
              transition={{ duration: 1.8, delay: s.delay, ease: 'easeOut' }}
              className="absolute rounded-full bg-terceary shadow-[0_0_12px_rgba(5,219,242,0.9)]"
              style={{ width: s.size, height: s.size }}
            />
          ))}
        </div>
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 180, damping: 14 }}
          className="flex h-24 w-24 items-center justify-center rounded-full bg-terceary/15 ring-1 ring-terceary/30 shadow-[0_0_60px_rgba(5,219,242,0.45)]"
        >
          <Flame className="h-12 w-12 text-terceary" aria-hidden="true" />
        </motion.div>
        <motion.h2
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="mt-6 font-bebasNeue text-5xl tracking-wide text-white"
        >
          {msg.title}
        </motion.h2>
        <motion.p
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="mt-3 max-w-sm font-montserratMedium text-white/75"
        >
          {msg.text}
        </motion.p>
      </div>
    </motion.div>
  );
};

export default Celebracion;
