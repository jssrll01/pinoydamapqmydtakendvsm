import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePwa } from '../../state/PwaContext.jsx';
import useT from '../../state/useT.js';
import Button from '../ui/Button.jsx';
import { storage } from '../../core/storage.js';

export default function InstallBanner() {
  const { canInstall, install, ios, installed } = usePwa();
  const t = useT();
  const [hidden, setHidden] = useState(() => Date.now() - storage.get('installDismissed', 0, (v) => Number(v) || 0) < 7 * 864e5);
  if (installed || hidden || (!canInstall && !ios)) return null;
  return (
    <div className="banner" role="region" aria-label={t('pwa.install')}>
      <Download size={20} aria-hidden="true" />
      <div className="banner__text">
        <strong>{t('pwa.install')}</strong>
        <span>{ios && !canInstall ? t('pwa.iosHint') : t('pwa.installHint')}</span>
      </div>
      {canInstall ? <Button size="sm" variant="primary" onClick={install}>{t('pwa.install')}</Button> : null}
      <button type="button" className="banner__x" aria-label={t('common.close')} onClick={() => { storage.set('installDismissed', Date.now()); setHidden(true); }}><X size={18} /></button>
    </div>
  );
}
