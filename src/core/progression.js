import { todayKey } from './utils.js';
import { AI_ORDER } from '../engine/ai.js';
import { mergeRules } from '../engine/rules.js';
import { ACHIEVEMENTS } from './achievements.js';

export const oppName = (m) => (m.mode === 'pva' ? (m.playerColor === 'red' ? m.black : m.red) : m.red + ' vs ' + m.black);

export function buildMatch({ cfg, tl, status, elapsed }) {
  const st = tl.states[tl.cursor];
  const pva = cfg.mode === 'pva';
  let result = 'draw';
  if (status.winner) result = pva ? (status.winner === cfg.playerColor ? 'win' : 'loss') : 'win';
  return {
    id: cfg.id, date: Date.now(), mode: cfg.mode, level: cfg.level, opponentId: cfg.opponentId,
    red: cfg.names.red, black: cfg.names.black, playerColor: pva ? cfg.playerColor : null,
    winner: status.winner, reason: status.reason, result,
    plies: tl.cursor, captures: { ...st.captures }, damas: { ...st.damas }, duration: Math.round(elapsed),
    paths: tl.moves.slice(0, tl.cursor).map((m) => m.path),
    rules: { ...mergeRules(cfg.rules), firstMover: cfg.first },
  };
}

export function unlockAchievements(stats, progress) {
  const ach = { ...progress.achievements };
  const unlocked = [];
  for (const a of ACHIEVEMENTS) {
    if (!ach[a.id] && a.value(stats, progress) >= a.target) { ach[a.id] = Date.now(); unlocked.push(a.id); }
  }
  return { progress: unlocked.length ? { ...progress, achievements: ach } : progress, unlocked };
}

export function applyMatch(stats, progress, m) {
  const s = { ...stats, byDifficulty: { ...stats.byDifficulty }, byOpponent: { ...stats.byOpponent }, daily: { ...stats.daily }, recent: [...stats.recent] };
  const pva = m.mode === 'pva';
  s.games += 1;
  s.totalPlies += m.plies;
  if (pva) {
    s.captures += m.captures[m.playerColor] || 0;
    s.damas += m.damas[m.playerColor] || 0;
    const key = m.result === 'win' ? 'wins' : m.result === 'loss' ? 'losses' : 'draws';
    s[key] += 1;
    if (m.result === 'win') {
      s.streak += 1;
      s.bestStreak = Math.max(s.bestStreak, s.streak);
      if (m.duration > 0 && (!s.fastestWin || m.duration < s.fastestWin)) s.fastestWin = m.duration;
    } else if (m.result === 'loss') s.streak = 0;
    const bump = (map, k) => {
      const o = { games: 0, wins: 0, losses: 0, draws: 0, ...(map[k] || {}) };
      o.games += 1; o[key] += 1; map[k] = o;
    };
    bump(s.byDifficulty, m.level);
    bump(s.byOpponent, m.opponentId || m.level);
    s.recent.unshift({ r: m.result === 'win' ? 'W' : m.result === 'loss' ? 'L' : 'D', p: m.plies, d: m.date });
    s.recent = s.recent.slice(0, 30);
  } else {
    s.captures += (m.captures.red || 0) + (m.captures.black || 0);
    s.damas += (m.damas.red || 0) + (m.damas.black || 0);
  }
  const day = todayKey();
  const d = { games: 0, wins: 0, ...(s.daily[day] || {}) };
  d.games += 1;
  if (pva && m.result === 'win') d.wins += 1;
  s.daily[day] = d;
  const keys = Object.keys(s.daily).sort();
  if (keys.length > 60) keys.slice(0, keys.length - 60).forEach((k) => delete s.daily[k]);

  const idx = Math.max(0, AI_ORDER.indexOf(m.level));
  let xp = pva ? (m.result === 'win' ? 40 + idx * 15 : m.result === 'draw' ? 20 : 10) + Math.min(m.captures[m.playerColor] || 0, 12) : 25;
  const g = progress.dailyGoal.date === day ? progress.dailyGoal : { date: day, played: 0, target: progress.dailyGoal.target || 3 };
  const goalDone = g.played < g.target && g.played + 1 >= g.target;
  if (goalDone) xp += 30;
  let p = { ...progress, xp: progress.xp + xp, dailyGoal: { ...g, played: g.played + 1 }, lastPlayed: Date.now() };
  const r = unlockAchievements(s, p);
  return { stats: s, progress: r.progress, unlocked: r.unlocked, xp, goalDone };
}
