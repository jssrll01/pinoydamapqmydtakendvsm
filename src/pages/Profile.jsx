import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Check, ChevronRight, GraduationCap, Info, Medal, Plus, Puzzle, Settings as Cog, Trash2, Trophy } from 'lucide-react';
import Gate from '../components/ui/Gate.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Button from '../components/ui/Button.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import useT from '../state/useT.js';
import { useProfile } from '../state/ProfileContext.jsx';
import { useToast } from '../state/ToastContext.jsx';
import { AVATARS } from '../core/avatars.js';
import { levelInfo, rankFor } from '../core/achievements.js';
import { cleanName } from '../core/utils.js';

export default function Profile() {
  return <Gate variant="form"><ProfileInner /></Gate>;
}

function ProfileInner() {
  const t = useT();
  const toast = useToast();
  const { profiles, profile, progress, updateProfile, createProfile, switchProfile, deleteProfile } = useProfile();
  const [name, setName] = useState(profile.name);
  const [newName, setNewName] = useState('');
  const [del, setDel] = useState(null);
  useEffect(() => { setName(profile.name); }, [profile.id, profile.name]);
  const lv = levelInfo(progress.xp);

  const links = [
    { to: '/achievements', icon: Medal, label: t('nav.achievements') },
    { to: '/leaderboard', icon: Trophy, label: t('nav.leaderboard') },
    { to: '/practice', icon: Puzzle, label: t('nav.practice') },
    { to: '/tutorial', icon: GraduationCap, label: t('nav.tutorial') },
    { to: '/rules', icon: BookOpen, label: t('nav.rules') },
    { to: '/settings', icon: Cog, label: t('nav.settings') },
    { to: '/about', icon: Info, label: t('nav.about') },
  ];

  return (
    <div className="stack stagger">
      <PageHeader title={t('prof.title|Profile')} />
      <div className="card card--gold stack" style={{ gap: 14 }}>
        <div className="flex">
          <Avatar id={profile.avatar} size={60} />
          <div className="grow"><p className="eyebrow">{rankFor(lv.level).name}</p><strong className="display" style={{ fontSize: '1.4rem' }}>{profile.name}</strong></div>
          <span className="chip chip--gold">{t('home.level|Level')} {lv.level}</span>
        </div>
        <ProgressBar value={lv.pct} label="XP" />
        <div>
          <label className="label" htmlFor="pn">{t('prof.name|Player name')}</label>
          <div className="flex">
            <input id="pn" className="input" maxLength={20} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
            <Button variant="primary" icon={Check} aria-label={t('common.save')} disabled={cleanName(name, '') === '' || cleanName(name) === profile.name}
              onClick={() => { updateProfile({ name: cleanName(name) }); toast.success(t('prof.saved|Profile saved')); }} />
          </div>
        </div>
        <div>
          <span className="label">{t('prof.avatar|Avatar')}</span>
          <div className="avgrid">
            {AVATARS.map((a) => (
              <button key={a.id} type="button" aria-label={a.id} aria-pressed={profile.avatar === a.id} className={'avatar avatar--pick' + (profile.avatar === a.id ? ' is-on' : '')}
                style={{ '--sz': '100%', aspectRatio: '1' }} onClick={() => updateProfile({ avatar: a.id })}><a.icon size={20} aria-hidden="true" /></button>
            ))}
          </div>
        </div>
      </div>

      <section className="card">
        <p className="section-title" style={{ marginTop: 0 }}>{t('prof.profiles|Local profiles')}</p>
        {profiles.list.map((p) => (
          <div key={p.id} className="srow">
            <div className="flex grow"><Avatar id={p.avatar} size={36} /><span className="truncate"><strong>{p.name}</strong></span>{p.id === profile.id ? <span className="chip chip--gold">{t('prof.active|Active')}</span> : null}</div>
            <div className="flex" style={{ gap: 6 }}>
              {p.id !== profile.id ? <Button size="sm" onClick={() => switchProfile(p.id)}>{t('prof.switch|Switch')}</Button> : null}
              {profiles.list.length > 1 ? <button type="button" className="btn btn--ghost btn--sm btn--icon" aria-label={t('common.delete')} onClick={() => setDel(p)}><Trash2 size={16} /></button> : null}
            </div>
          </div>
        ))}
        {profiles.list.length < 12 ? (
          <div className="flex" style={{ marginTop: 12 }}>
            <input className="input" maxLength={20} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder={t('prof.newName|New profile name')} aria-label={t('prof.newName|New profile name')} autoComplete="off" />
            <Button icon={Plus} aria-label={t('prof.add|Add profile')} disabled={!newName.trim()} onClick={() => { createProfile(newName, 'crown'); setNewName(''); toast.success(t('prof.created|Profile created')); }} />
          </div>
        ) : null}
      </section>

      <section className="card">
        {links.map((l) => (
          <Link key={l.to} to={l.to} className="menu__item"><l.icon size={18} aria-hidden="true" /><span>{l.label}</span><ChevronRight size={18} className="chev" aria-hidden="true" /></Link>
        ))}
      </section>

      <ConfirmDialog open={!!del} danger title={t('common.delete')} message={t('prof.delAsk|Delete this profile and all of its stats and history?')}
        onCancel={() => setDel(null)} onConfirm={() => { deleteProfile(del.id); setDel(null); }} />
    </div>
  );
}
