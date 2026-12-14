import { useState, useRef, useEffect, useCallback } from 'react';
import { storage } from '../core/storage.js';

// Key-aware persisted state. Switching `key` (e.g. profile) loads that key's data and never cross-writes.
export default function usePersisted(key, fallback, sanitizeFn) {
  const [box, setBox] = useState(() => ({ key, value: storage.get(key, fallback, sanitizeFn) }));
  let cur = box;
  if (box.key !== key) {
    cur = { key, value: storage.get(key, fallback, sanitizeFn) };
    setBox(cur);
  }
  const dirty = useRef(false);
  const keyRef = useRef(key);
  keyRef.current = key;

  useEffect(() => {
    if (dirty.current) { dirty.current = false; storage.setDebounced(box.key, box.value); }
  }, [box]);

  const set = useCallback((u) => {
    dirty.current = true;
    setBox((prev) => {
      const base = prev.key === keyRef.current ? prev : { key: keyRef.current, value: storage.get(keyRef.current, fallback, sanitizeFn) };
      const value = typeof u === 'function' ? u(base.value) : u;
      return { key: base.key, value };
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return [cur.value, set];
}
