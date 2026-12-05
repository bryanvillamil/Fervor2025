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
    <div className="relative flex h-svh w-full flex-col overflow-hidden bg-primary">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <NightSky
          density={1.3}
          cometInterval={COMET_INTERVAL}
          className="absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(ellipse_70%_60%_at_50%_100%,rgba(0,153,170,0.25),transparent)]" />
      </div>

      <header className="relative z-10 flex items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8">
        <img
          src="/logo-fervor-2026.png"
          alt="Fervor 2026 — Identidad Celestial"
          className="h-auto w-36 mix-blend-screen brightness-150 sm:w-56"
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

      <main className="relative z-10 flex flex-1 items-center justify-center px-6">
        <Contador variant="full" data={data} />
      </main>

      {qrSrc && (
        <aside className="absolute bottom-6 right-6 z-10 flex items-center gap-4 rounded-3xl bg-white/[0.06] p-3 pr-6 ring-1 ring-white/10 backdrop-blur-md sm:bottom-10 sm:right-10">
          <img
            src={qrSrc}
            alt="Código QR para entrar a /cuentanos"
            width="160"
            height="160"
            className="h-24 w-24 rounded-2xl bg-white p-2 sm:h-36 sm:w-36"
          />
          <div className="hidden sm:block">
            <p className="font-bebasNeue text-3xl leading-none text-white">
              Escanea y cuéntanos
            </p>
            <p className="mt-1 font-montserratMedium text-sm text-white/60">
              {url.replace(/^https?:\/\//, '')}
            </p>
          </div>
        </aside>
      )}
    </div>
  );
};

export default EnVivo;
