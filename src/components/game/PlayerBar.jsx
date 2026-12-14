import { memo } from 'react';
import { Timer } from 'lucide-react';
import Avatar from '../ui/Avatar.jsx';
import useT from '../../state/useT.js';
import { fmtClock } from '../../core/utils.js';

function PlayerBar({ name, color, avatar, active, thinking, captured = 0, clock = null, sub = '' }) {
  const t = useT();
  const other = color === 'red' ? 'black' : 'red';
  const low = clock !== null && clock < 10000;
  return (
    <div className={'pbx' + (active ? ' is-active' : '')}>
      <Avatar id={avatar} size={40} />
      <div className="grow">
        <div className="pbx__name"><span className="truncate">{name}</span><i className="mini" data-side={color} title={t('color.' + color)} /></div>
        <div className="pbx__sub">{thinking ? t('game.thinking') : active ? t('game.turn', { name }) : sub || '\u00A0'}</div>
      </div>
      <div className="pbx__tray">
        {Array.from({ length: Math.min(captured, 12) }, (_, i) => <i key={i} className="mini mini--sm" data-side={other} />)}
        {captured > 0 ? <span className="num pbx__cnt">{captured}</span> : null}
      </div>
      {clock !== null ? <span className={'clk num' + (low ? ' is-low' : '')}><Timer size={14} aria-hidden="true" />{fmtClock(clock)}</span> : null}
    </div>
  );
}
export default memo(PlayerBar);
