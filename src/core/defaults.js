import { sanitize, clamp, cleanName } from './utils.js';
import { BOARD_THEMES, PIECE_PAIRS, PIECE_STYLES } from './themes.js';
import { AI_ORDER } from '../engine/ai.js';
import { normalizeRulesPartial } from '../engine/rules.js';

export const TIMER_PRESETS = [
  { id: 'none', base: 0, inc: 0 },
  { id: 'bullet', base: 60, inc: 0 },
  { id: 'blitz', base: 180, inc: 2 },
  { id: 'rapid', base: 600, inc: 0 },
  { id: 'classic', base: 900, inc: 10 },
];

export const DEFAULT_SETTINGS = {
  language: 'en', density: 'comfortable', fontSize: 'md',
  boardTheme: 'walnut', pieceStyle: 'classic', piecePair: 'classic',
  animationLevel: 'full', animationSpeed: 1,
  showLegalMoves: true, showCoords: true, showLastMove: true, highlightForced: true,
  sound: true, volume: 0.6, haptics: true, confirmMoves: false,
  aiDelay: 500, defaultDifficulty: 'medium', firstMove: 'red', playerColor: 'red',
  timerPreset: 'none', moveClock: false,
  rules: { backwardCapture: true, majorityCapture: false, flyingKing: true, drawMoveLimit: 40, repetitionLimit: 3 },
};

const ENUMS = {
  language: ['en', 'tl'], density: ['compact', 'comfortable', 'spacious'], fontSize: ['sm', 'md', 'lg'],
  animationLevel: ['full', 'reduced', 'off'], defaultDifficulty: AI_ORDER,
  firstMove: ['red', 'black', 'random'], playerColor: ['red', 'black', 'random'],
  timerPreset: TIMER_PRESETS.map((p) => p.id), pieceStyle: PIECE_STYLES,
};

export function normalizeSettings(raw) {
  const s = sanitize(DEFAULT_SETTINGS, raw);
  for (const k of Object.keys(ENUMS)) if (!ENUMS[k].includes(s[k])) s[k] = DEFAULT_SETTINGS[k];
  if (!BOARD_THEMES[s.boardTheme]) s.boardTheme = DEFAULT_SETTINGS.boardTheme;
  if (!PIECE_PAIRS[s.piecePair]) s.piecePair = DEFAULT_SETTINGS.piecePair;
  s.volume = clamp(s.volume, 0, 1);
  s.animationSpeed = clamp(s.animationSpeed, 0.5, 2);
  s.aiDelay = clamp(s.aiDelay, 0, 2500);
  s.rules = normalizeRulesPartial(s.rules);
  return s;
}

export const DEFAULT_STATS = {
  games: 0, wins: 0, losses: 0, draws: 0, captures: 0, damas: 0, totalPlies: 0,
  streak: 0, bestStreak: 0, fastestWin: 0,
  byDifficulty: {}, byOpponent: {}, daily: {}, recent: [],
};

export const DEFAULT_PROGRESS = {
  xp: 0, achievements: {}, lessons: {}, puzzles: {}, onboarded: false,
  dailyGoal: { date: '', played: 0, target: 3 }, lastPlayed: 0,
};

export const MAX_HISTORY = 200;

export function defaultProfiles() {
  return { activeId: 'p1', list: [{ id: 'p1', name: 'Player 1', avatar: 'crown', createdAt: Date.now() }] };
}

export function normalizeProfiles(raw) {
  const base = defaultProfiles();
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.list)) return base;
  const seen = new Set();
  const list = raw.list
    .filter((p) => p && typeof p === 'object' && typeof p.id === 'string' && !seen.has(p.id) && seen.add(p.id))
    .map((p) => ({ id: p.id, name: cleanName(p.name), avatar: typeof p.avatar === 'string' ? p.avatar : 'crown', createdAt: Number(p.createdAt) || Date.now() }))
    .slice(0, 12);
  if (!list.length) return base;
  return { activeId: list.some((p) => p.id === raw.activeId) ? raw.activeId : list[0].id, list };
}
