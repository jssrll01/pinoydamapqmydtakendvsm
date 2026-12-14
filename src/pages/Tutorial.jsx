import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Check, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import Gate from '../components/ui/Gate.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Board from '../components/game/Board.jsx';
import useT from '../state/useT.js';
import { useSettings } from '../state/SettingsContext.jsx';
import { useProfile } from '../state/ProfileContext.jsx';
import { useToast } from '../state/ToastContext.jsx';
import useProgression from '../hooks/useProgression.js';
import { createGame, getMoves, play } from '../engine/game.js';
import { boardFromSetup, createInitialBoard } from '../engine/board.js';
import { LESSONS, XP_LESSON, goalMet } from '../core/lessons.js';
import { playSfx, vibrate } from '../core/sound.js';

export default function Tutorial() {
  return <Gate variant="board"><TutorialInner /></Gate>;
}

function TutorialInner() {
  const nav = useNavigate();
  const toast = useToast();
  const t = useT();
  const { progress } = useProfile();
  const first = LESSONS.findIndex((l) => !progress.lessons[l.id]);
  const [i, setI] = useState(first < 0 ? 0 : first);
  return (
    <div className="stack">
      <div className="dots" aria-label={t('nav.tutorial')}>
        {LESSONS.map((l, k) => <span key={l.id} className={'dotp' + (k === i ? ' is-on' : progress.lessons[l.id] ? ' is-done' : '')} />)}
      </div>
      <Lesson key={LESSONS[i].id} lesson={LESSONS[i]} index={i} total={LESSONS.length}
        onPrev={i > 0 ? () => setI(i - 1) : null}
        onNext={() => { if (i + 1 < LESSONS.length) setI(i + 1); else { toast.success(t('tut.finished|Tutorial complete')); nav('/'); } }} />
    </div>
  );
}

function Lesson({ lesson, index, total, onPrev, onNext }) {
  const t = useT();
  const toast = useToast();
  const { settings } = useSettings();
  const { award } = useProgression();
  const info = lesson.goal.type === 'info';
  const mk = () => createGame({}, { board: lesson.setup ? boardFromSetup(lesson.setup) : createInitialBoard(3), turn: 'red' });
  const [g, setG] = useState(mk);
  const [phase, setPhase] = useState(info ? 'ok' : 'play');
  const moves = useMemo(() => getMoves(g), [g]);
  const hint = useMemo(() => (info || lesson.goal.type === 'any' ? null : moves.find((m) => goalMet(lesson.goal, m)) || null), [moves, info, lesson]);
  const bs = useMemo(() => ({ ...settings, showLegalMoves: true, highlightForced: true, confirmMoves: false }), [settings]);
  const hop = settings.animationLevel === 'off' ? 0 : 200 / settings.animationSpeed;
  const Ic = lesson.icon;
  const last = index + 1 === total;

  const complete = () => { if (award({ lesson: lesson.id, xp: XP_LESSON })) toast.success('+' + XP_LESSON + ' XP'); };
  const onMove = (m) => {
    const ok = goalMet(lesson.goal, m);
    setG(play(g, m));
    if (ok) { setPhase('ok'); playSfx('win'); complete(); }
    else { setPhase('bad'); playSfx('error'); setTimeout(() => { setG(mk()); setPhase('play'); }, 1100); }
  };
  const retry = () => { setG(mk()); setPhase(info ? 'ok' : 'play'); };

  return (
    <div className="stack">
      <PageHeader eyebrow={t('nav.tutorial') + ' ' + (index + 1) + ' / ' + total} title={lesson.title} back />
      <div className="mini-board">
        <Board board={g.board} ply={g.ply} lastMove={g.lastMove} moves={phase === 'play' ? moves : []} interactive={phase === 'play'}
          turn="red" settings={bs} hint={phase === 'play' ? hint : null} hop={hop} onMove={onMove}
          onInvalid={() => { toast.warning(t('game.mustCapture')); playSfx('error'); vibrate(30); }} />
      </div>
      <div className={'lesson__msg' + (phase === 'ok' && !info ? ' is-ok' : phase === 'bad' ? ' is-bad' : '')}>
        {phase === 'ok' && !info ? <Check size={22} aria-hidden="true" /> : phase === 'bad' ? <AlertTriangle size={22} aria-hidden="true" /> : <Ic size={22} aria-hidden="true" />}
        <div>
          {phase === 'play' || info ? <><p>{lesson.body}</p><p style={{ marginTop: 8 }}><strong>{lesson.task}</strong></p></> : null}
          {phase === 'ok' && !info ? <p><strong>{lesson.ok}</strong></p> : null}
          {phase === 'bad' ? <p><strong>{lesson.bad}</strong></p> : null}
        </div>
      </div>
      <div className="grid3">
        <Button icon={ChevronLeft} disabled={!onPrev} onClick={onPrev || undefined}>{t('common.back')}</Button>
        <Button icon={RotateCcw} onClick={retry}>{t('common.reset')}</Button>
        <Button variant="primary" iconRight={ChevronRight} disabled={phase !== 'ok'} onClick={() => { if (info) complete(); onNext(); }}>{last ? t('common.done') : t('common.next')}</Button>
      </div>
    </div>
  );
}
