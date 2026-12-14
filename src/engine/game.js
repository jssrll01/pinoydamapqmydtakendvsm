import { mergeRules } from './rules.js';
import { createInitialBoard, boardKey, countPieces, opposite } from './board.js';
import { getLegalMoves, applyToBoard, resolveMove, moveNotation } from './moves.js';

export function createGame(rulesIn, opts = {}) {
  const rules = mergeRules(rulesIn);
  const board = opts.board ? opts.board.slice() : createInitialBoard(rules.rowsPerSide);
  const turn = opts.turn || rules.firstMover;
  return {
    rules, board, turn, ply: 0, noProgress: 0,
    keys: { [boardKey(board, turn)]: 1 },
    captures: { red: 0, black: 0 },
    damas: { red: 0, black: 0 },
    lastMove: null,
  };
}

export const getMoves = (state) => getLegalMoves(state.board, state.turn, state.rules);

export function play(state, move) {
  const piece = state.board[move.from];
  const board = applyToBoard(state.board, move);
  const mover = state.turn;
  const turn = opposite(mover);
  const progress = move.captures.length > 0 || Math.abs(piece) === 1 ? 0 : state.noProgress + 1;
  const keys = { ...state.keys };
  const k = boardKey(board, turn);
  keys[k] = (keys[k] || 0) + 1;
  return {
    ...state, board, turn, ply: state.ply + 1, noProgress: progress, keys,
    captures: { ...state.captures, [mover]: state.captures[mover] + move.captures.length },
    damas: { ...state.damas, [mover]: state.damas[mover] + (move.promote ? 1 : 0) },
    lastMove: move,
  };
}

export function getStatus(state, movesIn) {
  const moves = movesIn || getMoves(state);
  if (!moves.length) {
    const n = countPieces(state.board);
    const mine = state.turn === 'red' ? n.red : n.black;
    return { over: true, winner: opposite(state.turn), reason: mine === 0 ? 'no_pieces' : 'no_moves' };
  }
  if ((state.keys[boardKey(state.board, state.turn)] || 0) >= state.rules.repetitionLimit) {
    return { over: true, winner: null, reason: 'repetition' };
  }
  if (state.noProgress >= state.rules.drawMoveLimit * 2) {
    return { over: true, winner: null, reason: 'move_limit' };
  }
  return { over: false, winner: null, reason: null };
}

// ---- Timeline (undo / redo / replay) ----
export const newTimeline = (state) => ({ states: [state], moves: [], cursor: 0 });

export function timelinePush(tl, move) {
  const next = play(tl.states[tl.cursor], move);
  return {
    states: [...tl.states.slice(0, tl.cursor + 1), next],
    moves: [...tl.moves.slice(0, tl.cursor), move],
    cursor: tl.cursor + 1,
  };
}
export const timelineSeek = (tl, i) => ({ ...tl, cursor: Math.max(0, Math.min(tl.states.length - 1, i)) });
export const canUndo = (tl) => tl.cursor > 0;
export const canRedo = (tl) => tl.cursor < tl.states.length - 1;
export const currentState = (tl) => tl.states[tl.cursor];

// Rebuild a game from stored move paths. Stops at the first illegal move (corruption-safe).
export function replayPaths(rulesIn, opts, paths) {
  let st = createGame(rulesIn, opts);
  const states = [st], moves = [];
  for (const p of paths || []) {
    if (!Array.isArray(p)) break;
    const m = resolveMove(getMoves(st), p);
    if (!m) break;
    st = play(st, m);
    states.push(st); moves.push(m);
  }
  return { states, moves, complete: moves.length === (paths || []).length };
}
export function timelineFromPaths(rulesIn, opts, paths) {
  const r = replayPaths(rulesIn, opts, paths);
  return { states: r.states, moves: r.moves, cursor: r.states.length - 1 };
}
export const movesToPaths = (moves) => moves.map((m) => m.path);

// ---- Notation ----
export function movePairs(moves) {
  const rows = [];
  moves.forEach((m, i) => {
    const text = moveNotation(m);
    if (i % 2 === 0) rows.push({ no: rows.length + 1, a: text, b: '', ai: i, bi: -1 });
    else { rows[rows.length - 1].b = text; rows[rows.length - 1].bi = i; }
  });
  return rows;
}

export function gameToText(meta, moves) {
  const lines = [];
  lines.push('[Game "Pinoy Dama"]');
  if (meta.red) lines.push('[Red "' + meta.red + '"]');
  if (meta.black) lines.push('[Black "' + meta.black + '"]');
  if (meta.date) lines.push('[Date "' + meta.date + '"]');
  if (meta.result) lines.push('[Result "' + meta.result + '"]');
  lines.push('');
  const rows = movePairs(moves);
  lines.push(rows.map((r) => r.no + '. ' + r.a + (r.b ? ' ' + r.b : '')).join(' '));
  return lines.join('\n');
}
