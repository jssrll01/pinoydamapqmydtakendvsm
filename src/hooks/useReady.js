import { useEffect, useState } from 'react';

// Returns true after `ms` so pages can show their skeleton first (no layout shift).
export default function useReady(ms = 320) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOk(true), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return ok;
}
