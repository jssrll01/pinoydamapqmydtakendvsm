import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeftRight, Play } from 'lucide-react';
import Gate from '../components/ui/Gate.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Segmented from '../components/ui/Segmented.jsx';
import Select from '../components/ui/Select.jsx';
import Button from '../components/ui/Button.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import useT from '../state/useT.js';
import { useSettings } from '../state/SettingsContext.jsx';
import { useProfile } from '../state/ProfileContext.jsx';
import { AI_LEVELS, AI_OPPONENTS, AI_ORDER } from '../engine/ai.js';
import { TIMER_PRESETS } from '../core/defaults.js';
import { TIMER_LABELS, buildCfg } from '../core/session.js';
import { cleanName } from '../core/utils.js';

export default function NewGame() {
  return <Gate variant="form"><NewGameInner /></Gate>;
}

function NewGameInner() {
  const t = useT();
  const nav = useNavigate();
  const [qs] = useSearchParams();
  const { settings } = useSettings();
  const { profile, saved } = useProfile();
  const [mode, setMode] = useState(qs.get('mode') === 'pvp' ? 'pvp' : 'pva');
  const [level, setLevel] = useState(AI_ORDER.includes(qs.get('level')) ? qs.get('level') : settings.defaultDifficulty);
  const [color, setColor] = useState(settings.playerColor);
  const [first, setFirst] = useState(settings.firstMove);
  const [timer, setTimer] = useState(settings.timerPreset);
  const [n1, setN1] = useState(profile.name);
  const [n2, setN2] = useState('Player 2');

  useEffect(() => {
    if (qs.get('quick') === '1') nav('/game', { replace: true, state: { cfg: buildCfg(settings, {}, profile.name) } });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const go = () => nav('/game', {
    state: { cfg: buildCfg(settings, { mode, level, playerColor: color, first, timer, names: { red: cleanName(n1, profile.name), black: cleanName(n2, 'Player 2') } }, profile.name) },
  });
  const colorOpts = [{ value: 'red', label: t('color.red') }, { value: 'black', label: t('color.black') }, { value: 'random', label: t('new.random|Random') }];
  const timerOpts = TIMER_PRESETS.map((p) => ({ value: p.id, label: TIMER_LABELS[p.id] }));
  const r = settings.rules;
  const hasSaved = saved && saved.cfg && saved.paths && saved.paths.length > 0;

  return (
    <div className="stack stagger">
      <PageHeader title={t('new.title|New game')} back />
      <Segmented label="Mode" value={mode} onChange={setMode} options={[{ value: 'pva', label: t('mode.pva') }, { value: 'pvp', label: t('mode.pvp') }]} />

      {mode === 'pva' ? (
        <section className="card stack" style={{ gap: 12 }}>
          <p className="section-title" style={{ margin: 0 }}>{t('new.opponent|Opponent')}</p>
          <div className="oppgrid">
            {AI_ORDER.map((id) => {
              const o = AI_OPPONENTS[id];
              return (
                <button key={id} type="button" aria-pressed={level === id} className={'oppbtn' + (level === id ? ' is-on' : '')} onClick={() => setLevel(id)}>
                  <Avatar id={o.avatar} size={40} />
                  <span className="oppbtn__n">{o.name}</span>
                  <span className="oppbtn__l">{t('level.' + id)} - {AI_LEVELS[id].rating}</span>
                </button>
              );
            })}
          </div>
          <div>
            <span className="label">{t('new.yourColor|Your color')}</span>
            <div className="flex">
              <div className="grow"><Segmented label={t('new.yourColor|Your color')} value={color} options={colorOpts} onChange={setColor} /></div>
              <Button variant="secondary" size="sm" icon={ArrowLeftRight} aria-label={t('new.swap|Swap colors')} onClick={() => setColor((c) => (c === 'red' ? 'black' : 'red'))} />
            </div>
          </div>
        </section>
      ) : (
        <section className="card stack" style={{ gap: 12 }}>
          <div><label className="label" htmlFor="n1">{t('new.player1|Player 1')} ({t('color.red')})</label><input id="n1" className="input" maxLength={20} value={n1} onChange={(e) => setN1(e.target.value)} autoComplete="off" /></div>
          <div><label className="label" htmlFor="n2">{t('new.player2|Player 2')} ({t('color.black')})</label><input id="n2" className="input" maxLength={20} value={n2} onChange={(e) => setN2(e.target.value)} autoComplete="off" /></div>
        </section>
      )}

      <section className="card stack" style={{ gap: 12 }}>
        <div><span className="label">{t('new.firstMove|First to move')}</span><Segmented label={t('new.firstMove|First to move')} value={first} options={colorOpts} onChange={setFirst} /></div>
        <div><span className="label">{t('new.clock|Clock')}</span><Select label={t('new.clock|Clock')} value={timer} options={timerOpts} onChange={setTimer} /></div>
        <div className="pill-row">
          <span className="chip">{t('rule.backwardCapture')}: {r.backwardCapture ? t('common.on') : t('common.off')}</span>
          <span className="chip">{t('rule.majorityCapture')}: {r.majorityCapture ? t('common.on') : t('common.off')}</span>
          <span className="chip">{t('rule.flyingKing')}: {r.flyingKing ? t('common.on') : t('common.off')}</span>
        </div>
      </section>

      {hasSaved ? <p className="muted center" style={{ fontSize: '.82rem' }}>{t('new.replace|Your saved game is replaced as soon as you make the first move.')}</p> : null}
      <Button variant="primary" size="lg" block icon={Play} onClick={go}>{t('new.start|Start game')}</Button>
    </div>
  );
}
