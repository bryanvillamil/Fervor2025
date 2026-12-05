import React, { useEffect, useRef, useState } from 'react';

const format = (n) => Math.round(n).toLocaleString('es-CO');
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

// Anima del valor anterior al nuevo. Con reduced-motion salta directo.
const CountUp = ({ value = 0, duration = 900, className = '' }) => {
  const [shown, setShown] = useState(value);
  const fromRef = useRef(value);

  useEffect(() => {
    const from = fromRef.current;
    const to = value;
    if (from === to) return undefined;

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reduced) {
      fromRef.current = to;
      setShown(to);
      return undefined;
    }

    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const current = from + (to - from) * easeOut(t);
      fromRef.current = current;
      setShown(current);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return (
    <span className={`tabular-nums ${className}`}>{format(shown)}</span>
  );
};

export default CountUp;
