// Deterrents only (a browser cannot truly prevent inspection). Inputs stay usable.
export function initProtection() {
  const cap = { capture: true };
  const isField = (t) => t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA');

  document.addEventListener('contextmenu', (e) => e.preventDefault(), cap);

  document.addEventListener('keydown', (e) => {
    const k = e.key || '';
    const ctrl = e.ctrlKey || e.metaKey;
    const low = k.toLowerCase();
    const blocked =
      /^F([1-9]|1[0-2])$/.test(k) ||
      (ctrl && e.shiftKey && ['i', 'j', 'c', 'k'].includes(low)) ||
      (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].includes(low)) ||
      (ctrl && ['u', 's'].includes(low)) ||
      (ctrl && ['+', '=', '-', '_', '0'].includes(k));
    if (blocked) { e.preventDefault(); e.stopPropagation(); }
  }, cap);

  document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false, capture: true });
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((n) => document.addEventListener(n, (e) => e.preventDefault(), { passive: false }));
  document.addEventListener('touchmove', (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  document.addEventListener('dragstart', (e) => e.preventDefault(), cap);
  document.addEventListener('selectstart', (e) => { if (!isField(e.target)) e.preventDefault(); }, cap);
}
