import { getLegalMoves, applyToBoard, moveKey } from './moves.js';
import { rowOf, colOf, isKing, opposite } from './board.js';

export const AI_ORDER = ['beginner', 'easy', 'medium', 'hard', 'expert'];

export const AI_LEVELS = {
  beginner: { id: 'beginner', rating: 400 },
  easy: { id: 'easy', rating: 800 },
  medium: { id: 'medium', rating: 1200, depth: 3 },
  hard: { id: 'hard', rating: 1600, depth: 6, maxMs: 4000 },
  expert: { id: 'expert', rating: 2000, depth: 18, maxMs: 2500 },
};

export const AI_OPPONENTS = {
  beginner: { id: 'beginner', name: 'Aling Nena', avatar: 'leaf' },
  easy: { id: 'easy', name: 'Mang Tonyo', avatar: 'sun' },
  medium: { id: 'medium', name: 'Kuya Rico', avatar: 'compass' },
  hard: { id: 'hard', name: 'Ate Liza', avatar: 'shield' },
  expert: { id: 'expert', name: 'Master Dama', avatar: 'crown' },
};

const MATE = 100000;
const W = { man: 100, king: 320, adv: 3, center: 6, back: 10, edge: 2, kingCenter: 4 };

export function evaluate(board, color) {
  let score = 0;
  for (let i = 0; i < 64; i++) {
    const v = board[i];
    if (!v) continue;
    const r = rowOf(i), c = colOf(i), side = v > 0 ? 1 : -1;
    let s;
    if (isKing(v)) {
      s = W.king + (3 - Math.abs(r - 3.5) + 3 - Math.abs(c - 3.5)) * W.kingCenter * 0.5;
    } else {
      const adv = v > 0 ? 7 - r : r;
      s = W.man + adv * W.adv;
      if ((v > 0 && r === 7) || (v < 0 && r === 0)) s += W.back;
      if (c >= 2 && c <= 5 && r >= 2 && r <= 5) s += W.center;
      if (c === 0 || c === 7) s += W.edge;
    }
    score += side * s;
  }
  return color === 'red' ? score : -score;
}

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function shuffle(a) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
function order(moves, pv) {
  return moves
    .map((m) => ({ m, s: (pv && moveKey(m) === pv ? 1000 : 0) + m.captures.length * 10 + (m.promote ? 5 : 0) }))
    .sort((a, b) => b.s - a.s)
    .map((x) => x.m);
}

function search(board, color, depth, alpha, beta, ply, ctx) {
  ctx.nodes++;
  if ((ctx.nodes & 511) === 0 && ctx.deadline && Date.now() > ctx.deadline) throw ctx.abort;
  const moves = getLegalMoves(board, color, ctx.rules);
  if (!moves.length) return -MATE + ply;
  if (depth <= 0 && !(moves[0].captures.length > 0 && ply < ctx.maxPly)) return evaluate(board, color);
  let best = -Infinity;
  for (const m of order(moves)) {
    const v = -search(applyToBoard(board, m), opposite(color), depth - 1, -beta, -alpha, ply + 1, ctx);
    if (v > best) { best = v; if (v > alpha) alpha = v; }
    if (alpha >= beta) break;
  }
  return best;
}

function rootSearch(board, color, moves, depth, ctx, full) {
  let alpha = -Infinity;
  let best = moves[0], bestScore = -Infinity;
  const scored = [];
  for (const m of moves) {
    const nb = applyToBoard(board, m);
    const v = full
      ? -search(nb, opposite(color), depth - 1, -Infinity, Infinity, 1, ctx)
      : -search(nb, opposite(color), depth - 1, -Infinity, -alpha, 1, ctx);
    scored.push({ m, v });
    if (v > bestScore) { bestScore = v; best = m; }
    if (v > alpha) alpha = v;
  }
  return { best, score: bestScore, scored };
}

export function chooseMove(board, color, rules, level = 'medium', opts = {}) {
  const moves = getLegalMoves(board, color, rules);
  if (!moves.length) return null;
  if (moves.length === 1) return { move: moves[0], score: 0, depth: 0, nodes: 0 };

  if (level === 'beginner') return { move: pick(moves), score: 0, depth: 0, nodes: 0 };
  if (level === 'easy') {
    let max = 0;
    for (const m of moves) if (m.captures.length > max) max = m.captures.length;
    const pool = moves.filter((m) => m.captures.length === max);
    const promo = pool.filter((m) => m.promote);
    return { move: pick(promo.length ? promo : pool), score: 0, depth: 1, nodes: 0 };
  }

  const lv = AI_LEVELS[level] || AI_LEVELS.medium;
  const abort = { timeout: true };
  const ctx = { rules, nodes: 0, deadline: 0, abort, maxPly: 0 };
  const maxDepth = opts.depth || lv.depth;

  if (level === 'medium') {
    ctx.maxPly = maxDepth + 4;
    const r = rootSearch(board, color, shuffle(moves), maxDepth, ctx, true);
    const pool = r.scored.filter((x) => x.v >= r.score - 6).map((x) => x.m);
    return { move: pick(pool), score: r.score, depth: maxDepth, nodes: ctx.nodes };
  }

  ctx.deadline = Date.now() + (opts.timeMs || lv.maxMs);
  let result = null, pv = null;
  for (let d = 1; d <= maxDepth; d++) {
    ctx.maxPly = d + 6;
    try {
      const r = rootSearch(board, color, order(shuffle(moves), pv), d, ctx, false);
      result = { move: r.best, score: r.score, depth: d, nodes: ctx.nodes };
      pv = moveKey(r.best);
    } catch (e) {
      if (e !== abort) throw e;
      break;
    }
    if (Math.abs(result.score) > MATE - 100) break;
  }
  return result || { move: moves[0], score: 0, depth: 0, nodes: ctx.nodes };
}
