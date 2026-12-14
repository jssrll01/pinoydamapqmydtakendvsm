import { chooseMove } from './ai.js';

self.onmessage = (e) => {
  const { id, board, color, rules, level, opts } = e.data || {};
  try {
    const res = chooseMove(board, color, rules, level, opts || {});
    self.postMessage({ id, ok: true, res });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String((err && err.message) || err) });
  }
};
