import { BarChart3 } from 'lucide-react';
import Gate from '../components/ui/Gate.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import CountUp from '../components/ui/CountUp.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import useT from '../state/useT.js';
import { useProfile } from '../state/ProfileContext.jsx';
import { AI_OPPONENTS, AI_ORDER } from '../engine/ai.js';
import { fmtDuration, pct, todayKey } from '../core/utils.js';
import { sessionScore } from '../core/session.js';

export default function Stats() {
  return <Gate variant="stats"><StatsInner /></Gate>;
}

function Tile({ label, children }) {
  return <div className="stat"><span className="stat__v">{children}</span><span className="stat__l">{label}</span></div>;
}

function StatsInner() {
  const t = useT();
  const { stats: s } = useProfile();
  const ai = s.wins + s.losses + s.draws;
  const rate = pct(s.wins, ai);
  const sess = sessionScore();
  const recent = s.recent.slice(0, 20).reverse();
  let w = 0;
  const pts = recent.map((r, k) => { if (r.r === 'W') w += 1; return Math.round((w / (k + 1)) * 100); });
  const line = pts.length > 1 ? pts.map((v, k) => Math.round((k / (pts.length - 1)) * 200) + ',' + Math.round(60 - (v / 100) * 56 - 2)).join(' ') : '';
  const days = Array.from({ length: 7 }, (_, k) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - k));
    const key = todayKey(d);
    return { key, label: 'SMTWTFS'[d.getDay()], n: (s.daily[key] && s.daily[key].games) || 0 };
  });
  const max = Math.max(1, ...days.map((d) => d.n));

  if (!s.games) {
    return (
      <div className="stack"><PageHeader title={t('stats.title|Statistics')} />
        <EmptyState icon={BarChart3} title={t('stats.empty|No stats yet')} text={t('stats.emptyHint|Finish a game and your numbers appear here.')} /></div>
    );
  }
  return (
    <div className="stack stagger">
      <PageHeader title={t('stats.title|Statistics')} subtitle={t('stats.sub|All-time record')} />
      <div className="grid2">
        <Tile label={t('stats.games|Games')}><CountUp value={s.games} /></Tile>
        <Tile label={t('stats.winRate|Win rate')}><CountUp value={rate} format={(n) => Math.round(n) + '%'} /></Tile>
        <Tile label={t('stats.record|Record W-L-D')}>{s.wins}-{s.losses}-{s.draws}</Tile>
        <Tile label={t('stats.streak|Best streak')}><CountUp value={s.bestStreak} /></Tile>
        <Tile label={t('res.captures|Captures')}><CountUp value={s.captures} /></Tile>
        <Tile label={t('stats.damas|Damas made')}><CountUp value={s.damas} /></Tile>
        <Tile label={t('stats.avg|Avg length')}>{s.games ? Math.round(s.totalPlies / s.games) : 0}</Tile>
        <Tile label={t('stats.fastest|Fastest win')}>{s.fastestWin ? fmtDuration(s.fastestWin) : '-'}</Tile>
      </div>

      <section className="card stack" style={{ gap: 10 }}>
        <p className="section-title" style={{ margin: 0 }}>{t('stats.session|This session')}</p>
        <div className="kv"><span>{t('mode.pva')}</span><strong>{sess.wins}-{sess.losses}-{sess.draws}</strong></div>
        <div className="kv"><span>{t('mode.pvp')}</span><strong>{sess.pvpRed}-{sess.pvpBlack}</strong></div>
      </section>

      {recent.length ? (
        <section className="card stack" style={{ gap: 12 }}>
          <p className="section-title" style={{ margin: 0 }}>{t('stats.form|Recent form')}</p>
          <div className="form">{recent.map((r, k) => <span key={k} className={'form__c form__c--' + r.r}>{r.r}</span>)}</div>
          {line ? <svg className="spark" viewBox="0 0 200 60" preserveAspectRatio="none" role="img" aria-label={t('stats.trend|Win rate trend')}><line x1="0" y1="32" x2="200" y2="32" /><polyline points={line} /></svg> : null}
        </section>
      ) : null}

      <section className="card stack" style={{ gap: 12 }}>
        <p className="section-title" style={{ margin: 0 }}>{t('stats.byLevel|Win rate by difficulty')}</p>
        {AI_ORDER.map((id) => {
          const d = s.byDifficulty[id] || { games: 0, wins: 0 };
          return (
            <div key={id} className="stack" style={{ gap: 6 }}>
              <div className="flex between"><span>{t('level.' + id)}</span><span className="num muted">{pct(d.wins, d.games)}% ({d.wins}/{d.games})</span></div>
              <ProgressBar value={pct(d.wins, d.games)} label={t('level.' + id)} />
            </div>
          );
        })}
      </section>

      <section className="card stack" style={{ gap: 6 }}>
        <p className="section-title" style={{ margin: 0 }}>{t('stats.byOpp|By opponent')}</p>
        {AI_ORDER.map((id) => {
          const d = s.byOpponent[id];
          return <div key={id} className="kv"><span>{AI_OPPONENTS[id].name}</span><strong>{d ? d.wins + '-' + d.losses + '-' + d.draws : '-'}</strong></div>;
        })}
      </section>

      <section className="card stack" style={{ gap: 12 }}>
        <p className="section-title" style={{ margin: 0 }}>{t('stats.activity|Last 7 days')}</p>
        <div className="bars">{days.map((d) => (
          <div key={d.key} className="bars__col"><span className="num">{d.n || ''}</span><div className="bars__bar" style={{ height: Math.max(3, (d.n / max) * 80) + 'px' }} /><span>{d.label}</span></div>
        ))}</div>
      </section>
    </div>
  );
}
