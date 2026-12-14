import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Bot, GraduationCap, Lightbulb, Play, Puzzle, Settings as Cog, Target, Users, X, Zap } from 'lucide-react';
import Gate from '../components/ui/Gate.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Button from '../components/ui/Button.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ResultChip from '../components/game/ResultChip.jsx';
import useT from '../state/useT.js';
import { useSettings } from '../state/SettingsContext.jsx';
import { useProfile } from '../state/ProfileContext.jsx';
import { buildCfg } from '../core/session.js';
import { levelInfo, rankFor } from '../core/achievements.js';
import { oppName } from '../core/progression.js';
import { TIPS } from '../core/tips.js';
import { todayKey, fmtDate } from '../core/utils.js';

export default function Home() {
  return <Gate variant="home"><HomeInner /></Gate>;
}

function HomeInner() {
  const t = useT();
  const nav = useNavigate();
  const { settings } = useSettings();
  const { profile, progress, stats, history, saved, clearSaved } = useProfile();
  if (!progress.onboarded && stats.games === 0) return <Navigate to="/welcome" replace />;

  const lv = levelInfo(progress.xp);
  const goal = progress.dailyGoal.date === todayKey() ? progress.dailyGoal : { played: 0, target: progress.dailyGoal.target || 3 };
  const tip = TIPS[Math.floor(Date.now() / 864e5) % TIPS.length];
  const quick = () => nav('/game', { state: { cfg: buildCfg(settings, {}, profile.name) } });
  const hasSaved = saved && saved.cfg && saved.paths && saved.paths.length > 0;
  const resume = () => nav('/game', { state: { cfg: saved.cfg, paths: saved.paths, clocks: saved.clocks, elapsed: saved.elapsed } });

  return (
    <div className="stack stagger">
      <div className="flex">
        <Avatar id={profile.avatar} size={52} />
        <div className="grow">
          <p className="eyebrow">{t('home.welcome|Welcome back')}</p>
          <h1 className="display truncate" style={{ fontSize: '1.6rem' }}>{profile.name}</h1>
        </div>
        <Link to="/settings" className="btn btn--secondary btn--sm btn--icon" aria-label={t('nav.settings')}><Cog size={18} /></Link>
      </div>

      {hasSaved ? (
        <div className="card card--gold stack" style={{ gap: 12 }}>
          <div className="flex between">
            <div>
              <p className="eyebrow">{t('home.resume|Resume game')}</p>
              <strong>{saved.cfg.names.red} vs {saved.cfg.names.black}</strong>
              <p className="muted" style={{ fontSize: '.85rem' }}>{saved.paths.length} {t('res.moves|Moves').toLowerCase()}</p>
            </div>
            <button type="button" className="btn btn--ghost btn--sm btn--icon" aria-label={t('home.discard|Discard')} onClick={clearSaved}><X size={18} /></button>
          </div>
          <Button variant="primary" block icon={Play} onClick={resume}>{t('home.continue|Continue')}</Button>
        </div>
      ) : null}

      <div className="card card--gold weave stack" style={{ gap: 12 }}>
        <div>
          <p className="eyebrow">{rankFor(lv.level).name} - {t('home.level|Level')} {lv.level}</p>
          <h2 className="display" style={{ fontSize: '1.4rem' }}>{t('app.tagline')}</h2>
        </div>
        <Button variant="primary" size="lg" block icon={Zap} onClick={quick}>{t('home.quick|Quick Play')}</Button>
      </div>

      <div className="grid2">
        <button type="button" className="card card--press tile" onClick={() => nav('/new?mode=pva')}><Bot size={24} /><strong>{t('mode.pva')}</strong><span className="muted">{t('home.pvaHint|Pick your opponent')}</span></button>
        <button type="button" className="card card--press tile" onClick={() => nav('/new?mode=pvp')}><Users size={24} /><strong>{t('mode.pvp')}</strong><span className="muted">{t('home.pvpHint|Pass and play')}</span></button>
        <button type="button" className="card card--press tile" onClick={() => nav('/tutorial')}><GraduationCap size={24} /><strong>{t('nav.tutorial')}</strong><span className="muted">{t('home.tutHint|Learn step by step')}</span></button>
        <button type="button" className="card card--press tile" onClick={() => nav('/practice')}><Puzzle size={24} /><strong>{t('nav.practice')}</strong><span className="muted">{t('home.pracHint|Tactical puzzles')}</span></button>
      </div>

      <div className="card stack" style={{ gap: 10 }}>
        <div className="flex between"><span className="flex"><Target size={18} aria-hidden="true" /><strong>{t('home.daily|Daily goal')}</strong></span><span className="num muted">{Math.min(goal.played, goal.target)} / {goal.target}</span></div>
        <ProgressBar value={(Math.min(goal.played, goal.target) / goal.target) * 100} label={t('home.daily|Daily goal')} />
        <div className="flex between"><span className="muted" style={{ fontSize: '.8rem' }}>XP {lv.into} / {lv.need}</span><span className="muted" style={{ fontSize: '.8rem' }}>{t('home.level|Level')} {lv.level}</span></div>
        <ProgressBar value={lv.pct} label="XP" />
      </div>

      <section className="stack" style={{ gap: 10 }}>
        <p className="section-title">{t('home.recent|Recent games')}</p>
        {history.length ? history.slice(0, 3).map((m) => (
          <Link key={m.id} to={'/replay/' + m.id} className="card card--press hitem">
            <div className="grow"><div className="hitem__t truncate">{oppName(m)}</div><div className="hitem__s">{fmtDate(m.date, settings.language)} - {m.plies} {t('res.moves|Moves').toLowerCase()}</div></div>
            <ResultChip m={m} />
          </Link>
        )) : <EmptyState icon={Play} title={t('hist.empty|No games yet')} text={t('home.emptyHint|Play your first game and it will show up here.')} />}
      </section>

      <div className="card flex" style={{ alignItems: 'flex-start' }}>
        <Lightbulb size={20} color="var(--gold)" style={{ flex: 'none', marginTop: 2 }} aria-hidden="true" />
        <div><p className="eyebrow">{t('home.tip|Tip of the day')}</p><p className="muted">{tip}</p></div>
      </div>
    </div>
  );
}
