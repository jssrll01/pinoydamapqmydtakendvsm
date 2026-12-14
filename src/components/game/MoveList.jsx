import { useEffect, useMemo, useRef } from 'react';
import { movePairs } from '../../engine/game.js';
import useT from '../../state/useT.js';

export default function MoveList({ moves, cursor, onSeek }) {
  const t = useT();
  const rows = useMemo(() => movePairs(moves), [moves]);
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    const el = c && c.querySelector('.is-cur');
    if (c && el) c.scrollTop = el.offsetTop - c.clientHeight / 2;
  }, [cursor]);
  if (!rows.length) return <p className="muted center">{t('moves.none|No moves yet')}</p>;
  const cell = (text, i) => (
    <button type="button" className={'mv' + (i + 1 === cursor ? ' is-cur' : '')} onClick={() => onSeek && onSeek(i + 1)}>{text}</button>
  );
  return (
    <div className="movelist" ref={ref}>
      {rows.map((r) => (
        <div className="mvrow" key={r.no}>
          <span className="mvno">{r.no}.</span>
          {cell(r.a, r.ai)}
          {r.b ? cell(r.b, r.bi) : <span />}
        </div>
      ))}
    </div>
  );
}
