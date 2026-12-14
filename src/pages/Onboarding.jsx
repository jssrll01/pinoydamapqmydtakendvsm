import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Crown, GraduationCap, Play } from 'lucide-react';
import Gate from '../components/ui/Gate.jsx';
import Button from '../components/ui/Button.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Segmented from '../components/ui/Segmented.jsx';
import useT from '../state/useT.js';
import { useSettings } from '../state/SettingsContext.jsx';
import { useProfile } from '../state/ProfileContext.jsx';
import { AVATARS } from '../core/avatars.js';
import { cleanName } from '../core/utils.js';

export default function Onboarding() {
  return <Gate variant="form" ms={200}><OnboardingInner /></Gate>;
}

function OnboardingInner() {
  const t = useT();
  const nav = useNavigate();
  const { settings, update } = useSettings();
  const { profile, updateProfile, updateProgress } = useProfile();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(profile.name === 'Player 1' ? '' : profile.name);
  const [avatar, setAvatar] = useState(profile.avatar);

  const finish = (to) => {
    updateProfile({ name: cleanName(name, 'Player 1'), avatar });
    updateProgress((p) => ({ ...p, onboarded: true }));
    nav(to, { replace: true });
  };

  return (
    <div className="onb">
      <div className="dots" aria-hidden="true">{[0, 1, 2].map((i) => <span key={i} className={'dotp' + (i === step ? ' is-on' : i < step ? ' is-done' : '')} />)}</div>
      {step === 0 ? (
        <>
          <div className="hero-ic weave"><Crown size={44} aria-hidden="true" /></div>
          <div><h1 className="display">{t('app.name')}</h1><p style={{ margin: '8px auto 0' }}>{t('app.tagline')}</p></div>
          <Button variant="primary" size="lg" block onClick={() => setStep(1)}>{t('common.next')}</Button>
          <Button variant="ghost" onClick={() => finish('/')}>{t('welcome.skip|Skip')}</Button>
        </>
      ) : null}
      {step === 1 ? (
        <>
          <h1 className="display">{t('welcome.who|Who is playing?')}</h1>
          <div className="stack">
            <div>
              <label className="label" htmlFor="pname">{t('prof.name|Player name')}</label>
              <input id="pname" className="input" maxLength={20} value={name} onChange={(e) => setName(e.target.value)} placeholder="Player 1" autoComplete="off" />
            </div>
            <div>
              <span className="label">{t('prof.avatar|Avatar')}</span>
              <div className="avgrid">{AVATARS.map((a) => <button key={a.id} type="button" aria-label={a.id} aria-pressed={avatar === a.id} className={'avatar avatar--pick' + (avatar === a.id ? ' is-on' : '')} style={{ '--sz': '100%', aspectRatio: '1' }} onClick={() => setAvatar(a.id)}><Avatar id={a.id} size={0} style={{ display: 'none' }} /><a.icon size={20} aria-hidden="true" /></button>)}</div>
            </div>
            <div>
              <span className="label">{t('set.language|Language')}</span>
              <Segmented label={t('set.language|Language')} value={settings.language} options={[{ value: 'en', label: 'English' }, { value: 'tl', label: 'Tagalog' }]} onChange={(v) => update({ language: v })} />
            </div>
          </div>
          <Button variant="primary" size="lg" block onClick={() => setStep(2)}>{t('common.next')}</Button>
        </>
      ) : null}
      {step === 2 ? (
        <>
          <div className="hero-ic weave"><GraduationCap size={44} aria-hidden="true" /></div>
          <div><h1 className="display">{t('welcome.learn|New to Dama?')}</h1><p style={{ margin: '8px auto 0' }}>{t('welcome.learnHint|The interactive tutorial takes about five minutes.')}</p></div>
          <Button variant="primary" size="lg" block icon={GraduationCap} onClick={() => finish('/tutorial')}>{t('nav.tutorial')}</Button>
          <Button block icon={Play} onClick={() => finish('/')}>{t('welcome.play|Play now')}</Button>
        </>
      ) : null}
    </div>
  );
}
