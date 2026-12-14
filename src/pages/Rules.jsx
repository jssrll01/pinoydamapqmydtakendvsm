import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Crown, GraduationCap, Handshake, LayoutGrid, Lightbulb, Move, Repeat, Swords, Trophy } from 'lucide-react';
import Gate from '../components/ui/Gate.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Segmented from '../components/ui/Segmented.jsx';
import Button from '../components/ui/Button.jsx';
import useT from '../state/useT.js';
import { useSettings } from '../state/SettingsContext.jsx';
import { TIPS } from '../core/tips.js';

const SECTIONS = [
  { icon: LayoutGrid, title: 'The board', text: 'Filipino Dama is played on an 8 by 8 board using only the 32 dark squares. Each player starts with 12 pieces on the three rows nearest to them. Red starts at the bottom and moves first.' },
  { icon: Move, title: 'Moving', text: 'A regular piece moves one square diagonally forward onto an empty dark square. It never moves sideways or straight.' },
  { icon: Swords, title: 'Capturing', text: 'Jump diagonally over an enemy piece that has an empty square directly behind it. The jumped piece is removed. With the default rules a regular piece may also capture backward.' },
  { icon: AlertTriangle, title: 'Captures are compulsory', text: 'If you can capture you must capture. You cannot choose a quiet move instead. If several captures exist you may choose which one to play, unless the majority-capture variant is on.' },
  { icon: Repeat, title: 'Multi-jumps', text: 'After a jump, if the same piece can jump again it must continue until the chain ends. A captured piece is removed only when the chain finishes, and no piece can be jumped twice.' },
  { icon: Crown, title: 'The Dama', text: 'A piece that ends its turn on the far row becomes a Dama, shown with a gold crown. A Dama moves any distance along a diagonal. It captures from a distance and may land on any empty square behind the captured piece. A piece that only passes through the far row during a chain is not promoted unless the chain ends there.' },
  { icon: Trophy, title: 'Winning', text: 'You win when your opponent has no pieces left or has no legal move. Running out of time on a clock also loses the game.' },
  { icon: Handshake, title: 'Drawing', text: 'A game is drawn by repetition of the same position, after the draw move limit without a capture or regular-piece move, or when both players agree.' },
];

export default function Rules() {
  return <Gate variant="form"><RulesInner /></Gate>;
}

function RulesInner() {
  const t = useT();
  const nav = useNavigate();
  const { settings } = useSettings();
  const [tab, setTab] = useState('rules');
  const r = settings.rules;
  const on = (v) => (v ? t('common.on') : t('common.off'));
  return (
    <div className="stack stagger">
      <PageHeader title={t('rules.title|Rules and help')} back />
      <Segmented label="Tabs" value={tab} onChange={setTab} options={[{ value: 'rules', label: t('nav.rules') }, { value: 'tips', label: t('rules.tips|Tips') }]} />
      {tab === 'rules' ? (
        <>
          <Button variant="primary" icon={GraduationCap} block onClick={() => nav('/tutorial')}>{t('rules.replayTut|Replay the interactive tutorial')}</Button>
          {SECTIONS.map((s) => (
            <section key={s.title} className="card rule"><h3><s.icon size={20} aria-hidden="true" />{s.title}</h3><p>{s.text}</p></section>
          ))}
          <section className="card">
            <p className="section-title" style={{ marginTop: 0 }}>{t('rules.active|Your active variants')}</p>
            <div className="kv"><span>{t('rule.backwardCapture')}</span><strong>{on(r.backwardCapture)}</strong></div>
            <div className="kv"><span>{t('rule.majorityCapture')}</span><strong>{on(r.majorityCapture)}</strong></div>
            <div className="kv"><span>{t('rule.flyingKing')}</span><strong>{on(r.flyingKing)}</strong></div>
            <div className="kv"><span>{t('rule.drawMoveLimit')}</span><strong>{r.drawMoveLimit}</strong></div>
            <div className="kv"><span>{t('rule.repetitionLimit')}</span><strong>{r.repetitionLimit}</strong></div>
            <Button size="sm" style={{ marginTop: 12 }} onClick={() => nav('/settings')}>{t('nav.settings')}</Button>
          </section>
        </>
      ) : (
        TIPS.map((tip) => <div key={tip} className="card flex" style={{ alignItems: 'flex-start' }}><Lightbulb size={20} color="var(--gold)" style={{ flex: 'none', marginTop: 2 }} aria-hidden="true" /><p className="muted">{tip}</p></div>)
      )}
    </div>
  );
}
