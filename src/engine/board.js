// Board: 64-cell array. 0 empty, 1 red man, 2 red Dama, -1 black man, -2 black Dama.
// Row 0 is the top (black side). Red starts at the bottom and moves toward row 0.
export const SIZE = 8;
export const RM = 1, RK = 2, BM = -1, BK = -2;
export const idx = (r, c) => r * SIZE + c;
export const rowOf = (i) => i >> 3;
export const colOf = (i) => i & 7;
export const isDark = (r, c) => ((r + c) & 1) === 1;
export const inBounds = (r, c) => r >= 0 && r < SIZE && c >= 0 && c < SIZE;
export const colorOf = (v) => (v > 0 ? 'red' : v < 0 ? 'black' : null);
export const sign = (color) => (color === 'red' ? 1 : -1);
export const opposite = (c) => (c === 'red' ? 'black' : 'red');
export const isKing = (v) => v === RK || v === BK;
export const forwardDr = (color) => (color === 'red' ? -1 : 1);
export const promoRow = (color) => (color === 'red' ? 0 : SIZE - 1);

export function sqName(i) {
  return 'abcdefgh'[colOf(i)] + (SIZE - rowOf(i));
}
export function parseSq(s) {
  const m = /^([a-h])([1-8])$/i.exec(String(s).trim());
  if (!m) return -1;
  return idx(SIZE - Number(m[2]), m[1].toLowerCase().charCodeAt(0) - 97);
}

export function createInitialBoard(rows = 3) {
  const b = new Array(64).fill(0);
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (!isDark(r, c)) continue;
      if (r < rows) b[idx(r, c)] = BM;
      else if (r >= SIZE - rows) b[idx(r, c)] = RM;
    }
  }
  return b;
}

// setup = { red:['c3'], redKings:['a1'], black:['d4'], blackKings:[] } using algebraic squares
export function boardFromSetup(setup) {
  const b = new Array(64).fill(0);
  const put = (list, v) => (list || []).forEach((n) => {
    const i = parseSq(n);
    if (i >= 0 && isDark(rowOf(i), colOf(i))) b[i] = v;
  });
  put(setup.red, RM); put(setup.redKings, RK); put(setup.black, BM); put(setup.blackKings, BK);
  return b;
}

export function countPieces(board) {
  const n = { red: 0, black: 0, redKings: 0, blackKings: 0 };
  for (let i = 0; i < 64; i++) {
    const v = board[i];
    if (v === RM) n.red++;
    else if (v === RK) { n.red++; n.redKings++; }
    else if (v === BM) n.black++;
    else if (v === BK) { n.black++; n.blackKings++; }
  }
  return n;
}

export function boardKey(board, turn) {
  let s = turn === 'red' ? 'r' : 'b';
  for (let i = 0; i < 64; i++) s += String.fromCharCode(50 + board[i]);
  return s;
}
