import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useToast } from './ToastContext.jsx';
import useT from './useT.js';

const Ctx = createContext(null);
const standalone = () =>
  typeof window !== 'undefined' &&
  ((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true);

export function PwaProvider({ children }) {
  const toast = useToast();
  const t = useT();
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine !== false));
  const [deferred, setDeferred] = useState(null);
  const [installed, setInstalled] = useState(standalone());
  const [waiting, setWaiting] = useState(null);
  const wanted = useRef(false);
  const ios = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent);

  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    const bip = (e) => { e.preventDefault(); setDeferred(e); };
    const done = () => { setInstalled(true); setDeferred(null); };
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    window.addEventListener('beforeinstallprompt', bip);
    window.addEventListener('appinstalled', done);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
      window.removeEventListener('beforeinstallprompt', bip);
      window.removeEventListener('appinstalled', done);
    };
  }, []);

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return undefined;
    const register = () => {
      navigator.serviceWorker.register('/sw.js').then((r) => {
        if (r.waiting && navigator.serviceWorker.controller) setWaiting(r.waiting);
        r.addEventListener('updatefound', () => {
          const nw = r.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) setWaiting(nw);
          });
        });
      }).catch(() => {});
    };
    if (document.readyState === 'complete') register(); else window.addEventListener('load', register, { once: true });
    const changed = () => { if (wanted.current) window.location.reload(); };
    navigator.serviceWorker.addEventListener('controllerchange', changed);
    return () => navigator.serviceWorker.removeEventListener('controllerchange', changed);
  }, []);

  const applyUpdate = useCallback(() => {
    wanted.current = true;
    if (waiting) waiting.postMessage('SKIP_WAITING');
  }, [waiting]);

  useEffect(() => {
    if (waiting) toast.push({ type: 'info', message: t('pwa.update'), duration: 0, action: { label: t('pwa.reload'), onClick: applyUpdate } });
  }, [waiting]); // eslint-disable-line react-hooks/exhaustive-deps

  const install = useCallback(async () => {
    if (!deferred) return false;
    deferred.prompt();
    const choice = await deferred.userChoice.catch(() => ({ outcome: 'dismissed' }));
    setDeferred(null);
    return choice.outcome === 'accepted';
  }, [deferred]);

  const value = useMemo(() => ({ online, canInstall: !!deferred, installed, ios, install, updateReady: !!waiting, applyUpdate }),
    [online, deferred, installed, ios, install, waiting, applyUpdate]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePwa() {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePwa outside PwaProvider');
  return v;
}
