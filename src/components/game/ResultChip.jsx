import useT from '../../state/useT.js';

export default function ResultChip({ m }) {
  const t = useT();
  if (m.mode === 'pvp') return <span className="chip">{t('mode.pvp|PvP')}</span>;
  if (m.result === 'win') return <span className="chip chip--success">{t('hist.win|Win')}</span>;
  if (m.result === 'loss') return <span className="chip chip--danger">{t('hist.loss|Loss')}</span>;
  return <span className="chip">{t('hist.draw|Draw')}</span>;
}
