import { clone } from './utils.js';

const NS = 'pinoydama:';
export const SCHEMA_VERSION = 1;
const ALLOWED = /^(settings|profiles|stats:.+|progress:.+|history:.+|saved:.+)$/;

const mem = new Map();
const timers = new Map();
const pending = new Map();
let lsOk = null;

function ls() {
  if (lsOk === null) {
    try {
      const k = NS + '__t';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      lsOk = true;
    } catch { lsOk = false; }
  }
  return lsOk ? window.localStorage : null;
}
function rawGet(k) {
  const s = ls();
  try { return s ? s.getItem(NS + k) : mem.has(k) ? mem.get(k) : null; } catch { return mem.get(k) ?? null; }
}
function rawSet(k, v) {
  const s = ls();
  try { if (s) s.setItem(NS + k, v); else mem.set(k, v); return true; } catch { mem.set(k, v); return false; }
}
function rawDel(k) {
  const s = ls();
  try { if (s) s.removeItem(NS + k); } catch { /* ignore */ }
  mem.delete(k);
}
function rawKeys() {
  const s = ls();
  if (!s) return [...mem.keys()];
  const out = [];
  try {
    for (let i = 0; i < s.length; i++) {
      const k = s.key(i);
      if (k && k.startsWith(NS)) out.push(k.slice(NS.length));
    }
  } catch { /* ignore */ }
  return out;
}

// MIGRATIONS[n] upgrades stored data from schema n to n+1: (key, data) => data
const MIGRATIONS = {};
function migrate(key, from, data) {
  let d = data;
  for (let v = from; v < SCHEMA_VERSION; v++) {
    const fn = MIGRATIONS[v];
    if (fn) { try { d = fn(key, d); } catch { /* keep data */ } }
  }
  return d;
}

function get(key, fallback, sanitizeFn) {
  const dflt = () => (typeof fallback === 'function' ? fallback() : clone(fallback));
  const raw = rawGet(key);
  if (raw === null || raw === undefined) return dflt();
  try {
    const env = JSON.parse(raw);
    let data = env;
    if (env && typeof env === 'object' && !Array.isArray(env) && 'v' in env && 'd' in env) {
      data = env.v < SCHEMA_VERSION ? migrate(key, env.v, env.d) : env.d;
    }
    return sanitizeFn ? sanitizeFn(data) : data;
  } catch {
    try { rawSet('corrupt:' + key, String(raw).slice(0, 200000)); } catch { /* ignore */ }
    rawDel(key);
    return dflt();
  }
}

function set(key, value) {
  try { return rawSet(key, JSON.stringify({ v: SCHEMA_VERSION, d: value })); } catch { return false; }
}

function flushKey(key) {
  clearTimeout(timers.get(key));
  timers.delete(key);
  if (pending.has(key)) { const v = pending.get(key); pending.delete(key); set(key, v); }
}
function setDebounced(key, value, ms = 300) {
  pending.set(key, value);
  clearTimeout(timers.get(key));
  timers.set(key, setTimeout(() => flushKey(key), ms));
}
function flush() { [...pending.keys()].forEach(flushKey); }

function remove(key) {
  clearTimeout(timers.get(key));
  timers.delete(key);
  pending.delete(key);
  rawDel(key);
}

function repair() {
  let removed = 0;
  for (const k of rawKeys()) {
    if (k.startsWith('corrupt:')) continue;
    try { JSON.parse(rawGet(k)); } catch { remove(k); removed++; }
  }
  return removed;
}

function exportAll() {
  flush();
  const data = {};
  for (const k of rawKeys()) {
    if (!ALLOWED.test(k)) continue;
    try { const env = JSON.parse(rawGet(k)); data[k] = env && 'd' in env ? env.d : env; } catch { /* skip */ }
  }
  return JSON.stringify({ app: 'pinoy-dama', schema: SCHEMA_VERSION, exportedAt: new Date().toISOString(), data }, null, 2);
}

function importAll(text) {
  try {
    const obj = JSON.parse(text);
    if (!obj || obj.app !== 'pinoy-dama' || typeof obj.data !== 'object') return { ok: false, error: 'format' };
    let count = 0;
    for (const [k, v] of Object.entries(obj.data)) {
      if (ALLOWED.test(k)) { set(k, v); count++; }
    }
    return { ok: true, count };
  } catch { return { ok: false, error: 'parse' }; }
}

function clearAll() {
  timers.forEach((t) => clearTimeout(t));
  timers.clear(); pending.clear();
  rawKeys().forEach(rawDel);
}

export function initStorage() {
  const available = ls() !== null;
  const meta = get('meta', { schema: SCHEMA_VERSION, created: Date.now(), lastOpen: 0 });
  set('meta', { ...meta, schema: SCHEMA_VERSION, lastOpen: Date.now() });
  const f = () => flush();
  window.addEventListener('pagehide', f);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  return { available };
}

export const storage = { get, set, setDebounced, flush, remove, repair, exportAll, importAll, clearAll, keys: rawKeys };
