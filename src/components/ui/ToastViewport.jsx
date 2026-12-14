import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

const ICONS = { success: CheckCircle2, error: AlertTriangle, warning: AlertTriangle, info: Info };

export default function ToastViewport({ items, dismiss }) {
  return (
    <div className="toasts" role="status" aria-live="polite">
      {items.map((it) => {
        const Ic = ICONS[it.type] || Info;
        return (
          <div key={it.id} className={'toast toast--' + it.type}>
            <Ic size={20} className="toast__ic" aria-hidden="true" />
            <span className="toast__msg">{it.message}</span>
            {it.action ? <button type="button" className="toast__act" onClick={() => { if (it.action.onClick) it.action.onClick(); dismiss(it.id); }}>{it.action.label}</button> : null}
            <button type="button" className="toast__x" aria-label="Close" onClick={() => dismiss(it.id)}><X size={16} /></button>
          </div>
        );
      })}
    </div>
  );
}
