import { Link } from 'react-router-dom';
import { Download, RefreshCw, Smartphone, Wifi, WifiOff } from 'lucide-react';
import Gate from '../components/ui/Gate.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import useT from '../state/useT.js';
import { usePwa } from '../state/PwaContext.jsx';
import { storage } from '../core/storage.js';

export default function About() {
  return <Gate variant="form"><AboutInner /></Gate>;
}

function AboutInner() {
  const t = useT();
  const { canInstall, install, installed, ios, online, updateReady, applyUpdate } = usePwa();
  return (
    <div className="stack stagger">
      <PageHeader title={t('about.title|About')} back />
      <div className="card card--gold weave center stack" style={{ justifyItems: 'center', gap: 10 }}>
        <img src="/icons/icon-192.png" width="84" height="84" alt="" style={{ borderRadius: 20 }} />
        <h2 className="display" style={{ fontSize: '1.6rem' }}>{t('app.name')}</h2>
        <p className="muted">{t('app.tagline')}</p>
        <span className="chip">v1.0.0</span>
      </div>
      <section className="card stack" style={{ gap: 12 }}>
        <p className="section-title" style={{ margin: 0 }}>{t('about.install|Install')}</p>
        <div className="kv"><span className="flex">{online ? <Wifi size={16} aria-hidden="true" /> : <WifiOff size={16} aria-hidden="true" />}{online ? t('about.online|Online') : t('pwa.offline')}</span><strong>{t('pwa.offlineHint')}</strong></div>
        {installed ? <p className="chip chip--success" style={{ width: 'fit-content' }}><Smartphone size={14} aria-hidden="true" />{t('about.installed|Installed on this device')}</p> : null}
        {!installed && canInstall ? <Button variant="primary" block icon={Download} onClick={install}>{t('pwa.install')}</Button> : null}
        {!installed && !canInstall && ios ? <p className="muted">{t('pwa.iosHint')}</p> : null}
        {!installed && !canInstall && !ios ? <p className="muted">{t('about.installManual|Use your browser menu and choose Install app or Add to Home screen.')}</p> : null}
        {updateReady ? <Button icon={RefreshCw} block onClick={applyUpdate}>{t('pwa.update')}</Button> : null}
      </section>
      <section className="card">
        <p className="section-title" style={{ marginTop: 0 }}>{t('about.info|Info')}</p>
        <div className="kv"><span>{t('about.storage|Storage')}</span><strong>{t('about.local|Local only')} ({storage.keys().length})</strong></div>
        <div className="kv"><span>{t('about.engine|Rules engine')}</span><strong>Filipino Dama</strong></div>
        <div className="kv"><span>{t('about.privacy|Privacy')}</span><strong>{t('about.noAccount|No account, no tracking')}</strong></div>
      </section>
      <div className="grid2"><Link to="/rules" className="btn btn--secondary">{t('nav.rules')}</Link><Link to="/settings" className="btn btn--secondary">{t('nav.settings')}</Link></div>
    </div>
  );
}
