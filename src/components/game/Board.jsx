import { memo, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, Crown, X } from 'lucide-react';
import { idx, rowOf, colOf, isDark, sqName, colorOf } from '../../engine/board.js';
import { movablePieces, nextSquares, resolveMove, movesWithPrefix } from '../../engine/moves.js';
import { playSfx, vibrate } from '../../core/sound.js';
import Button from '../ui/Button.jsx';
import useT from '../../state/useT.js';

let pieceSeq = 0;
const build = (board) => {
  const out = [];
  for (let i = 0; i < 64; i++) if (board[i]) out.push({ id: ++pieceSeq, sq: i, v: board[i] });
  return out;
};

// Keeps piece identity across moves so CSS transitions slide the same element.
function derive(snap, board, ply, lastMove, hop) {
  if (lastMove && ply === snap.ply + 1) {
    const next = snap.pcs.filter((p) => !p.dead).map((p) => ({ ...p }));
    const mover = next.find((p) => p.sq === lastMove.from);
    if (mover) {
      const multi = hop > 0 && lastMove.path.length > 2;
      const caps = multi ? lastMove.captures.slice(0, 1) : lastMove.captures;
      mover.sq = multi ? lastMove.path[1] : lastMove.to;
      if (!multi) mover.v = board[lastMove.to];
      next.forEach((p) => { if (p !== mover && caps.includes(p.sq)) p.dead = true; });
      return { ply, board, pcs: next, anim: multi ? { id: mover.id, path: lastMove.path, caps: lastMove.captures, finalV: board[lastMove.to], ply } : null };
    }
  }
  return { ply, board, pcs: build(board), anim: null };
}

