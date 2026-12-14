import { Crown, Flag, Footprints, LayoutGrid, Lock, Repeat, Swords, Zap } from 'lucide-react';
import { sqName } from '../engine/board.js';

export const XP_LESSON = 15;

export const LESSONS = [
  { id: 'board', icon: LayoutGrid, title: 'The board and pieces', setup: null, goal: { type: 'info' },
    body: 'Filipino Dama is played on an 8 by 8 board, but only the 32 dark squares are used. Each player starts with 12 pieces on the three rows nearest to them. Red starts at the bottom and moves first.',
    task: 'Look at the starting position, then continue.', ok: 'Great. You know the layout.' },
  { id: 'move', icon: Footprints, title: 'How pieces move', setup: { red: ['c3'], black: ['h8'] }, goal: { type: 'any' },
    body: 'A regular piece moves one square diagonally forward onto an empty dark square. It can never move straight or sideways.',
    task: 'Move the red piece one square diagonally forward.', ok: 'Well done. That is a legal step.', bad: 'That is not a legal move. Try again.' },
  { id: 'capture', icon: Swords, title: 'Capturing', setup: { red: ['c3'], black: ['d4', 'h8'] }, goal: { type: 'path', path: ['c3', 'e5'] },
    body: 'To capture, jump diagonally over an enemy piece that has an empty square right behind it. The jumped piece is removed from the board.',
    task: 'Jump the black piece with your red piece.', ok: 'Captured. The black piece is gone.', bad: 'Follow the gold dashed squares.' },
  { id: 'forced', icon: Lock, title: 'Captures are compulsory', setup: { red: ['a3', 'c3'], black: ['d4', 'h8'] }, goal: { type: 'path', path: ['c3', 'e5'] },
    body: 'If a capture is available you must take it. You are not allowed to make a quiet move instead. Pieces that can capture pulse with a gold ring.',
    task: 'Try tapping the other piece first, then make the capture.', ok: 'Exactly. Captures always come first.', bad: 'You must capture here.' },
  { id: 'multi', icon: Repeat, title: 'Multi-jumps', setup: { red: ['c3'], black: ['d4', 'f6', 'h8'] }, goal: { type: 'path', path: ['c3', 'e5', 'g7'] },
    body: 'If after a jump the same piece can jump again, it must keep going until no more captures remain. Tap each landing square in turn.',
    task: 'Capture both black pieces in one turn.', ok: 'A clean double jump.', bad: 'Keep jumping until the chain ends.' },
  { id: 'promote', icon: Crown, title: 'Promotion to Dama', setup: { red: ['c7'], black: ['h2'] }, goal: { type: 'promote' },
    body: 'A piece that finishes its turn on the far row becomes a Dama, the strongest piece. A Dama is marked with a gold crown.',
    task: 'Move your piece onto the top row.', ok: 'Crowned. You have a Dama.', bad: 'Reach the top row.' },
  { id: 'flying', icon: Zap, title: 'The flying Dama', setup: { redKings: ['a1'], black: ['d4', 'h6'] }, goal: { type: 'captures', n: 1 },
    body: 'A Dama moves any distance along a diagonal, and captures from a distance too. It jumps one enemy piece and may land on any empty square behind it.',
    task: 'Capture the black piece with your Dama.', ok: 'The Dama strikes from afar.', bad: 'Use the Dama to capture.' },
  { id: 'win', icon: Flag, title: 'Winning and drawing', setup: null, goal: { type: 'info' },
    body: 'You win when your opponent has no pieces left or cannot make a legal move. A game is drawn by repetition, after 40 moves per side without a capture or regular-piece move, or by agreement.',
    task: 'Finish the tutorial.', ok: 'You are ready to play.' },
];

export function goalMet(goal, m) {
  switch (goal.type) {
    case 'any': return true;
    case 'path': return m.path.map(sqName).join('-') === goal.path.join('-');
    case 'captures': return m.captures.length >= goal.n;
    case 'promote': return !!m.promote;
    default: return false;
  }
}
