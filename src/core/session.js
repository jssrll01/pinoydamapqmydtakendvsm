import { uid } from './utils.js';
import { AI_OPPONENTS } from '../engine/ai.js';
import { opposite } from '../engine/board.js';

export const TIMER_LABELS = { none: 'No clock', bullet: '1 min', blitz: '3 + 2', rapid: '10 min', classic: '15 + 10' };

const pickColor = (v) => (v === 'random' ? (Math.random() < 0.5 ? 'red' : 'black') : v === 'black' ? 'black' : 'red');

export function buildCfg(settings, o = {}, pname = 'Player 1') {
  const mode = o.mode === 'pvp' ? 'pvp' : 'pva';
  const level = o.level || settings.defaultDifficulty;
  const pc = mode === 'pva' ? pickColor(o.playerColor ?? settings.playerColor) : 'red';
  const first = pickColor(o.first ?? settings.firstMove);
  const opp = AI_OPPONENTS[level] || AI_OPPONENTS.medium;
  const names = mode === 'pva'
    ? { [pc]: pname, [opposite(pc)]: opp.name }
    : { red: (o.names && o.names.red) || pname, black: (o.names && o.names.black) || 'Player 2' };
  return {
    id: uid('g'), mode, level, playerColor: pc, first, names,
    timer: o.timer ?? settings.timerPreset, moveClock: o.moveClock ?? settings.moveClock,
    rules: { ...settings.rules }, opponentId: mode === 'pva' ? level : null, startedAt: Date.now(),
  };
}

export function rematchCfg(cfg, swap) {
  if (!swap) return { ...cfg, id: uid('g'), startedAt: Date.now() };
  if (cfg.mode === 'pva') {
    const pc = opposite(cfg.playerColor);
    return { ...cfg, id: uid('g'), playerColor: pc, names: { [pc]: cfg.names[cfg.playerColor], [opposite(pc)]: cfg.names[pc] }, startedAt: Date.now() };
  }
  return { ...cfg, id: uid('g'), names: { red: cfg.names.black, black: cfg.names.red }, startedAt: Date.now() };
}

export const validCfg = (c) => !!(c && c.names && c.mode && c.id && c.rules && typeof c.rules === 'object');

// session scoreboard (resets when the app is reloaded)
const sess = { games: 0, wins: 0, losses: 0, draws: 0, pvpRed: 0, pvpBlack: 0 };
export const sessionScore = () => ({ ...sess });
export function bumpSession(m) {
  sess.games += 1;
  if (m.mode === 'pva') {
    if (m.result === 'win') sess.wins += 1; else if (m.result === 'loss') sess.losses += 1; else sess.draws += 1;
  } else if (!m.winner) sess.draws += 1;
  else if (m.winner === 'red') sess.pvpRed += 1;
  else sess.pvpBlack += 1;
}
