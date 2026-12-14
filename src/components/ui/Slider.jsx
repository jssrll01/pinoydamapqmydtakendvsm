import { useCallback, useRef } from 'react';
import { clamp } from '../../core/utils.js';

export default function Slider({ value, min = 0, max = 100, step = 1, onChange, label, format }) {
  const ref = useRef(null);
  const pct = ((value - min) / (max - min)) * 100;

  const setFromX = useCallback((x) => {
    const r = ref.current.getBoundingClientRect();
    const p = clamp((x - r.left) / r.width, 0, 1);
    let v = Math.round((min + p * (max - min)) / step) * step;
    v = clamp(+v.toFixed(4), min, max);
    if (v !== value) onChange(v);
  }, [min, max, step, value, onChange]);

  const down = (e) => { e.currentTarget.setPointerCapture(e.pointerId); setFromX(e.clientX); };
  const move = (e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) setFromX(e.clientX); };
  const key = (e) => {
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = value + step;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = value - step;
    else if (e.key === 'Home') next = min;
    else if (e.key === 'End') next = max;
    if (next === null) return;
    e.preventDefault();
    onChange(clamp(+next.toFixed(4), min, max));
  };

  return (
    <div className="slider" ref={ref} role="slider" tabIndex={0} aria-label={label}
      aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}
      aria-valuetext={format ? format(value) : String(value)}
      onPointerDown={down} onPointerMove={move} onKeyDown={key}>
      <div className="slider__track"><div className="slider__fill" style={{ transform: 'scaleX(' + pct / 100 + ')' }} /></div>
      <div className="slider__thumb" style={{ left: pct + '%' }} />
    </div>
  );
}
