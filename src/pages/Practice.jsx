import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronRight, Lightbulb, RotateCcw } from 'lucide-react';
import Gate from '../components/ui/Gate.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import Board from '../components/game/Board.jsx';
import useT from '../state/useT.js';
import { useSettings } from '../state/SettingsContext.jsx';
import { useProfile } from '../state/ProfileContext.jsx';
import { useToast } from '../state/ToastContext.jsx';
import useProgression from '../hooks/useProgression.js';
import { createGame, getMoves, play } from '../engine/game.js';
import { boardFromSetup } from '../engine/board.js';
import { PUZZLES, XP_PUZZLE, puzzleGoalMet } from '../core/puzzles.js';
import { playSfx, vibrate } from '../core/sound.js';

export default function Practice() {
  return <Gate variant="list"><PracticeInner /></Gate>;
}

function PracticeInner() {
  const t = useT();
  const { progress } = useProfile();
  const [sel, setSel] = useState(null);
  const done = PUZZLES.filter((p) => progress.puzzles[p.id]).length;
  if (sel !== null) {
    const i = sel;
    return <PuzzleView key={PUZZLES[i].id} puzzle={PUZZLES[i]} index={i} onExit={() => setSel(null)} onNext={i + 1 < PUZZLES.length ? () => setSel(i + 1) : null} />;
  }
  return (
    <div className="stack stagger">
      <PageHeader title={t('prac.title|Practice')} subtitle={t('prac.sub|Solve tactical positions')} back />
      <div className="card stack" style={{ gap: 8 }}>
        <div className="flex between"><strong>{t('prac.solved|Solved')}</strong><span className="num muted">{done} / {PUZZLES.length}</span></div>
        <ProgressBar value={(done / PUZZLES.length) * 100} label={t('prac.solved|Solved')} />
      </div>
      <div className="pzgrid">
        {PUZZLES.map((p, i) => (
          <button key={p.id} type="button" className={'pzbtn' + (progress.puzzles[p.id] ? ' is-done' : '')} onClick={() => setSel(i)}>
            <span className="pzbtn__n">{t('prac.puzzle|Puzzle')} {i + 1}</span>
            <strong>{p.title}</strong>
            {progress.puzzles[p.id] ? <span className="chip chip--success" style={{ width: 'fit-content' }}><Check size={13} aria-hidden="true" />{t('prac.done|Solved')}</span> : null}
          </button>
        ))}
      </div>
    </div>
  );
}

function PuzzleView({ puzzle, index, onExit, onNext }) {
  const t = useT();
  const toast = useToast();
  const { settings } = useSettings();
  const { award } = useProgression();
  const mk = useCallback(() => createGame({}, { board: boardFromSetup(puzzle.setup), turn: 'red' }), [puzzle]);
  const [g, setG] = useState(mk);
  const [phase, setPhase] = useState('play');
  const [hint, setHint] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const moves = useMemo(() => getMoves(g), [g]);
  const bs = useMemo(() => ({ ...settings, showLegalMoves: true, highlightForced: true, confirmMoves: false }), [settings]);
  const hop = settings.animationLevel === 'off' ? 0 : 200 / settings.animationSpeed;

  const onMove = (m) => {
    setHint(null);
    const ok = puzzleGoalMet(puzzle.goal, m);
    setG(play(g, m));
    if (ok) {
      setPhase('ok');
      playSfx('win');
      if (award({ puzzle: puzzle.id, xp: XP_PUZZLE })) toast.success('+' + XP_PUZZLE + ' XP');
    } else {
      setPhase('bad');
      playSfx('error');
      timer.current = setTimeout(() => { setG(mk()); setPhase('play'); }, 1100);
    }
  };
  const reset = () => { clearTimeout(timer.current); setG(mk()); setPhase('play'); setHint(null); };

  return (
    <div className="stack">
      <PageHeader eyebrow={t('prac.puzzle|Puzzle') + ' ' + (index + 1) + ' / ' + PUZZLES.length} title={puzzle.title} subtitle={puzzle.task} />
      <div className="mini-board">
        <Board board={g.board} ply={g.ply} lastMove={g.lastMove} moves={phase === 'play' ? moves : []} interactive={phase === 'play'}
          turn="red" settings={bs} hint={hint} hop={hop} onMove={onMove}
          onInvalid={() => { toast.warning(t('game.mustCapture')); playSfx('error'); vibrate(30); }} />
      </div>
      {phase === 'ok' ? <div className="lesson__msg is-ok"><Check size={22} aria-hidden="true" /><div><strong>{t('prac.correct|Correct')}</strong><p className="muted">{t('prac.correctHint|That is the winning idea.')}</p></div></div> : null}
      {phase === 'bad' ? <div className="lesson__msg is-bad"><RotateCcw size={22} aria-hidden="true" /><div><strong>{t('prac.wrong|Not quite')}</strong><p className="muted">{t('prac.wrongHint|Resetting the position. Try another move.')}</p></div></div> : null}
      <div className="grid2">
        <Button icon={Lightbulb} disabled={phase !== 'play'} onClick={() => setHint(moves.find((m) => puzzleGoalMet(puzzle.goal, m)) || null)}>{t('game.hint')}</Button>
        <Button icon={RotateCcw} onClick={reset}>{t('common.reset')}</Button>
      </div>
      <div className="grid2">
        <Button variant="ghost" onClick={onExit}>{t('prac.all|All puzzles')}</Button>
        {onNext ? <Button variant="primary" iconRight={ChevronRight} disabled={phase !== 'ok'} onClick={onNext}>{t('common.next')}</Button> : <span />}
      </div>
    </div>
  );
}
