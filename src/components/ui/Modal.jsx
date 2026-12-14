import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children, footer, dismissible = true }) {
  const ref = useRef(null);
  const id = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    const el = ref.current;
    if (el) el.focus();
    const onKey = (e) => {
      if (e.key === 'Escape' && dismissible) { e.stopPropagation(); if (closeRef.current) closeRef.current(); }
      else if (e.key === 'Tab' && el) {
        const f = el.querySelectorAll('button:not(:disabled),[href],input,[tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    const ov = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = ov;
      if (prev && prev.focus) prev.focus();
    };
  }, [open, dismissible]);

  if (!open) return null;
  return createPortal(
    <div className="modal-back" onPointerDown={(e) => { if (e.target === e.currentTarget && dismissible && closeRef.current) closeRef.current(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={title ? id : undefined} tabIndex={-1} ref={ref}>
        {title ? (
          <div className="modal__head">
            <h2 className="modal__title" id={id}>{title}</h2>
            {dismissible ? <button type="button" className="btn btn--ghost btn--sm btn--icon" aria-label="Close" onClick={() => closeRef.current && closeRef.current()}><X size={18} /></button> : null}
          </div>
        ) : null}
        <div className="modal__body">{children}</div>
        {footer ? <div className="modal__foot">{footer}</div> : null}
      </div>
    </div>,
    document.body
  );
}
