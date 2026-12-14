import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';
import { storage } from '../../core/storage.js';
import { translate } from '../../i18n/index.js';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) {
    try { console.error('[PinoyDama]', error, info && info.componentStack); } catch { /* ignore */ }
  }
  componentDidUpdate(prev) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null });
  }
  render() {
    if (!this.state.error) return this.props.children;
    let lang = 'en';
    try { lang = storage.get('settings', {}).language === 'tl' ? 'tl' : 'en'; } catch { /* ignore */ }
    const t = (k) => translate(lang, k);
    return (
      <div className="errbox" role="alert">
        <div className="errbox__ic"><AlertTriangle size={32} aria-hidden="true" /></div>
        <h2>{t('error.title')}</h2>
        <p>{t('error.body')}</p>
        <div className="errbox__btns">
          <button type="button" className="btn btn--primary btn--sm" onClick={() => this.setState({ error: null })}>{t('error.retry')}</button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => window.location.assign('/')}>{t('error.home')}</button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => { storage.repair(); window.location.assign('/'); }}>{t('error.repair')}</button>
        </div>
      </div>
    );
  }
}
