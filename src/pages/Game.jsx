import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeftRight, ChevronLeft, Copy, Flag, Handshake, Home, Lightbulb, ListOrdered, MoreHorizontal, Redo2, RefreshCw, RotateCcw, Share2, Timer, Undo2 } from 'lucide-react';
import Gate from '../components/ui/Gate.jsx';
import Modal from '../components/ui/Modal.jsx';
import Button from '../components/ui/Button.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import Board from '../components/game/Board.jsx';
import PlayerBar from '../components/game/PlayerBar.jsx';
import MoveList from '../components/game/MoveList.jsx';
import ResultModal from '../components/game/ResultModal.jsx';
import useT from '../state/useT.js';
import { useSettings } from '../state/SettingsContext.jsx';
import { useProfile } from '../state/ProfileContext.jsx';
import { useToast } from '../state/ToastContext.jsx';
import useGameSession from '../hooks/useGameSession.js';
import useProgression from '../hooks/useProgression.js';
import { buildMatch } from '../core/progression.js';
import { TIMER_LABELS, bumpSession, rematchCfg, validCfg } from '../core/session.js';
import { copyText, fmtClock, shareText } from '../core/utils.js';
import { playSfx, vibrate } from '../core/sound.js';
import { AI_OPPONENTS } from '../engine/ai.js';
import { opposite } from '../engine/board.js';
import { gameToText } from '../engine/game.js';

export default function Game() {
  return <Gate variant="board" ms={200}><GameLoader /></Gate>;
}

