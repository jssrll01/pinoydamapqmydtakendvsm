import assert from 'node:assert/strict';
import { createGame, getMoves, play, getStatus, timelineFromPaths, movesToPaths } from '../src/engine/game.js';
import { boardFromSetup, countPieces, boardKey, sqName, parseSq } from '../src/engine/board.js';
import { getLegalMoves } from '../src/engine/moves.js';
import { mergeRules } from '../src/engine/rules.js';
import { chooseMove } from '../src/engine/ai.js';

let pass = 0, fail = 0;
function test(name, fn) {
  try { fn(); pass++; console.log('ok   ' + name); }
  catch (e) { fail++; console.log('FAIL ' + name + ' -> ' + e.message); }
}
const rules = mergeRules({});
const game = (setup, turn = 'red', r = {}) => createGame(r, { board: boardFromSetup(setup), turn });

test('notation round trip', () => { assert.equal(sqName(parseSq('c3')), 'c3'); assert.equal(sqName(parseSq('h8')), 'h8'); });

test('initial position: 12 v 12, 7 opening moves each', () => {
  const g = createGame({});
  const n = countPieces(g.board);
  assert.equal(n.red, 12); assert.equal(n.black, 12);
  assert.equal(getLegalMoves(g.board, 'red', rules).length, 7);
  assert.equal(getLegalMoves(g.board, 'black', rules).length, 7);
});

test('mandatory capture excludes quiet moves', () => {
  const g = game({ red: ['d4', 'a1'], black: ['e5'] });
  const m = getMoves(g);
  assert.equal(m.length, 1);
  assert.equal(m[0].captures.length, 1);
  assert.equal(sqName(m[0].to), 'f6');
});

test('multi-jump completes the full chain', () => {
  const g = game({ red: ['c3'], black: ['d4', 'f6'] });
  const m = getMoves(g);
  assert.equal(m.length, 1);
  assert.equal(m[0].captures.length, 2);
  assert.equal(sqName(m[0].to), 'g7');
  const after = play(g, m[0]);
  assert.equal(countPieces(after.board).black, 0);
});

test('promotion on far row', () => {
  const g = game({ red: ['a7'], black: ['h2'] });
  const m = getMoves(g).filter((x) => x.from === parseSq('a7'));
  assert.equal(m.length, 1);
  assert.equal(m[0].promote, true);
  assert.equal(play(g, m[0]).board[parseSq('b8')], 2);
});

test('flying Dama captures and may land on any empty square beyond', () => {
  const g = game({ redKings: ['a1'], black: ['d4'] });
  const m = getMoves(g);
  assert.equal(m.length, 4);
  assert.ok(m.every((x) => x.captures.length === 1));
});

test('Dama cannot jump a piece that has a piece right behind it', () => {
  const g = game({ redKings: ['a1'], black: ['c3', 'd4'] });
  const m = getMoves(g);
  assert.equal(m.length, 1);
  assert.equal(m[0].captures.length, 0);
});

test('no legal moves = loss (blocked)', () => {
  const g = game({ red: ['a1'], black: ['b2', 'c3'] });
  const s = getStatus(g);
  assert.equal(s.over, true); assert.equal(s.winner, 'black'); assert.equal(s.reason, 'no_moves');
});

test('no pieces = loss', () => {
  const g = game({ black: ['d4'] });
  const s = getStatus(g);
  assert.equal(s.reason, 'no_pieces'); assert.equal(s.winner, 'black');
});

test('draw by move limit', () => {
  const g = { ...createGame({}), noProgress: 80 };
  const s = getStatus(g);
  assert.equal(s.over, true); assert.equal(s.winner, null); assert.equal(s.reason, 'move_limit');
});

test('majority capture rule filters shorter chains', () => {
  const g = game({ red: ['c3', 'g3'], black: ['d4', 'f6', 'f4'] }, 'red', { majorityCapture: true });
  const m = getMoves(g);
  const max = Math.max(...m.map((x) => x.captures.length));
  assert.ok(m.every((x) => x.captures.length === max));
});

test('random games stay legal and replay identically', () => {
  for (let n = 0; n < 25; n++) {
    let g = createGame({});
    const played = [];
    let total = 24;
    for (let i = 0; i < 300; i++) {
      const moves = getMoves(g);
      if (!moves.length || getStatus(g, moves).over) break;
      const m = moves[Math.floor(Math.random() * moves.length)];
      g = play(g, m); played.push(m);
      const c = countPieces(g.board);
      assert.ok(c.red + c.black <= total); total = c.red + c.black;
    }
    const tl = timelineFromPaths({}, {}, movesToPaths(played));
    assert.equal(tl.moves.length, played.length);
    assert.equal(boardKey(tl.states[tl.cursor].board, tl.states[tl.cursor].turn), boardKey(g.board, g.turn));
  }
});

test('AI levels return legal moves', () => {
  const g = createGame({});
  for (const lv of ['beginner', 'easy', 'medium', 'hard', 'expert']) {
    const r = chooseMove(g.board, 'red', g.rules, lv, { timeMs: 250, depth: lv === 'hard' ? 4 : undefined });
    assert.ok(r && r.move, lv);
    assert.ok(getMoves(g).some((m) => m.path.join() === r.move.path.join()), lv + ' legal');
  }
});

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exitCode = fail ? 1 : 0;
