import { useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Flag, Handshake, Home, Play, RotateCcw, Swords, Trophy } from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import useT from '../../state/useT.js';
import { fmtDuration } from '../../core/utils.js';
import { sessionScore } from '../../core/session.js';
import { ACH_BY_ID } from '../../core/achievements.js';

function Confetti() {
  const bits = useMemo(() => Array.from({ length: 30 }, (_, i) => ({ l: (i * 37) % 100, d: (i % 10) * 70, s: 6 + (i % 4) * 2, c: i % 3 })), []);
  return createPortal(
    <div className="confetti" aria-hidden="true">
      {bits.map((b, i) => <span key={i} className={'cf cf--' + b.c} style={{ left: b.l + '%', animationDelay: b.d + 'ms', width: b.s, height: b.s * 1.6 }} />)}
    </div>,
    document.body
  );
}

export default function ResultModal({ open, onClose, data, cfg, onRematch, onReplay, onNew, onHome }) {
  const t = useT();
  if (!data) return null;
  const { status, match, xp, unlocked } = data;
  const w = status.winner;
  const win = !!w && (cfg.mode === 'pvp' || w === cfg.playerColor);
  const Icon = !w ? Handshake : win ? Trophy : Flag;
  const title = !w ? t('result.draw') : t('result.win', { name: cfg.names[w] });
  const s = sessionScore();
  return (
    <>
      {open && win ? <Confetti /> : null}
      <Modal open={open} onClose={onClose} title={null}>
        <div className="resbox">
          <div className="resico"><Icon size={38} aria-hidden="true" /></div>
          <h3 className="display">{title}</h3>
          <p className="muted">{t('reason.' + status.reason)}</p>
          <div className="restats">
            <div className="stat"><span className="stat__v">{match.plies}</span><span className="stat__l">{t('res.moves|Moves')}</span></div>
            <div className="stat"><span className="stat__v">{(match.captures.red || 0) + (match.captures.black || 0)}</span><span className="stat__l">{t('res.captures|Captures')}</span></div>
            <div className="stat"><span className="stat__v">{fmtDuration(match.duration)}</span><span className="stat__l">{t('res.time|Time')}</span></div>
          </div>
          <div className="pill-row" style={{ justifyContent: 'center' }}>
            <span className="chip chip--gold">+{xp} XP</span>
            {unlocked.map((id) => <span key={id} className="chip chip--gold">{t('ach.' + id + '|' + (ACH_BY_ID[id] ? ACH_BY_ID[id].name : id))}</span>)}
          </div>
          <p className="faint" style={{ fontSize: '.8rem' }}>
            {cfg.mode === 'pva'
              ? t('res.session|Session') + ': ' + s.wins + ' - ' + s.losses + ' - ' + s.draws
              : t('res.session|Session') + ': ' + s.pvpRed + ' - ' + s.pvpBlack + ' - ' + s.draws}
          </p>
          <div className="stack" style={{ width: '100%', gap: 8 }}>
            <Button variant="primary" block icon={RotateCcw} onClick={onRematch}>{t('game.rematch')}</Button>
            <div className="grid2">
              <Button icon={Play} onClick={onReplay}>{t('replay.title|Replay')}</Button>
              <Button icon={Swords} onClick={onNew}>{t('game.newGame')}</Button>
            </div>
            <div className="grid2">
              <Button variant="ghost" onClick={onClose}>{t('game.review|Review board')}</Button>
              <Button variant="ghost" icon={Home} onClick={onHome}>{t('nav.home')}</Button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
