import { RULES_DEFAULT } from './rules.js';
import { SIZE, idx, rowOf, colOf, inBounds, sign, isKing, forwardDr, promoRow, RK, BK, sqName } from './board.js';

const DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const forwardDirs = (color) => { const f = forwardDr(color); return [[f, -1], [f, 1]]; };

// Full capture chains for one piece. Captured pieces stay on the work board as blockers
// until the chain ends (so nothing is jumped twice and nothing is removed early).
function captureChains(board, from, color, rules) {
  const s = sign(color);
  const startKing = isKing(board[from]);
  const work = board.slice();
  work[from] = 0;
  const out = [];

  const walk = (pos, king, path, caps) => {
    let extended = false;
    const dirs = king || rules.backwardCapture ? DIRS : forwardDirs(color);
    const r0 = rowOf(pos), c0 = colOf(pos);
    for (const [dr, dc] of dirs) {
      if (king && rules.flyingKing) {
        let r = r0 + dr, c = c0 + dc;
        while (inBounds(r, c) && work[idx(r, c)] === 0) { r += dr; c += dc; }
        if (!inBounds(r, c)) continue;
        const t = idx(r, c);
        if (work[t] * s >= 0 || caps.includes(t)) continue;
        let lr = r + dr, lc = c + dc;
        while (inBounds(lr, lc) && work[idx(lr, lc)] === 0) {
          extended = true;
          const l = idx(lr, lc);
          walk(l, true, [...path, l], [...caps, t]);
          lr += dr; lc += dc;
        }
      } else {
        const r = r0 + dr, c = c0 + dc, lr = r + dr, lc = c + dc;
        if (!inBounds(lr, lc)) continue;
        const t = idx(r, c), l = idx(lr, lc);
        if (work[t] * s >= 0 || caps.includes(t) || work[l] !== 0) continue;
        extended = true;
        const nk = king || (rules.promoteMidChain && lr === promoRow(color));
        walk(l, nk, [...path, l], [...caps, t]);
      }
    }
    if (!extended && caps.length) {
      out.push({
        from, to: pos, path, captures: caps,
        promote: !startKing && (king || rowOf(pos) === promoRow(color)),
      });
    }
  };

  walk(from, startKing, [from], []);
  return out;
}

function simpleMoves(board, from, color, rules) {
  const king = isKing(board[from]);
  const dirs = king ? DIRS : forwardDirs(color);
  const out = [];
  for (const [dr, dc] of dirs) {
    let r = rowOf(from) + dr, c = colOf(from) + dc;
    while (inBounds(r, c) && board[idx(r, c)] === 0) {
      const to = idx(r, c);
      out.push({ from, to, path: [from, to], captures: [], promote: !king && r === promoRow(color) });
      if (!(king && rules.flyingKing)) break;
      r += dr; c += dc;
    }
  }
  return out;
}

export function getLegalMoves(board, color, rules = RULES_DEFAULT) {
  const s = sign(color);
  let caps = [];
  for (let i = 0; i < 64; i++) {
    if (board[i] * s > 0) {
      const ch = captureChains(board, i, color, rules);
      for (const m of ch) caps.push(m);
    }
  }
  if (caps.length) {
    if (rules.majorityCapture) {
      let max = 0;
      for (const m of caps) if (m.captures.length > max) max = m.captures.length;
      caps = caps.filter((m) => m.captures.length === max);
    }
    if (rules.mandatoryCapture) return caps;
  }
  const simple = [];
  for (let i = 0; i < 64; i++) {
    if (board[i] * s > 0) for (const m of simpleMoves(board, i, color, rules)) simple.push(m);
  }
  return caps.concat(simple);
}

export function applyToBoard(board, move) {
  const b = board.slice();
  const v = b[move.from];
  b[move.from] = 0;
  for (const c of move.captures) b[c] = 0;
  b[move.to] = move.promote ? (v > 0 ? RK : BK) : v;
  return b;
}

export const moveKey = (m) => m.path.join('-') + (m.captures.length ? 'x' + m.captures.join('.') : '');

export function moveNotation(m) {
  const sep = m.captures.length ? 'x' : '-';
  return sqName(m.path[0]) + sep + m.path.slice(1).map(sqName).join(sep) + (m.promote ? '=D' : '');
}

// Step-by-step input helpers (multi-jump selection by tapping each landing square)
export function movesWithPrefix(moves, prefix) {
  return moves.filter((m) => prefix.every((p, i) => m.path[i] === p));
}
export function nextSquares(moves, prefix) {
  const set = new Set();
  for (const m of movesWithPrefix(moves, prefix)) if (m.path.length > prefix.length) set.add(m.path[prefix.length]);
  return [...set];
}
export function resolveMove(moves, path) {
  return moves.find((m) => m.path.length === path.length && m.path.every((p, i) => p === path[i])) || null;
}
export function movesBetween(moves, from, to) {
  return moves.filter((m) => m.from === from && m.to === to);
}
export function movablePieces(moves) {
  return [...new Set(moves.map((m) => m.from))];
}
export { SIZE };
