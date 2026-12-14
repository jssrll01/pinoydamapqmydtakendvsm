import { chooseMove } from './ai.js';

let worker = null;
let failed = false;
let seq = 0;
const pending = new Map();

function runLocal(job, resolve, reject) {
  setTimeout(() => {
    try { resolve(chooseMove(job.board, job.color, job.rules, job.level, job.opts)); }
    catch (e) { reject(e); }
  }, 30);
}

function ensure() {
  if (worker || failed) return worker;
  try {
    worker = new Worker(new URL('./ai.worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = (e) => {
      const { id, ok, res, error } = e.data || {};
      const p = pending.get(id);
      if (!p) return;
      pending.delete(id);
      if (ok) p.resolve(res); else runLocal(p.job, p.resolve, p.reject);
      if (!ok) console.warn('[ai]', error);
    };
    worker.onerror = () => {
      failed = true;
      worker = null;
      const jobs = [...pending.values()];
      pending.clear();
      jobs.forEach((p) => runLocal(p.job, p.resolve, p.reject));
    };
  } catch {
    failed = true;
    worker = null;
  }
  return worker;
}

// Returns a promise of { move, score, depth, nodes }. minDelay adds an artificial "thinking" delay (ms).
export function requestMove({ board, color, rules, level, opts = {}, minDelay = 0 }) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const job = { board, color, rules, level, opts };
    const finish = (res) => setTimeout(() => resolve(res), Math.max(0, minDelay - (Date.now() - started)));
    const id = ++seq;
    const w = ensure();
    if (!w) return runLocal(job, finish, reject);
    pending.set(id, { job, resolve: finish, reject, id });
    try { w.postMessage({ id, ...job }); }
    catch { pending.delete(id); runLocal(job, finish, reject); }
  });
}

// Ignore results of in-flight requests (callers should also guard with their own token)
export function cancelAI() {
  pending.clear();
  if (worker) { try { worker.terminate(); } catch { /* ignore */ } worker = null; }
}
