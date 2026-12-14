import en from './en.js';
import tl from './tl.js';
import extra from './extra.js';

const dicts = { en: { ...en, ...extra.en }, tl: { ...tl, ...extra.tl } };

// Keys may carry an inline English default after a pipe: t('home.welcome|Welcome back')
export function translate(lang, key, vars) {
  const bar = key.indexOf('|');
  const k = bar < 0 ? key : key.slice(0, bar);
  const def = bar < 0 ? key : key.slice(bar + 1);
  let s = (dicts[lang] && dicts[lang][k]) ?? dicts.en[k] ?? def;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, n) => (vars[n] === undefined ? '' : String(vars[n])));
  return s;
}
