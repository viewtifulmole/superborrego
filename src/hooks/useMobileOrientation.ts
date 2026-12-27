import { useCallback, useEffect, useState } from 'react';

interface OrientationLockable {
  lock?: (orientation: 'landscape' | 'landscape-primary' | 'portrait' | 'any') => Promise<void>;
  unlock?: () => void;
}

interface MobileOrientationState {
  isMobile: boolean;
  isPortrait: boolean;
  isCompactLandscape: boolean;
  isFullscreen: boolean;
  canLockLandscape: boolean;
  tryLockLandscape: () => Promise<boolean>;
  toggleFullscreen: () => Promise<void>;
}

function detectIsMobile(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const uaMobile = /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(navigator.userAgent);
  const maxDim = Math.max(window.innerWidth, window.innerHeight);
  const minDim = Math.min(window.innerWidth, window.innerHeight);
  return uaMobile || (coarse && maxDim <= 1180) || minDim <= 540;
}

function getOrientationSnapshot() {
  if (typeof window === 'undefined') {
    return {
      isMobile: false,
      isPortrait: false,
      isCompactLandscape: false,
      isFullscreen: false,
    };
  }
  const w = Math.min(window.innerWidth, window.visualViewport?.width ?? window.innerWidth);
  const h = Math.min(window.innerHeight, window.visualViewport?.height ?? window.innerHeight);
  const isPortrait = h > w;
  const isMobile = detectIsMobile();
  const isCompactLandscape = !isPortrait && h <= 540;
  const isFullscreen = Boolean(
    document.fullscreenElement ||
      (document as Document & { webkitFullscreenElement?: Element | null }).webkitFullscreenElement
  );
  return { isMobile, isPortrait, isCompactLandscape, isFullscreen };
}

export function useMobileOrientation(): MobileOrientationState {
  const [state, setState] = useState(getOrientationSnapshot);

  useEffect(() => {
    const update = () => setState(getOrientationSnapshot());
    const onOrientationChange = () => {
      update();
      window.setTimeout(() => {
        update();
        window.dispatchEvent(new Event('resize'));
      }, 140);
      window.setTimeout(() => {
        update();
        window.dispatchEvent(new Event('resize'));
      }, 360);
    };

    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', onOrientationChange);
    window.visualViewport?.addEventListener('resize', update);
    document.addEventListener('fullscreenchange', update);
    document.addEventListener('webkitfullscreenchange', update);

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', onOrientationChange);
      window.visualViewport?.removeEventListener('resize', update);
      document.removeEventListener('fullscreenchange', update);
      document.removeEventListener('webkitfullscreenchange', update);
    };
  }, []);

  const canLockLandscape =
    typeof window !== 'undefined' &&
    typeof (screen?.orientation as OrientationLockable | undefined)?.lock === 'function';

  const requestFs = useCallback(async () => {
    const docEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    const isFs = Boolean(
      document.fullscreenElement ||
        (document as Document & { webkitFullscreenElement?: Element | null }).webkitFullscreenElement
    );
    if (isFs) return;
    if (typeof docEl.requestFullscreen === 'function') {
      await docEl.requestFullscreen({ navigationUI: 'hide' } as FullscreenOptions);
    } else if (typeof docEl.webkitRequestFullscreen === 'function') {
      await docEl.webkitRequestFullscreen();
    }
  }, []);

  const tryLockLandscape = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined') return false;
    let locked = false;
    try {
      await requestFs();
    } catch {
      // Fullscreen may be blocked (e.g. iOS Safari or iframe policy); continue to orientation lock attempt.
    }
    try {
      const orientation = screen?.orientation as OrientationLockable | undefined;
      if (orientation && typeof orientation.lock === 'function') {
        await orientation.lock('landscape');
        locked = true;
      }
    } catch {
      // Safe no-op on browsers that disallow orientation.lock (iOS Safari, desktop, non-fullscreen).
    }
    setState(getOrientationSnapshot());
    window.setTimeout(() => window.dispatchEvent(new Event('resize')), 150);
    return locked;
  }, [requestFs]);

  const toggleFullscreen = useCallback(async () => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const isFs = Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
    try {
      if (isFs) {
        if (typeof doc.exitFullscreen === 'function') {
          await doc.exitFullscreen();
        } else if (typeof doc.webkitExitFullscreen === 'function') {
          await doc.webkitExitFullscreen();
        }
        try {
          (screen?.orientation as OrientationLockable | undefined)?.unlock?.();
        } catch {
          // Ignore unlock errors
        }
      } else {
        await tryLockLandscape();
      }
    } catch {
      // Ignore fullscreen toggle errors
    }
    setState(getOrientationSnapshot());
  }, [tryLockLandscape]);

  return {
    ...state,
    canLockLandscape,
    tryLockLandscape,
    toggleFullscreen,
  };
}