function GameLoader() {
  const loc = useLocation();
  const nav = useNavigate();
  const { saved, clearSaved } = useProfile();
  const [sess, setSess] = useState(() => {
    const st = loc.state;
    if (st && validCfg(st.cfg)) return { cfg: st.cfg, paths: st.paths || [], clocks: st.clocks || null, elapsed: st.elapsed || 0, sid: st.cfg.id };
    if (saved && validCfg(saved.cfg)) return { cfg: saved.cfg, paths: saved.paths, clocks: saved.clocks || null, elapsed: saved.elapsed || 0, sid: saved.cfg.id };
    return null;
  });
  useEffect(() => {
    if (!sess) { if (saved && !validCfg(saved.cfg)) clearSaved(); nav('/new', { replace: true }); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!sess) return null;
  return <GameView key={sess.sid} init={sess} onRematch={(cfg) => setSess({ cfg, paths: [], clocks: null, elapsed: 0, sid: cfg.id })} />;
}

const Act = ({ icon: Ic, label, onClick, disabled }) => (
  <button type="button" className="act" onClick={onClick} disabled={disabled}><Ic size={20} aria-hidden="true" /><span>{label}</span></button>
);

function GameView({ init, onRematch }) {
  const t = useT();
  const nav = useNavigate();
  const toast = useToast();
  const { settings } = useSettings();
  const { profile, saveGame, clearSaved } = useProfile();
  const { finishMatch } = useProgression();
  const cfg = init.cfg;
  const [result, setResult] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [flip, setFlip] = useState(false);
  const [dlg, setDlg] = useState(null);

  const onFinish = useCallback(({ status, tl, elapsed }) => {
    const match = buildMatch({ cfg, tl, status, elapsed });
    const out = finishMatch(match);
    bumpSession(match);
    setResult({ match, status, xp: out.xp, unlocked: out.unlocked });
    setShowResult(true);
  }, [cfg, finishMatch]);

  const g = useGameSession({ cfg, paths: init.paths, clocks: init.clocks, elapsed: init.elapsed, onFinish, onSave: saveGame });
  const close = () => setDlg(null);
  const flipped = (g.human === 'black') !== flip;
  const bottom = flipped ? 'black' : 'red';
  const top = opposite(bottom);
  const hop = settings.animationLevel === 'off' ? 0 : 200 / settings.animationSpeed;
  const avatarOf = (c) => (cfg.mode === 'pva' ? (c === g.human ? profile.avatar : AI_OPPONENTS[cfg.level].avatar) : c === 'red' ? profile.avatar : 'swords');
  const forced = g.humanTurn && g.moves.length > 0 && g.moves.every((m) => m.captures.length > 0);

  const onInvalid = useCallback((why) => {
    toast.warning(why === 'forced' ? t('game.mustCapture') : t('game.blocked|This piece cannot move'));
    playSfx('error');
    vibrate(30);
  }, [toast, t]);

  const bar = (c) => (
    <PlayerBar name={cfg.names[c]} color={c} avatar={avatarOf(c)} active={!g.over && g.state.turn === c}
      thinking={g.thinking && g.aiColor === c} captured={g.state.captures[c]} clock={g.timed ? g.clk[c] : null} />
  );

  const doDraw = () => {
    close();
    if (cfg.mode === 'pva') {
      if (g.aiAcceptsDraw()) g.drawByAgreement(); else toast.info(t('game.drawDeclined|The AI declines the draw offer'));
    } else setDlg('draw');
  };
  const notation = () => gameToText({ red: cfg.names.red, black: cfg.names.black, date: new Date().toISOString().slice(0, 10) }, g.tl.moves.slice(0, g.tl.cursor));
  const title = g.over ? (g.status.winner ? t('result.win', { name: cfg.names[g.status.winner] }) : t('result.draw')) : '';
  const rematch = (swap) => { clearSaved(); onRematch(rematchCfg(cfg, swap)); setShowResult(false); close(); };
  const replay = () => result && nav('/replay/' + result.match.id, { state: { match: result.match } });

  return (
    <div className="gamepage">
      <h1 className="sr-only">{t('app.name')}</h1>
      <div className="gtop">
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => nav('/')}><ChevronLeft size={18} aria-hidden="true" />{t('common.back')}</button>
        <div className="gtop__chips">
          <span className="chip chip--gold">{cfg.mode === 'pva' ? t('level.' + cfg.level) : t('mode.pvp')}</span>
          {g.timed ? <span className="chip">{TIMER_LABELS[cfg.timer]}</span> : null}
          {cfg.moveClock && !g.timed ? <span className="chip num"><Timer size={13} aria-hidden="true" />{fmtClock(g.moveMs)}</span> : null}
        </div>
        <button type="button" className="btn btn--ghost btn--sm btn--icon" aria-label={t('game.more|More')} onClick={() => setDlg('menu')}><MoreHorizontal size={20} /></button>
      </div>

      {bar(top)}
      <Board board={g.state.board} ply={g.tl.cursor} lastMove={g.state.lastMove} moves={g.humanTurn ? g.moves : []}
        interactive={g.humanTurn && !g.thinking} turn={g.state.turn} flipped={flipped} settings={settings} hint={g.hint}
        hop={hop} onMove={g.commit} onInvalid={onInvalid} />
      {bar(bottom)}

      <div className="gstatus" role="status">
        {g.over ? <><strong>{title}</strong><span className="faint">- {t('reason.' + g.status.reason)}</span></>
          : g.thinking ? t('game.thinking')
          : forced ? <span className="chip chip--gold">{t('game.mustCapture')}</span> : '\u00A0'}
      </div>

      {g.over ? (
        <div className="grid2">
          <Button variant="primary" icon={RotateCcw} onClick={() => rematch(false)}>{t('game.rematch')}</Button>
          <Button icon={ListOrdered} onClick={() => setShowResult(true)}>{t('game.result|Result')}</Button>
        </div>
      ) : (
        <div className="actbar">
          <Act icon={Undo2} label={t('game.undo')} disabled={!g.canUndo} onClick={g.undo} />
          <Act icon={Redo2} label={t('game.redo')} disabled={!g.canRedo} onClick={g.redo} />
          <Act icon={Lightbulb} label={t('game.hint')} disabled={!g.humanTurn || g.hinting} onClick={g.requestHint} />
          <Act icon={Handshake} label={t('game.offerDraw')} disabled={g.state.ply < 2} onClick={doDraw} />
          <Act icon={Flag} label={t('game.resign')} onClick={() => setDlg('resign')} />
        </div>
      )}

      <ResultModal open={showResult} onClose={() => setShowResult(false)} data={result} cfg={cfg}
        onRematch={() => rematch(false)} onReplay={replay} onNew={() => nav('/new')} onHome={() => nav('/')} />

      <ConfirmDialog open={dlg === 'resign'} danger title={t('game.resign')} message={t('game.resignAsk|Resign this game?')}
        onCancel={close} onConfirm={() => { close(); g.resign(); }} />
      <ConfirmDialog open={dlg === 'draw'} title={t('game.offerDraw')} message={t('game.drawAsk|Does the other player accept a draw?')}
        confirmLabel={t('game.accept|Accept')} cancelLabel={t('game.decline|Decline')} onCancel={close} onConfirm={() => { close(); g.drawByAgreement(); }} />
      <ConfirmDialog open={dlg === 'restart'} danger title={t('game.restart')} message={t('game.restartAsk|Restart and lose the current game?')}
        onCancel={close} onConfirm={() => rematch(false)} />
      <ConfirmDialog open={dlg === 'swap'} danger title={t('game.swap|Swap colors')} message={t('game.swapAsk|Swap colors and restart the game?')}
        onCancel={close} onConfirm={() => rematch(true)} />

      <Modal open={dlg === 'moves'} onClose={close} title={t('game.moves|Moves')}>
        <MoveList moves={g.tl.moves.slice(0, g.tl.cursor)} cursor={g.tl.cursor} />
      </Modal>

      <Modal open={dlg === 'menu'} onClose={close} title={t('game.menu|Game menu')}>
        <div>
          <button type="button" className="menu__item" onClick={() => { setFlip((f) => !f); close(); }}><RefreshCw size={18} aria-hidden="true" />{t('game.flip|Flip board')}</button>
          <button type="button" className="menu__item" onClick={() => setDlg('moves')}><ListOrdered size={18} aria-hidden="true" />{t('game.moves|Moves')}</button>
          <button type="button" className="menu__item" onClick={() => setDlg('swap')}><ArrowLeftRight size={18} aria-hidden="true" />{t('game.swap|Swap colors')}</button>
          <button type="button" className="menu__item" onClick={() => setDlg('restart')}><RotateCcw size={18} aria-hidden="true" />{t('game.restart')}</button>
          <button type="button" className="menu__item" onClick={async () => { close(); const r = await shareText({ title: t('app.name'), text: notation() }); if (r === 'copied') toast.success(t('common.copied')); }}><Share2 size={18} aria-hidden="true" />{t('game.share|Share game')}</button>
          <button type="button" className="menu__item" onClick={async () => { close(); if (await copyText(notation())) toast.success(t('common.copied')); }}><Copy size={18} aria-hidden="true" />{t('game.copyNotation|Copy notation')}</button>
          <button type="button" className="menu__item" onClick={() => nav('/')}><Home size={18} aria-hidden="true" />{t('nav.home')}</button>
        </div>
      </Modal>
    </div>
  );
}
