import { useId, useRef, useState } from 'react';

export default function Tooltip({ label, children, side = 'top' }) {
  const [show, setShow] = useState(false);
  const timer = useRef(null);
  const id = useId();
  const on = () => setShow(true);
  const off = () => { clearTimeout(timer.current); setShow(false); };
  return (
    <span className="tip" onMouseEnter={on} onMouseLeave={off} onFocus={on} onBlur={off}
      onTouchStart={() => { timer.current = setTimeout(on, 380); }}
      onTouchEnd={() => { clearTimeout(timer.current); setTimeout(off, 1400); }}
      aria-describedby={show ? id : undefined}>
      {children}
      {show ? <span role="tooltip" id={id} className={'tip__bubble tip__bubble--' + side}>{label}</span> : null}
    </span>
  );
}
