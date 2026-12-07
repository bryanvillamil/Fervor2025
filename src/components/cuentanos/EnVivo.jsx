import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Maximize } from 'lucide-react';
import NightSky from '@/components/ui/NightSky';
import { useContador } from '@/hooks/useContador';
import Contador from './Contador';

const COMET_INTERVAL = [5, 12];

// PUBLIC_SITE_URL fija el dominio de producción en el QR aunque la pantalla
// se abra desde un preview o localhost.
const siteUrl = () =>
  (import.meta.env.PUBLIC_SITE_URL || window.location.origin).replace(/\/$/, '');

// Pantalla para proyectar en el coliseo: total gigante + QR hacia /cuentanos.
const EnVivo = () => {
  const { data } = useContador({ realtime: true });
  const [url, setUrl] = useState('');
  const [qrSrc, setQrSrc] = useState('');

  useEffect(() => {
    const target = `${siteUrl()}/cuentanos`;
    setUrl(target);
    // QR generado en el navegador: no depende de servicios externos en el coliseo.
    QRCode.toDataURL(target, { width: 320, margin: 0, errorCorrectionLevel: 'M' })
      .then(setQrSrc)
      .catch(() => setQrSrc(''));
  }, []);

  const pantallaCompleta = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.();
  };

  return (
    <div className="relative flex min-h-svh w-full flex-col overflow-x-hidden bg-primary lg:h-svh lg:overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <NightSky
          density={1.3}
          cometInterval={COMET_INTERVAL}
          className="absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(ellipse_70%_60%_at_50%_100%,rgba(0,153,170,0.25),transparent)]" />
      </div>

      <header className="relative z-10 flex shrink-0 items-center justify-between px-4 pt-4 sm:px-10 sm:pt-[3vh]">
        <img
          src="/logo-fervor-2026.png"
          alt="Fervor 2026 — Identidad Celestial"
          className="h-auto w-32 mix-blend-screen brightness-150 sm:w-[clamp(9rem,14vw,15rem)]"
        />
        <button
          type="button"
          onClick={pantallaCompleta}
          className="rounded-full p-3 text-white/30 transition hover:bg-white/5 hover:text-white/80"
          aria-label="Pantalla completa"
        >
          <Maximize className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      {/* Pantalla horizontal (proyector): contador | QR en columnas, nunca se tapan.
          Vertical/celular: contador arriba, QR debajo. */}
      <main className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center gap-8 px-4 pb-6 pt-8 sm:px-10 lg:flex-row lg:gap-[4vw] lg:pb-[5vh] lg:pt-0">
        <div className="flex w-full min-w-0 justify-center lg:flex-1">
          <Contador variant="full" data={data} />
        </div>

        {qrSrc && (
          <aside className="flex w-full max-w-md shrink-0 items-center gap-4 rounded-3xl bg-white/[0.06] p-3 ring-1 ring-white/10 backdrop-blur-md lg:w-auto lg:max-w-none lg:flex-col lg:gap-[2vh] lg:p-[2.5vh] lg:text-center">
            <img
              src={qrSrc}
              alt="Código QR para entrar a /cuentanos"
              width="320"
              height="320"
              className="h-24 w-24 shrink-0 rounded-2xl bg-white p-2 lg:h-[min(30vh,18vw)] lg:w-[min(30vh,18vw)] lg:p-[1.2vh]"
            />
            <div className="min-w-0">
              <p className="font-bebasNeue text-2xl leading-none text-white lg:text-[clamp(1.5rem,4vh,2.75rem)]">
                Escanea y cuéntanos
              </p>
              <p className="mt-1 truncate font-montserratMedium text-sm text-white/60 lg:text-[clamp(0.8rem,1.8vh,1.1rem)]">
                {url.replace(/^https?:\/\//, '')}
              </p>
            </div>
          </aside>
        )}
      </main>
    </div>
  );
};

export default EnVivo;
