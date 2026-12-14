import { clamp } from './utils.js';

export const BOARD_THEMES = {
  walnut: { id: 'walnut', name: 'Walnut', light: '#D8C3A0', dark: '#6A4730', frame: '#2B1F16' },
  ebony: { id: 'ebony', name: 'Ebony', light: '#BDB1A0', dark: '#3A322C', frame: '#181411' },
  slate: { id: 'slate', name: 'Slate', light: '#AEB4B8', dark: '#424A52', frame: '#1A1E22' },
  moss: { id: 'moss', name: 'Moss', light: '#C9C7A6', dark: '#56603F', frame: '#1D2216' },
  rosewood: { id: 'rosewood', name: 'Rosewood', light: '#D9BFA6', dark: '#7A4B45', frame: '#2A1A18' },
};

export const PIECE_PAIRS = {
  classic: { id: 'classic', name: 'Classic', red: ['#C93B3B', '#E8625B', '#8C1F25'], black: ['#26211F', '#4A4240', '#0D0B0A'] },
  ruby: { id: 'ruby', name: 'Ruby and Onyx', red: ['#B3202F', '#DB4A58', '#730F1A'], black: ['#1A1615', '#3A3331', '#070605'] },
  coral: { id: 'coral', name: 'Coral and Charcoal', red: ['#D9604A', '#F08A74', '#9A3424'], black: ['#2D2A29', '#524D4B', '#121010'] },
  terracotta: { id: 'terracotta', name: 'Terracotta and Ink', red: ['#B9553A', '#DA7C5E', '#7C301C'], black: ['#1F1B18', '#443C37', '#0A0807'] },
};

export const PIECE_STYLES = ['classic', 'ringed', 'flat'];

export function applyAppearance(s) {
  const root = document.documentElement;
  root.dataset.density = s.density;
  root.dataset.fs = s.fontSize;
  root.lang = s.language === 'tl' ? 'fil' : 'en';
  let level = s.animationLevel;
  const osReduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (osReduce && level === 'full') level = 'reduced';
  root.dataset.motion = level;
  const m = level === 'off' ? 0 : level === 'reduced' ? 0.3 : 1 / clamp(s.animationSpeed, 0.5, 2);
  root.style.setProperty('--m', String(m));

  const bt = BOARD_THEMES[s.boardTheme] || BOARD_THEMES.walnut;
  root.style.setProperty('--sq-light', bt.light);
  root.style.setProperty('--sq-dark', bt.dark);
  root.style.setProperty('--frame', bt.frame);

  const pp = PIECE_PAIRS[s.piecePair] || PIECE_PAIRS.classic;
  root.style.setProperty('--piece-red', pp.red[0]);
  root.style.setProperty('--piece-red-hi', pp.red[1]);
  root.style.setProperty('--piece-red-lo', pp.red[2]);
  root.style.setProperty('--piece-black', pp.black[0]);
  root.style.setProperty('--piece-black-hi', pp.black[1]);
  root.style.setProperty('--piece-black-lo', pp.black[2]);
  root.dataset.piece = PIECE_STYLES.includes(s.pieceStyle) ? s.pieceStyle : 'classic';
}
