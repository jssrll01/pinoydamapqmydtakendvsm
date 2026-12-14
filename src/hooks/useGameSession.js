import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TIMER_PRESETS } from '../core/defaults.js';
import { getMoves, getStatus, timelineFromPaths, timelinePush, timelineSeek, currentState } from '../engine/game.js';
import { opposite } from '../engine/board.js';
import { requestMove } from '../engine/aiClient.js';
import { evaluate } from '../engine/ai.js';
import { playSfx, vibrate } from '../core/sound.js';
import { useSettings } from '../state/SettingsContext.jsx';

function undoIndex(tl, human, over) {
  if (over) return -1;
  let i = tl.cursor - 1;
  if (i < 0) return -1;
  if (human) {
    while (i > 0 && tl.states[i].turn !== human) i--;
    if (tl.states[i].turn !== human) return -1;
  }
  return i;
}
function redoIndex(tl, human, over) {
  if (over) return -1;
  const last = tl.states.length - 1;
  let j = tl.cursor + 1;
  if (j > last) return -1;
  if (human) while (j < last && tl.states[j].turn !== human) j++;
  return j;
}

export default function useGameSession({ cfg, paths, clocks, elapsed, onFinish, onSave }) {
  const { settings } = useSettings();
  const timer = TIMER_PRESETS.find((p) => p.id === cfg.timer) || TIMER_PRESETS[0];
  const timed = timer.base > 0;
  const [tl, setTl] = useState(() => timelineFromPaths(cfg.rules, { turn: cfg.first }, paths || []));
  const [outcome, setOutcome] = useState(null);
  const [hint, setHint] = useState(null);
  const [hinting, setHinting] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [clk, setClk] = useState(() => clocks || { red: timer.base * 1000, black: timer.base * 1000 });
  const [, setTick] = useState(0);
  const tlRef = useRef(tl);
  tlRef.current = tl;
  const clkRef = useRef(clk);
  clkRef.current = clk;
  const elapsedRef = useRef(elapsed || 0);
  const moveMsRef = useRef(0);
  const finished = useRef(false);
  const hintsUsed = useRef(0);
  const cbs = useRef({});
  cbs.current = { onFinish, onSave };

  const state = tl.states[tl.cursor];
  const moves = useMemo(() => getMoves(state), [state]);
  const baseStatus = useMemo(() => getStatus(state, moves), [state, moves]);
  const status = outcome || baseStatus;
  const over = status.over;
  const human = cfg.mode === 'pva' ? cfg.playerColor : null;
  const aiColor = human ? opposite(human) : null;
  const humanTurn = !over && (!aiColor || state.turn === human);

  const commit = useCallback((move) => {
    const cur = tlRef.current;
    const mover = cur.states[cur.cursor].turn;
    const next = timelinePush(cur, move);
    tlRef.current = next;
    setTl(next);
    setHint(null);
    moveMsRef.current = 0;
    if (timed) setClk((c) => ({ ...c, [mover]: c[mover] + timer.inc * 1000 }));
    playSfx(move.promote ? 'king' : move.captures.length ? 'capture' : 'move');
    vibrate(move.captures.length ? [10, 30, 10] : 8);
  }, [timed, timer.inc]);

  // AI turn
  useEffect(() => {
    if (!aiColor || over || state.turn !== aiColor) return undefined;
    let dead = false;
    setThinking(true);
    requestMove({ board: state.board, color: aiColor, rules: state.rules, level: cfg.level, minDelay: settings.aiDelay })
      .then((r) => { if (dead) return; setThinking(false); if (r && r.move) commit(r.move); })
      .catch(() => { if (dead) return; setThinking(false); const ms = getMoves(state); if (ms.length) commit(ms[0]); });
    return () => { dead = true; setThinking(false); };
  }, [state, over, aiColor, cfg.level, settings.aiDelay, commit]);

  // clocks + elapsed
  useEffect(() => {
    if (over) return undefined;
    let last = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      const dt = now - last;
      last = now;
      elapsedRef.current += dt;
      moveMsRef.current += dt;
      if (timed) {
        const turn = currentState(tlRef.current).turn;
        setClk((c) => ({ ...c, [turn]: Math.max(0, c[turn] - dt) }));
      } else if (cfg.moveClock) setTick((n) => n + 1);
    }, 250);
    return () => clearInterval(id);
  }, [over, timed, cfg.moveClock]);

  useEffect(() => {
    if (!timed || over) return;
    if (clk[state.turn] <= 0) setOutcome({ over: true, winner: opposite(state.turn), reason: 'timeout' });
  }, [clk, timed, over, state.turn]);

  // finish
  useEffect(() => {
    if (over && !finished.current) {
      finished.current = true;
      const w = status.winner;
      playSfx(!w ? 'draw' : cfg.mode === 'pva' && w !== human ? 'lose' : 'win');
      if (cbs.current.onFinish) cbs.current.onFinish({ status, tl: tlRef.current, elapsed: elapsedRef.current, hints: hintsUsed.current });
    }
  }, [over]); // eslint-disable-line react-hooks/exhaustive-deps

  // autosave after every move
  useEffect(() => {
    if (over || tl.cursor === 0 || !cbs.current.onSave) return;
    cbs.current.onSave({
      id: cfg.id, cfg, paths: tl.moves.slice(0, tl.cursor).map((m) => m.path),
      clocks: timed ? clkRef.current : null, elapsed: elapsedRef.current, savedAt: Date.now(),
    });
  }, [tl, over]); // eslint-disable-line react-hooks/exhaustive-deps

  const undo = useCallback(() => {
    const t0 = tlRef.current;
    const i = undoIndex(t0, human, over);
    if (i < 0) return;
    const n = timelineSeek(t0, i);
    tlRef.current = n; setTl(n); setHint(null);
  }, [human, over]);
  const redo = useCallback(() => {
    const t0 = tlRef.current;
    const j = redoIndex(t0, human, over);
    if (j < 0) return;
    const n = timelineSeek(t0, j);
    tlRef.current = n; setTl(n); setHint(null);
  }, [human, over]);

  const requestHint = useCallback(() => {
    if (!humanTurn || hinting) return;
    const st = currentState(tlRef.current);
    setHinting(true);
    hintsUsed.current += 1;
    requestMove({ board: st.board, color: st.turn, rules: st.rules, level: 'hard', opts: { timeMs: 700, depth: 5 } })
      .then((r) => { if (currentState(tlRef.current) === st && r && r.move) setHint(r.move); })
      .catch(() => {})
      .finally(() => setHinting(false));
  }, [humanTurn, hinting]);

  const resign = useCallback(() => {
    const loser = human || currentState(tlRef.current).turn;
    setOutcome({ over: true, winner: opposite(loser), reason: 'resign' });
  }, [human]);
  const drawByAgreement = useCallback(() => setOutcome({ over: true, winner: null, reason: 'agreement' }), []);
  const aiAcceptsDraw = useCallback(() => !!aiColor && evaluate(currentState(tlRef.current).board, aiColor) <= 30, [aiColor]);

  return {
    cfg, tl, state, moves, status, over, human, aiColor, humanTurn, thinking, hint, hinting, clk, timed,
    moveMs: moveMsRef.current, elapsed: elapsedRef.current,
    commit, undo, redo, canUndo: undoIndex(tl, human, over) >= 0, canRedo: redoIndex(tl, human, over) >= 0,
    requestHint, resign, drawByAgreement, aiAcceptsDraw,
  };
}
