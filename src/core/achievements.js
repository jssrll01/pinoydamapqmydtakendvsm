import { Award, Crown, Flame, Footprints, GraduationCap, Medal, Puzzle, Shield, Star, Swords, Target, Timer, Trophy, TrendingUp, Users, Zap } from 'lucide-react';
import { LESSONS } from './lessons.js';
import { PUZZLES } from './puzzles.js';

export function levelInfo(xp) {
  let level = 1, need = 100, rest = Math.max(0, Math.floor(xp || 0));
  while (rest >= need && level < 99) { rest -= need; level++; need = Math.round(need * 1.22); }
  return { level, into: rest, need, pct: Math.round((rest / need) * 100) };
}

export const RANKS = [
  { min: 1, name: 'Novice' }, { min: 4, name: 'Player' }, { min: 8, name: 'Strategist' },
  { min: 13, name: 'Master' }, { min: 20, name: 'Grandmaster' },
];
export const rankFor = (level) => [...RANKS].reverse().find((r) => level >= r.min) || RANKS[0];

const wins = (s, ...ids) => ids.reduce((n, id) => n + ((s.byDifficulty[id] && s.byDifficulty[id].wins) || 0), 0);
const solved = (p) => Object.keys(p.puzzles || {}).length;
const learned = (p) => Object.keys(p.lessons || {}).length;
const today = (p) => (p.dailyGoal && p.dailyGoal.played >= p.dailyGoal.target ? 1 : 0);

export const ACHIEVEMENTS = [
  { id: 'first_game', icon: Footprints, name: 'First Steps', desc: 'Finish your first game.', target: 1, value: (s) => s.games },
  { id: 'first_win', icon: Trophy, name: 'First Victory', desc: 'Win a game against the AI.', target: 1, value: (s) => s.wins },
  { id: 'ten_wins', icon: Medal, name: 'Rising Player', desc: 'Win 10 games against the AI.', target: 10, value: (s) => s.wins },
  { id: 'fifty_games', icon: Award, name: 'Regular', desc: 'Finish 50 games.', target: 50, value: (s) => s.games },
  { id: 'streak3', icon: Flame, name: 'On a Roll', desc: 'Win 3 games in a row.', target: 3, value: (s) => s.bestStreak },
  { id: 'streak7', icon: TrendingUp, name: 'Unstoppable', desc: 'Win 7 games in a row.', target: 7, value: (s) => s.bestStreak },
  { id: 'captures50', icon: Swords, name: 'Collector', desc: 'Capture 50 pieces.', target: 50, value: (s) => s.captures },
  { id: 'captures250', icon: Target, name: 'Harvester', desc: 'Capture 250 pieces.', target: 250, value: (s) => s.captures },
  { id: 'first_dama', icon: Crown, name: 'Crowned', desc: 'Promote your first Dama.', target: 1, value: (s) => s.damas },
  { id: 'dama25', icon: Star, name: 'Royal Court', desc: 'Promote 25 Damas.', target: 25, value: (s) => s.damas },
  { id: 'hard_win', icon: Shield, name: 'Giant Slayer', desc: 'Beat the Hard or Expert AI.', target: 1, value: (s) => wins(s, 'hard', 'expert') },
  { id: 'expert_win', icon: Zap, name: 'Master of Dama', desc: 'Beat the Expert AI.', target: 1, value: (s) => wins(s, 'expert') },
  { id: 'quick_win', icon: Timer, name: 'Lightning', desc: 'Win a game in under two minutes.', target: 1, value: (s) => (s.fastestWin > 0 && s.fastestWin <= 120000 ? 1 : 0) },
  { id: 'tutorial_done', icon: GraduationCap, name: 'Graduate', desc: 'Complete every tutorial lesson.', target: LESSONS.length, value: (s, p) => learned(p) },
  { id: 'puzzle5', icon: Puzzle, name: 'Puzzler', desc: 'Solve 5 practice puzzles.', target: 5, value: (s, p) => solved(p) },
  { id: 'puzzle_all', icon: Puzzle, name: 'Tactician', desc: 'Solve every practice puzzle.', target: PUZZLES.length, value: (s, p) => solved(p) },
  { id: 'daily', icon: Target, name: 'Daily Habit', desc: 'Reach your daily goal.', target: 1, value: (s, p) => today(p) },
  { id: 'level5', icon: Star, name: 'Level 5', desc: 'Reach level 5.', target: 5, value: (s, p) => levelInfo(p.xp).level },
  { id: 'pvp_first', icon: Users, name: 'Face to Face', desc: 'Finish a Player vs Player game.', target: 1, value: (s) => Math.max(0, s.games - s.wins - s.losses - s.draws) },
];
export const ACH_BY_ID = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));