function Board({ board, ply = 0, lastMove = null, moves = [], interactive = false, turn = 'red', flipped = false, settings = {}, hint = null, onMove, onInvalid, hop = 200, label = 'Dama board' }) {
  const t = useT();
  const uid = useId();
  const boardRef = useRef(null);
  const dragRef = useRef(null);
  const [snap, setSnap] = useState(() => ({ ply, board, pcs: build(board), anim: null }));
  const [path, setPath] = useState([]);
  const [pending, setPending] = useState(null);
  const [kc, setKc] = useState(idx(5, 0));
  const [drag, setDrag] = useState(null);

  let cur = snap;
  if (snap.board !== board) {
    cur = derive(snap, board, ply, lastMove, hop);
    setSnap(cur);
  }

  useEffect(() => {
    const a = snap.anim;
    if (!a || hop <= 0) return undefined;
    const timers = a.path.slice(2).map((sq, k) => {
      const i = k + 2;
      return setTimeout(() => setSnap((s) => {
        if (s.ply !== a.ply) return s;
        const last = i === a.path.length - 1;
        return {
          ...s,
          pcs: s.pcs.map((p) => {
            if (p.id === a.id) return { ...p, sq, v: last ? a.finalV : p.v };
            if (p.sq === a.caps[i - 1] && !p.dead) return { ...p, dead: true };
            return p;
          }),
        };
      }), (i - 1) * hop);
    });
    return () => timers.forEach(clearTimeout);
  }, [snap.anim, hop]);

  const deadN = cur.pcs.reduce((n, p) => n + (p.dead ? 1 : 0), 0);
  useEffect(() => {
    if (!deadN) return undefined;
    const tm = setTimeout(() => setSnap((s) => ({ ...s, pcs: s.pcs.filter((p) => !p.dead) })), hop > 0 ? 800 : 0);
    return () => clearTimeout(tm);
  }, [deadN, hop, snap.ply]);

  useEffect(() => { setPath([]); setPending(null); }, [ply, interactive, board]);

  const showLegal = settings.showLegalMoves !== false;
  const showCoords = settings.showCoords !== false;
  const showLast = settings.showLastMove !== false;
  const hlForced = settings.highlightForced !== false;

  const movable = useMemo(() => new Set(movablePieces(moves)), [moves]);
  const forced = moves.length > 0 && moves.every((m) => m.captures.length > 0);
  const nexts = useMemo(() => (path.length ? nextSquares(moves, path) : []), [moves, path]);
  const dotMap = useMemo(() => new Map(nexts.map((sq) => [sq, movesWithPrefix(moves, [...path, sq]).some((m) => m.captures.length > 0)])), [nexts, moves, path]);

  const commit = useCallback((m) => {
    if (settings.confirmMoves) { setPending(m); setPath(m.path); }
    else { setPath([]); if (onMove) onMove(m); }
  }, [settings.confirmMoves, onMove]);

  const act = useCallback((sq, p) => {
    if (!interactive || pending) return;
    if (p.length) {
      if (nextSquares(moves, p).includes(sq)) {
        const np = [...p, sq];
        const full = resolveMove(moves, np);
        if (full) { commit(full); return; }
        setPath(np); playSfx('select'); vibrate(8);
        return;
      }
      if (p.length === 1 && sq !== p[0] && movable.has(sq)) { setPath([sq]); playSfx('select'); return; }
      setPath([]);
      return;
    }
    if (movable.has(sq)) { setPath([sq]); playSfx('select'); vibrate(8); }
    else if (board[sq] && colorOf(board[sq]) === turn && onInvalid) onInvalid(forced ? 'forced' : 'blocked');
  }, [interactive, pending, moves, movable, commit, board, turn, onInvalid, forced]);

  const sqAt = (e) => {
    const r = boardRef.current.getBoundingClientRect();
    const c = Math.max(0, Math.min(7, Math.floor(((e.clientX - r.left) / r.width) * 8)));
    const rr = Math.max(0, Math.min(7, Math.floor(((e.clientY - r.top) / r.height) * 8)));
    return flipped ? idx(7 - rr, 7 - c) : idx(rr, c);
  };
  const down = (e) => {
    if (!interactive || pending) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const sq = sqAt(e);
    dragRef.current = { sq, x: e.clientX, y: e.clientY, moved: false, can: movable.has(sq) && path.length <= 1 };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  };
  const move = (e) => {
    const d = dragRef.current;
    if (!d || !d.can) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) > 8) { d.moved = true; setPath([d.sq]); playSfx('select'); }
    if (d.moved) setDrag({ sq: d.sq, dx, dy });
  };
  const up = (e) => {
    const d = dragRef.current;
    dragRef.current = null;
    setDrag(null);
    if (!d) return;
    const sq = sqAt(e);
    if (d.moved) { if (sq !== d.sq) act(sq, [d.sq]); return; }
    act(sq, path);
  };
  const cancel = () => { dragRef.current = null; setDrag(null); };

  const key = (e) => {
    if (!interactive) return;
    const r = rowOf(kc), c = colOf(kc);
    let nr = flipped ? 7 - r : r, nc = flipped ? 7 - c : c;
    if (e.key === 'ArrowUp') nr--;
    else if (e.key === 'ArrowDown') nr++;
    else if (e.key === 'ArrowLeft') nc--;
    else if (e.key === 'ArrowRight') nc++;
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(kc, path); return; }
    else if (e.key === 'Escape') { setPath([]); setPending(null); return; }
    else return;
    e.preventDefault();
    nr = Math.max(0, Math.min(7, nr)); nc = Math.max(0, Math.min(7, nc));
    setKc(flipped ? idx(7 - nr, 7 - nc) : idx(nr, nc));
  };

  const describe = (i) => sqName(i) + (board[i] ? ', ' + (board[i] > 0 ? 'red' : 'black') + (Math.abs(board[i]) === 2 ? ' Dama' : ' piece') : ', empty') + (path.includes(i) ? ', selected' : '');

  const lastSet = new Set(showLast && lastMove ? lastMove.path : []);
  const hintSet = new Set(hint ? hint.path : []);
  const squares = [];
  for (let vr = 0; vr < 8; vr++) {
    for (let vc = 0; vc < 8; vc++) {
      const r = flipped ? 7 - vr : vr, c = flipped ? 7 - vc : vc, i = idx(r, c), dark = isDark(r, c);
      const cls = 'sq' + (dark ? ' is-dark' : '') + (lastSet.has(i) ? ' is-last' : '') +
        (path[0] === i ? ' is-sel' : path.includes(i) ? ' is-trail' : '') + (hintSet.has(i) ? ' is-hint' : '') + (kc === i ? ' is-cursor' : '');
      const dot = dotMap.get(i);
      squares.push(
        <div key={i} id={uid + '-' + i} className={cls}>
          {dot !== undefined && showLegal ? <span className={'sq__dot' + (dot ? ' sq__dot--cap' : '')} /> : null}
          {showCoords && vr === 7 ? <span className="sq__coord sq__coord--f">{'abcdefgh'[c]}</span> : null}
          {showCoords && vc === 0 ? <span className="sq__coord sq__coord--r">{8 - r}</span> : null}
        </div>
      );
    }
  }

  return (
    <div className="board-wrap">
      <div className="board-frame">
        <div ref={boardRef} className="board" role="application" aria-label={label} tabIndex={interactive ? 0 : -1}
          aria-activedescendant={uid + '-' + kc} onKeyDown={key}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}>
          <div className="board__grid">{squares}</div>
          <div className="board__pieces" aria-hidden="true">
            {cur.pcs.map((p) => {
              const r = rowOf(p.sq), c = colOf(p.sq);
              const side = p.v > 0 ? 'red' : 'black';
              const king = Math.abs(p.v) === 2;
              const dragging = drag && drag.sq === p.sq && !p.dead;
              const cls = 'piece' + (king ? ' is-king' : '') + (p.dead ? ' is-dead' : '') + (!p.dead && path[0] === p.sq ? ' is-sel' : '') +
                (dragging ? ' is-drag' : '') + (hlForced && interactive && forced && !path.length && !p.dead && movable.has(p.sq) ? ' is-forced' : '');
              const style = { '--x': flipped ? 7 - c : c, '--y': flipped ? 7 - r : r };
              if (dragging) { style['--dx'] = drag.dx + 'px'; style['--dy'] = drag.dy + 'px'; }
              return (
                <div key={p.id} className={cls} data-side={side} style={style}>
                  <span className="piece__disc">{king ? <Crown className="piece__crown" strokeWidth={2.4} /> : null}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {pending ? (
        <div className="board__confirm">
          <Button icon={X} onClick={() => { setPending(null); setPath([]); }}>{t('common.cancel')}</Button>
          <Button variant="primary" icon={Check} onClick={() => { const m = pending; setPending(null); setPath([]); if (onMove) onMove(m); }}>{t('common.confirm')}</Button>
        </div>
      ) : null}
      <div className="sr-only" aria-live="polite">{interactive ? describe(kc) : ''}</div>
    </div>
  );
}

export default memo(Board);
