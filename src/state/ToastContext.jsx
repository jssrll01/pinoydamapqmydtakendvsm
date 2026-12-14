import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import ToastViewport from '../components/ui/ToastViewport.jsx';

const Ctx = createContext(null);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const seq = useRef(0);
  const dismiss = useCallback((id) => setItems((l) => l.filter((x) => x.id !== id)), []);
  const push = useCallback((t) => {
    const id = ++seq.current;
    const item = { id, type: 'info', duration: 3200, ...(typeof t === 'string' ? { message: t } : t) };
    setItems((l) => [...l.slice(-2), item]);
    if (item.duration > 0) setTimeout(() => dismiss(id), item.duration);
    return id;
  }, [dismiss]);
  const api = useMemo(() => ({
    push, dismiss,
    success: (message) => push({ type: 'success', message }),
    error: (message) => push({ type: 'error', message }),
    info: (message) => push({ type: 'info', message }),
    warning: (message) => push({ type: 'warning', message }),
  }), [push, dismiss]);
  return (
    <Ctx.Provider value={api}>
      {children}
      <ToastViewport items={items} dismiss={dismiss} />
    </Ctx.Provider>
  );
}

export function useToast() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useToast outside ToastProvider');
  return v;
}
