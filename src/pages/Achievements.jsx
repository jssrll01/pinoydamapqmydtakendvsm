import { Check } from 'lucide-react';
import Gate from '../components/ui/Gate.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import useT from '../state/useT.js';
import { useProfile } from '../state/ProfileContext.jsx';
import { ACHIEVEMENTS, levelInfo, rankFor } from '../core/achievements.js';

export default function Achievements() {
  return <Gate variant="list"><AchievementsInner /></Gate>;
}

function AchievementsInner() {
  const t = useT();
  const { stats, progress } = useProfile();
  const lv = levelInfo(progress.xp);
  const done = ACHIEVEMENTS.filter((a) => progress.achievements[a.id]).length;
  return (
    <div className="stack stagger">
      <PageHeader title={t('ach.title|Achievements')} subtitle={done + ' / ' + ACHIEVEMENTS.length + ' ' + t('ach.unlocked|Unlocked').toLowerCase()} back />
      <div className="card card--gold stack" style={{ gap: 10 }}>
        <div className="flex between"><div><p className="eyebrow">{rankFor(lv.level).name}</p><strong className="display" style={{ fontSize: '1.4rem' }}>{t('home.level|Level')} {lv.level}</strong></div><span className="num muted">{lv.into} / {lv.need} XP</span></div>
        <ProgressBar value={lv.pct} label="XP" />
      </div>
      {ACHIEVEMENTS.map((a) => {
        const val = Math.min(a.value(stats, progress), a.target);
        const got = !!progress.achievements[a.id];
        const Ic = a.icon;
        return (
          <div key={a.id} className={'card ach' + (got ? ' is-done card--gold' : '')}>
            <div className="ach__ic"><Ic size={22} aria-hidden="true" /></div>
            <div className="grow stack" style={{ gap: 6 }}>
              <div className="flex between"><strong>{t('ach.' + a.id + '|' + a.name)}</strong>{got ? <span className="chip chip--gold"><Check size={13} aria-hidden="true" />{t('ach.unlocked|Unlocked')}</span> : <span className="num faint" style={{ fontSize: '.8rem' }}>{val} / {a.target}</span>}</div>
              <span className="muted" style={{ fontSize: '.85rem' }}>{a.desc}</span>
              <ProgressBar value={(val / a.target) * 100} label={a.name} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
