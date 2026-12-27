import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

const IOSGuideModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1F16]/60 p-4 backdrop-blur-[2px]">
    <div className="w-full max-w-sm rounded-3xl border-4 border-[#3B2414] bg-[#FFF8E7] p-5 text-left shadow-[0_10px_0_#3b2414]">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-xl font-bold text-[#3B2414]">
          Instalar en iPhone / iPad
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#3B2414] bg-white text-[#3B2414]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-2.5 text-sm leading-relaxed font-medium text-[#5C3A21]">
        1. Toca el botón <strong>Compartir</strong> en la barra de Safari.
        <br />
        2. Desliza y elige <strong>Agregar a inicio</strong>.
        <br />
        3. ¡Listo! Juega a pantalla completa, sin conexión y tu avance se guarda solo.
      </p>
      <button
        type="button"
        onClick={onClose}
        className="mt-4 w-full rounded-xl border-2 border-[#3B2414] bg-amber-300 py-2 font-display text-base font-bold text-[#3B2414] shadow-[0_3px_0_#3b2414]"
      >
        Entendido
      </button>
    </div>
  </div>
);

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const btnClass = compact
    ? 'flex h-7 items-center gap-1 rounded-lg border-2 border-[#3B2414] bg-gradient-to-b from-sky-300 to-sky-500 px-2 text-[11px] font-bold text-white shadow-[0_2px_0_#3b2414] active:translate-y-0.5 whitespace-nowrap'
    : 'flex h-9 items-center gap-1.5 rounded-xl border-2 border-[#3B2414] bg-gradient-to-b from-sky-300 to-sky-500 px-3 text-xs font-bold text-white shadow-[0_3px_0_#3b2414] active:translate-y-0.5 whitespace-nowrap';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={btnClass}
        aria-label="Instalar aplicación"
      >
        <Download className="h-3.5 w-3.5" strokeWidth={2.5} />
        {compact ? 'Instalar' : 'Instalar app'}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={btnClass}
          aria-label="Instalar en iPhone o iPad"
        >
          <Share className="h-3.5 w-3.5" strokeWidth={2.5} />
          Instalar
        </button>
        {showIOSGuide && <IOSGuideModal onClose={() => setShowIOSGuide(false)} />}
      </>
    );
  }

  return null;
};

/**
 * Friendly install legend shown ONLY when the game is NOT installed yet.
 * Automatically disappears once launched as an installed PWA.
 */
export const PWAInstallBanner: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || dismissed) {
    return null;
  }

  return (
    <>
      <div
        className={`flex w-full items-center justify-between gap-2 rounded-xl border-2 border-[#3B2414] bg-sky-100/95 text-[#3B2414] shadow-[0_2px_0_#3b2414] ${
          compact ? 'mt-1.5 px-2.5 py-1' : 'mt-3 px-3 py-2'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <Smartphone className={`${compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} shrink-0 text-sky-700`} />
          <p className={`truncate font-bold leading-tight ${compact ? 'text-[10px]' : 'text-xs'}`}>
            {compact
              ? 'Para mejor experiencia, instala el juego.'
              : 'Para una mejor experiencia, instala el juego en tu pantalla de inicio.'}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {isInstallable && (
            <button
              type="button"
              onClick={() => void install()}
              className={`flex items-center gap-1 rounded-lg border-2 border-[#3B2414] bg-gradient-to-b from-sky-400 to-sky-600 font-bold text-white whitespace-nowrap active:translate-y-0.5 ${
                compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
              }`}
            >
              <Download className="h-3 w-3" />
              Instalar
            </button>
          )}
          {!isInstallable && isIOS && (
            <button
              type="button"
              onClick={() => setShowIOSGuide(true)}
              className={`flex items-center gap-1 rounded-lg border-2 border-[#3B2414] bg-gradient-to-b from-sky-400 to-sky-600 font-bold text-white whitespace-nowrap active:translate-y-0.5 ${
                compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
              }`}
            >
              <Share className="h-3 w-3" />
              Cómo instalar
            </button>
          )}
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Ocultar aviso de instalación"
            className="flex h-5 w-5 items-center justify-center rounded-md text-[#5C3A21] hover:bg-sky-200/80"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {showIOSGuide && <IOSGuideModal onClose={() => setShowIOSGuide(false)} />}
    </>
  );
};
