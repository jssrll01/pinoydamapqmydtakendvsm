import { useNavigate } from 'react-router-dom';
import Gate from '../components/ui/Gate.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Button from '../components/ui/Button.jsx';
import useT from '../state/useT.js';
import { useProfile } from '../state/ProfileContext.jsx';
import { storage } from '../core/storage.js';
import { sanitize } from '../core/utils.js';
import { DEFAULT_PROGRESS, DEFAULT_STATS } from '../core/defaults.js';
import { levelInfo } from '../core/achievements.js';
import { AI_LEVELS, AI_OPPONENTS, AI_ORDER } from '../engine/ai.js';

export default function Leaderboard() {
  return <Gate variant="stats"><LeaderboardInner /></Gate>;
}

function LeaderboardInner() {
  const t = useT();
  const nav = useNavigate();
  const { profiles, profile, stats, progress } = useProfile();
  const rows = profiles.list.map((p) => {
    const st = p.id === profile.id ? stats : storage.get('stats:' + p.id, DEFAULT_STATS, (v) => sanitize(DEFAULT_STATS, v));
    const pr = p.id === profile.id ? progress : storage.get('progress:' + p.id, DEFAULT_PROGRESS, (v) => sanitize(DEFAULT_PROGRESS, v));
    return { p, st, xp: pr.xp, lv: levelInfo(pr.xp).level };
  }).sort((a, b) => b.xp - a.xp);

  return (
    <div className="stack stagger">
      <PageHeader title={t('lb.title|Leaderboard')} subtitle={t('lb.sub|Local players and AI opponents')} back />
      <section className="stack" style={{ gap: 10 }}>
        <p className="section-title">{t('lb.players|Players')}</p>
        {rows.map((r, i) => (
          <div key={r.p.id} className={'card lbrow' + (r.p.id === profile.id ? ' card--gold' : '')}>
            <span className="lbrow__rank">{i + 1}</span>
            <Avatar id={r.p.avatar} size={40} />
            <div className="grow">
              <strong className="truncate" style={{ display: 'block' }}>{r.p.name}</strong>
              <span className="faint" style={{ fontSize: '.78rem' }}>{t('home.level|Level')} {r.lv} - {r.st.wins}-{r.st.losses}-{r.st.draws}</span>
            </div>
            <span className="chip chip--gold num">{r.xp} XP</span>
          </div>
        ))}
      </section>
      <section className="stack" style={{ gap: 10 }}>
        <p className="section-title">{t('lb.ai|AI opponents')}</p>
        {AI_ORDER.map((id) => {
          const o = AI_OPPONENTS[id];
          const d = stats.byOpponent[id];
          return (
            <div key={id} className="card lbrow">
              <Avatar id={o.avatar} size={40} />
              <div className="grow">
                <strong className="truncate" style={{ display: 'block' }}>{o.name}</strong>
                <span className="faint" style={{ fontSize: '.78rem' }}>{t('level.' + id)} - {AI_LEVELS[id].rating} - {t('lb.you|You')}: {d ? d.wins + '-' + d.losses + '-' + d.draws : '0-0-0'}</span>
              </div>
              <Button size="sm" onClick={() => nav('/new?level=' + id)}>{t('lb.challenge|Challenge')}</Button>
            </div>
          );
        })}
      </section>
    </div>
  );
}
