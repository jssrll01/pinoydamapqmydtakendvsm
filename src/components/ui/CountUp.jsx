import { useEffect, useState } from 'react';
import { useSettings } from '../../state/SettingsContext.jsx';

export default function CountUp({ value, duration = 700, format }) {
  const { settings } = useSettings();
  const off = settings.animationLevel === 'off';
  const [n, setN] = useState(off ? value : 0);
  useEffect(() => {
    if (off || !Number.isFinite(value)) { setN(value); return undefined; }
    let raf, start = 0;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min(1, (ts - start) / duration);
      setN(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration, off]);
  return <span className="num">{format ? format(n) : Math.round(n)}</span>;
}
