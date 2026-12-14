export const clamp = (n, a, b) => Math.min(b, Math.max(a, Number.isFinite(n) ? n : a));
export const uid = (p = 'id') => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const clone = (v) => (typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v)));
export const pct = (a, b) => (b > 0 ? Math.round((a / b) * 100) : 0);

export function debounce(fn, ms) {
  let t;
  const d = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  d.cancel = () => clearTimeout(t);
  return d;
}

// Fill missing keys / fix wrong types against a defaults object. Empty-object defaults are free-form maps.
export function sanitize(def, val) {
  if (Array.isArray(def)) return Array.isArray(val) ? val : [...def];
  if (def && typeof def === 'object') {
    if (!val || typeof val !== 'object' || Array.isArray(val)) return clone(def);
    const keys = Object.keys(def);
    if (!keys.length) return { ...val };
    const out = {};
    for (const k of keys) out[k] = sanitize(def[k], val[k]);
    return out;
  }
  if (typeof val === typeof def && (typeof def !== 'number' || Number.isFinite(val))) return val;
  return def;
}

export const cleanName = (s, fb = 'Player') => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, 20) || fb;

export function fmtClock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
export function fmtDuration(ms) {
  const s = Math.round(ms / 1000);
  if (s < 60) return s + 's';
  const m = Math.floor(s / 60);
  if (m < 60) return m + 'm ' + (s % 60) + 's';
  return Math.floor(m / 60) + 'h ' + (m % 60) + 'm';
}
export function fmtDate(ts, lang = 'en') {
  try {
    return new Date(ts).toLocaleDateString(lang === 'tl' ? 'fil-PH' : 'en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch { return ''; }
}
export const todayKey = (d = new Date()) =>
  d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch { return false; }
  }
}
export async function shareText({ title, text }) {
  try {
    if (navigator.share) { await navigator.share({ title, text }); return 'shared'; }
  } catch (e) {
    if (e && e.name === 'AbortError') return 'cancelled';
  }
  return (await copyText(text)) ? 'copied' : 'failed';
}
export function downloadFile(name, text, type = 'application/json') {
  try {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch { return false; }
}
