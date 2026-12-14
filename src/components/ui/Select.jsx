import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export default function Select({ value, options, onChange, label, placeholder }) {
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const [active, setActive] = useState(-1);
  const root = useRef(null);
  const cur = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return undefined;
    const h = (e) => { if (root.current && !root.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', h);
    return () => document.removeEventListener('pointerdown', h);
  }, [open]);

  const toggle = () => {
    if (!open && root.current) {
      const r = root.current.getBoundingClientRect();
      setUp(window.innerHeight - r.bottom < 250 && r.top > 250);
      setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    }
    setOpen((o) => !o);
  };
  const choose = (v) => { onChange(v); setOpen(false); };
  const onKey = (e) => {
    if (!open) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); toggle(); }
      return;
    }
    if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(options.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (options[active]) choose(options[active].value); else setOpen(false); }
  };

  return (
    <div className="select" ref={root}>
      <button type="button" className="select__btn" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={toggle} onKeyDown={onKey}>
        <span className="select__val">{cur ? cur.label : placeholder || ''}</span>
        <ChevronDown size={18} className="select__chev" aria-hidden="true" />
      </button>
      {open && (
        <ul className={'select__menu' + (up ? ' is-up' : '')} role="listbox" aria-label={label}>
          {options.map((o, i) => (
            <li key={String(o.value)} role="option" aria-selected={o.value === value}
              className={'select__opt' + (i === active ? ' is-active' : '')}
              onPointerEnter={() => setActive(i)} onClick={() => choose(o.value)}>
              <span>{o.label}</span>
              {o.value === value ? <Check size={16} aria-hidden="true" /> : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
