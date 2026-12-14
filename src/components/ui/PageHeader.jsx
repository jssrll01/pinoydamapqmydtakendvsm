import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useT from '../../state/useT.js';

export default function PageHeader({ title, subtitle, eyebrow, back = false, actions }) {
  const nav = useNavigate();
  const t = useT();
  const goBack = () => (window.history.length > 1 ? nav(-1) : nav('/'));
  return (
    <header className="phead">
      <div style={{ minWidth: 0 }}>
        {back ? <button type="button" className="phead__back" onClick={goBack}><ChevronLeft size={16} aria-hidden="true" />{t('common.back')}</button> : null}
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1 className="reveal">{title}</h1>
        {subtitle ? <p className="phead__sub">{subtitle}</p> : null}
      </div>
      {actions ? <div className="phead__actions">{actions}</div> : null}
    </header>
  );
}
