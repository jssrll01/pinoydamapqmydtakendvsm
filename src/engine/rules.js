// Central rules configuration. Engine, AI, tutorial and settings all read from here.
export const RULES_DEFAULT = Object.freeze({
  rowsPerSide: 3,          // 12 pieces per side on an 8x8 board
  firstMover: 'red',       // red starts (bottom side, moves up)
  mandatoryCapture: true,  // captures are compulsory
  backwardCapture: true,   // regular pieces may capture backward
  flyingKing: true,        // Dama moves/captures any distance on a diagonal
  majorityCapture: false,  // if true, must choose the chain that takes the most pieces
  promoteMidChain: false,  // false: a piece only promotes if its chain ENDS on the far row
  drawMoveLimit: 40,       // moves per side without a capture or regular-piece move => draw
  repetitionLimit: 3,      // same position (same side to move) this many times => draw
});

export const EDITABLE_RULES = ['backwardCapture', 'majorityCapture', 'flyingKing', 'drawMoveLimit', 'repetitionLimit'];

const num = (v, a, b, d) => (Number.isFinite(Number(v)) ? Math.min(b, Math.max(a, Math.round(Number(v)))) : d);

export function normalizeRulesPartial(p) {
  const s = p && typeof p === 'object' ? p : {};
  const D = RULES_DEFAULT;
  return {
    backwardCapture: typeof s.backwardCapture === 'boolean' ? s.backwardCapture : D.backwardCapture,
    majorityCapture: typeof s.majorityCapture === 'boolean' ? s.majorityCapture : D.majorityCapture,
    flyingKing: typeof s.flyingKing === 'boolean' ? s.flyingKing : D.flyingKing,
    drawMoveLimit: num(s.drawMoveLimit, 10, 200, D.drawMoveLimit),
    repetitionLimit: num(s.repetitionLimit, 2, 5, D.repetitionLimit),
  };
}

export function mergeRules(partial) {
  const s = partial && typeof partial === 'object' ? partial : {};
  const r = { ...RULES_DEFAULT, ...normalizeRulesPartial(s) };
  r.firstMover = s.firstMover === 'black' ? 'black' : 'red';
  r.rowsPerSide = num(s.rowsPerSide, 1, 3, RULES_DEFAULT.rowsPerSide);
  if (typeof s.mandatoryCapture === 'boolean') r.mandatoryCapture = s.mandatoryCapture;
  if (typeof s.promoteMidChain === 'boolean') r.promoteMidChain = s.promoteMidChain;
  return Object.freeze(r);
}
