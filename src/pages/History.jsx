import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { History as HistIcon, Play, Search, Trash2 } from 'lucide-react';
import Gate from '../components/ui/Gate.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Select from '../components/ui/Select.jsx';
import Button from '../components/ui/Button.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import ResultChip from '../components/game/ResultChip.jsx';
import useT from '../state/useT.js';
import { useSettings } from '../state/SettingsContext.jsx';
import { useProfile } from '../state/ProfileContext.jsx';
import { oppName } from '../core/progression.js';
import { fmtDate, fmtDuration } from '../core/utils.js';

export default function History() {
  return <Gate variant="list"><HistoryInner /></Gate>;
}

function HistoryInner() {
  const t = useT();
  const { settings } = useSettings();
  const { history, deleteMatch, clearHistory } = useProfile();
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('new');
  const [q, setQ] = useState('');
  const [del, setDel] = useState(null);
  const [clear, setClear] = useState(false);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = history.filter((m) => (filter === 'all' || m.result === filter) && (!needle || (oppName(m) + ' ' + m.level).toLowerCase().includes(needle)));
    out.sort((a, b) => (sort === 'old' ? a.date - b.date : sort === 'long' ? b.plies - a.plies : b.date - a.date));
    return out;
  }, [history, filter, sort, q]);

  const chips = [['all', t('common.all')], ['win', t('hist.win|Win')], ['loss', t('hist.loss|Loss')], ['draw', t('hist.draw|Draw')]];
  return (
    <div className="stack">
      <PageHeader title={t('nav.history')} subtitle={history.length + ' ' + t('hist.games|games')}
        actions={history.length ? <Button size="sm" variant="ghost" icon={Trash2} aria-label={t('hist.clear|Clear all')} onClick={() => setClear(true)} /> : null} />
      {history.length ? (
        <>
          <div className="input-wrap"><Search size={18} aria-hidden="true" /><input className="input input--search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('hist.search|Search games')} aria-label={t('hist.search|Search games')} /></div>
          <div className="flex" style={{ alignItems: 'stretch' }}>
            <div className="pill-row grow">{chips.map(([v, l]) => <button key={v} type="button" className={'chip chip--btn' + (filter === v ? ' is-on' : '')} onClick={() => setFilter(v)}>{l}</button>)}</div>
            <Select label={t('hist.sort|Sort')} value={sort} onChange={setSort}
              options={[{ value: 'new', label: t('hist.newest|Newest') }, { value: 'old', label: t('hist.oldest|Oldest') }, { value: 'long', label: t('hist.longest|Longest') }]} />
          </div>
          {list.length ? (
            <div className="stack stagger" style={{ gap: 10 }}>
              {list.map((m) => (
                <div key={m.id} className="card hitem">
                  <div className="grow">
                    <div className="flex" style={{ gap: 8 }}><span className="hitem__t truncate">{oppName(m)}</span></div>
                    <div className="hitem__s">{m.mode === 'pva' ? t('level.' + m.level) + ' - ' : ''}{m.plies} {t('res.moves|Moves').toLowerCase()} - {fmtDuration(m.duration)} - {fmtDate(m.date, settings.language)}</div>
                  </div>
                  <ResultChip m={m} />
                  <Link to={'/replay/' + m.id} className="btn btn--secondary btn--sm btn--icon" aria-label={t('replay.title|Replay')}><Play size={16} /></Link>
                  <button type="button" className="btn btn--ghost btn--sm btn--icon" aria-label={t('common.delete')} onClick={() => setDel(m.id)}><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
          ) : <EmptyState icon={Search} title={t('hist.noMatch|No matching games')} text={t('hist.noMatchHint|Try another filter or search.')} />}
        </>
      ) : <EmptyState icon={HistIcon} title={t('hist.empty|No games yet')} text={t('home.emptyHint|Play your first game and it will show up here.')} />}
      <ConfirmDialog open={!!del} danger title={t('common.delete')} message={t('hist.delAsk|Delete this game from your history?')} onCancel={() => setDel(null)} onConfirm={() => { deleteMatch(del); setDel(null); }} />
      <ConfirmDialog open={clear} danger title={t('hist.clear|Clear all')} message={t('hist.clearAsk|Delete your entire match history?')} onCancel={() => setClear(false)} onConfirm={() => { clearHistory(); setClear(false); }} />
    </div>
  );
}
