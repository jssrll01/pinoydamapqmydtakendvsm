import { rowOf } from '../engine/board.js';

export const XP_PUZZLE = 25;

export const PUZZLES = [
  { id: 'p1', title: 'First capture', task: 'Red to move. Capture the black piece.', setup: { red: ['c3'], black: ['d4', 'g7'] }, goal: { type: 'captures', n: 1 } },
  { id: 'p2', title: 'Mandatory double', task: 'Take both pieces in a single move.', setup: { red: ['c3'], black: ['d4', 'f6', 'a7'] }, goal: { type: 'captures', n: 2 } },
  { id: 'p3', title: 'Pick the longer chain', task: 'Two captures are possible. Choose the one that takes two pieces.', setup: { red: ['e3'], black: ['d4', 'f4', 'b6'] }, goal: { type: 'captures', n: 2 } },
  { id: 'p4', title: 'Race to the crown', task: 'Promote a piece to a Dama.', setup: { red: ['c7', 'a3'], black: ['e5', 'h6'] }, goal: { type: 'promote' } },
  { id: 'p5', title: 'Flying Dama', task: 'Use the Dama to capture two pieces in one move.', setup: { redKings: ['a1'], black: ['d4', 'g5', 'a7'] }, goal: { type: 'captures', n: 2 } },
  { id: 'p6', title: 'Backward capture', task: 'A regular piece may capture backward. Find it.', setup: { red: ['d6'], black: ['e5', 'h8'] }, goal: { type: 'backward' } },
  { id: 'p7', title: 'Triple jump', task: 'Win three pieces with one chain.', setup: { red: ['c3'], black: ['d4', 'd6', 'b6', 'g7'] }, goal: { type: 'captures', n: 3 } },
  { id: 'p8', title: 'Capture and crown', task: 'Two captures exist. Pick the one that also promotes.', setup: { red: ['f6', 'a3'], black: ['g7', 'b2'] }, goal: { type: 'promote' } },
];

export function puzzleGoalMet(goal, m) {
  if (goal.type === 'captures') return m.captures.length >= goal.n;
  if (goal.type === 'promote') return !!m.promote;
  if (goal.type === 'backward') return rowOf(m.to) > rowOf(m.from);
  return false;
}
