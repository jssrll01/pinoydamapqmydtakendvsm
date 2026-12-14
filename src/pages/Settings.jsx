import { useRef, useState } from 'react';
import { Download, RotateCcw, Trash2, Upload, Wrench } from 'lucide-react';
import Gate from '../components/ui/Gate.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Toggle from '../components/ui/Toggle.jsx';
import Slider from '../components/ui/Slider.jsx';
import Select from '../components/ui/Select.jsx';
import Segmented from '../components/ui/Segmented.jsx';
import Button from '../components/ui/Button.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import Board from '../components/game/Board.jsx';
import useT from '../state/useT.js';
import { useSettings } from '../state/SettingsContext.jsx';
import { useProfile } from '../state/ProfileContext.jsx';
import { useToast } from '../state/ToastContext.jsx';
import { BOARD_THEMES, PIECE_PAIRS, PIECE_STYLES } from '../core/themes.js';
import { TIMER_PRESETS } from '../core/defaults.js';
import { TIMER_LABELS } from '../core/session.js';
import { AI_ORDER } from '../engine/ai.js';
import { boardFromSetup } from '../engine/board.js';
import { storage } from '../core/storage.js';
import { downloadFile } from '../core/utils.js';

const PREVIEW = boardFromSetup({ red: ['c3', 'e3', 'd4'], redKings: ['b6'], black: ['f6', 'g7', 'e5'], blackKings: ['h2'] });
const PREVIEW_SET = { showCoords: false, showLastMove: false };

function Row({ title, hint, children, wide }) {
  return (
    <div className="srow">
      <div className="srow__text"><div className="srow__title">{title}</div>{hint ? <div className="srow__hint">{hint}</div> : null}</div>
      <div className={'srow__ctl' + (wide ? ' srow__ctl--wide' : '')}>{children}</div>
    </div>
  );
}
function Section({ title, children }) {
  return <section className="card"><p className="section-title" style={{ marginTop: 0 }}>{title}</p>{children}</section>;
}

export default function Settings() {
  return <Gate variant="form"><SettingsInner /></Gate>;
}

function SettingsInner() {
  const t = useT();
  const toast = useToast();
  const { settings: s, update, reset } = useSettings();
  const { resetProgress } = useProfile();
  const [dlg, setDlg] = useState(null);
  const fileRef = useRef(null);
  const close = () => setDlg(null);
  const tog = (key, title, hint) => <Row title={title} hint={hint}><Toggle checked={s[key]} onChange={(v) => update({ [key]: v })} label={title} /></Row>;
  const rtog = (key) => <Row title={t('rule.' + key)} hint={t('rule.' + key + '.hint')}><Toggle checked={s.rules[key]} onChange={(v) => update({ rules: { [key]: v } })} label={t('rule.' + key)} /></Row>;
  const colorOpts = [{ value: 'red', label: t('color.red') }, { value: 'black', label: t('color.black') }, { value: 'random', label: t('new.random|Random') }];

  const doExport = () => {
    const ok = downloadFile('pinoy-dama-backup.json', storage.exportAll());
    if (ok) toast.success(t('set.exported|Backup exported')); else toast.error(t('set.exportFail|Could not export'));
  };
  const onFile = (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      storage.flush();
      const r = storage.importAll(String(rd.result));
      if (r.ok) { toast.success(t('set.imported|Imported {n} items', { n: r.count })); setTimeout(() => window.location.reload(), 700); }
      else toast.error(t('set.importFail|That file is not a valid backup'));
    };
    rd.onerror = () => toast.error(t('set.importFail|That file is not a valid backup'));
    rd.readAsText(f);
  };

  return (
    <div className="stack stagger">
      <PageHeader title={t('set.title|Settings')} back />

      <Section title={t('set.appearance|Appearance')}>
        <div className="preview" style={{ marginBottom: 12 }}><Board board={PREVIEW} settings={PREVIEW_SET} hop={0} label="Preview" /></div>
        <Row title={t('set.language|Language')}><Segmented label={t('set.language|Language')} value={s.language} onChange={(v) => update({ language: v })} options={[{ value: 'en', label: 'EN' }, { value: 'tl', label: 'TL' }]} /></Row>
        <Row title={t('set.density|Layout density')} wide><Segmented label={t('set.density|Layout density')} value={s.density} onChange={(v) => update({ density: v })} options={[{ value: 'compact', label: t('set.compact|Compact') }, { value: 'comfortable', label: t('set.comfy|Normal') }, { value: 'spacious', label: t('set.spacious|Roomy') }]} /></Row>
        <Row title={t('set.fontSize|Font size')} wide><Segmented label={t('set.fontSize|Font size')} value={s.fontSize} onChange={(v) => update({ fontSize: v })} options={[{ value: 'sm', label: 'A-' }, { value: 'md', label: 'A' }, { value: 'lg', label: 'A+' }]} /></Row>
        <div style={{ padding: '12px 0' }}>
          <span className="label">{t('set.boardTheme|Board theme')}</span>
          <div className="sw">{Object.values(BOARD_THEMES).map((th) => (
            <button key={th.id} type="button" aria-pressed={s.boardTheme === th.id} className={'swbtn' + (s.boardTheme === th.id ? ' is-on' : '')} onClick={() => update({ boardTheme: th.id })}>
              <span className="swbtn__chip"><i style={{ background: th.light }} /><i style={{ background: th.dark }} /></span>{th.name}
            </button>
          ))}</div>
        </div>
        <div style={{ padding: '0 0 12px' }}>
          <span className="label">{t('set.pieceColors|Piece colors')}</span>
          <div className="sw">{Object.values(PIECE_PAIRS).map((pp) => (
            <button key={pp.id} type="button" aria-pressed={s.piecePair === pp.id} className={'swbtn' + (s.piecePair === pp.id ? ' is-on' : '')} onClick={() => update({ piecePair: pp.id })}>
              <span className="swbtn__chip"><i style={{ background: pp.red[0] }} /><i style={{ background: pp.black[0] }} /></span>{pp.name}
            </button>
          ))}</div>
        </div>
        <Row title={t('set.pieceStyle|Piece style')} wide><Segmented label={t('set.pieceStyle|Piece style')} value={s.pieceStyle} onChange={(v) => update({ pieceStyle: v })} options={PIECE_STYLES.map((p) => ({ value: p, label: p.charAt(0).toUpperCase() + p.slice(1) }))} /></Row>
        <Row title={t('set.animation|Animation level')} wide><Segmented label={t('set.animation|Animation level')} value={s.animationLevel} onChange={(v) => update({ animationLevel: v })} options={[{ value: 'full', label: t('set.full|Full') }, { value: 'reduced', label: t('set.reduced|Reduced') }, { value: 'off', label: t('common.off') }]} /></Row>
        <Row title={t('set.animSpeed|Animation speed')} wide><Slider label={t('set.animSpeed|Animation speed')} min={0.5} max={2} step={0.25} value={s.animationSpeed} onChange={(v) => update({ animationSpeed: v })} format={(v) => v + 'x'} /></Row>
      </Section>

      <Section title={t('set.gameplay|Gameplay')}>
        {tog('showLegalMoves', t('set.legal|Show legal moves'))}
        {tog('showCoords', t('set.coords|Show coordinates'))}
        {tog('showLastMove', t('set.last|Highlight last move'))}
        {tog('highlightForced', t('set.forced|Highlight forced captures'))}
        {tog('confirmMoves', t('set.confirm|Confirm moves'), t('set.confirmHint|Ask before each move is played'))}
        {tog('moveClock', t('set.moveClock|Move clock'), t('set.moveClockHint|Show time spent on the current move'))}
        <Row title={t('set.aiDelay|AI thinking delay')} wide><Slider label={t('set.aiDelay|AI thinking delay')} min={0} max={2500} step={100} value={s.aiDelay} onChange={(v) => update({ aiDelay: v })} format={(v) => v + ' ms'} /></Row>
        <Row title={t('set.defLevel|Default difficulty')}><Select label={t('set.defLevel|Default difficulty')} value={s.defaultDifficulty} onChange={(v) => update({ defaultDifficulty: v })} options={AI_ORDER.map((id) => ({ value: id, label: t('level.' + id) }))} /></Row>
        <Row title={t('set.myColor|My color')} wide><Segmented label={t('set.myColor|My color')} value={s.playerColor} onChange={(v) => update({ playerColor: v })} options={colorOpts} /></Row>
        <Row title={t('rule.firstMover')} wide><Segmented label={t('rule.firstMover')} value={s.firstMove} onChange={(v) => update({ firstMove: v })} options={colorOpts} /></Row>
        <Row title={t('set.timer|Timer preset')}><Select label={t('set.timer|Timer preset')} value={s.timerPreset} onChange={(v) => update({ timerPreset: v })} options={TIMER_PRESETS.map((p) => ({ value: p.id, label: TIMER_LABELS[p.id] }))} /></Row>
      </Section>

      <Section title={t('set.variants|Rule variants')}>
        {rtog('backwardCapture')}
        {rtog('majorityCapture')}
        {rtog('flyingKing')}
        <Row title={t('rule.drawMoveLimit')} hint={t('rule.drawMoveLimit.hint')} wide><Slider label={t('rule.drawMoveLimit')} min={10} max={200} step={5} value={s.rules.drawMoveLimit} onChange={(v) => update({ rules: { drawMoveLimit: v } })} /></Row>
        <Row title={t('rule.repetitionLimit')} hint={t('rule.repetitionLimit.hint')} wide><Slider label={t('rule.repetitionLimit')} min={2} max={5} step={1} value={s.rules.repetitionLimit} onChange={(v) => update({ rules: { repetitionLimit: v } })} /></Row>
      </Section>

      <Section title={t('set.audio|Sound and haptics')}>
        {tog('sound', t('set.sound|Sound effects'))}
        <Row title={t('set.volume|Volume')} wide><Slider label={t('set.volume|Volume')} min={0} max={1} step={0.05} value={s.volume} onChange={(v) => update({ volume: v })} format={(v) => Math.round(v * 100) + '%'} /></Row>
        {tog('haptics', t('set.haptics|Haptic feedback'))}
      </Section>

      <Section title={t('set.data|Data')}>
        <div className="stack" style={{ gap: 10 }}>
          <div className="grid2">
            <Button icon={Download} onClick={doExport}>{t('common.export')}</Button>
            <Button icon={Upload} onClick={() => fileRef.current && fileRef.current.click()}>{t('common.import')}</Button>
          </div>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onFile} />
          <Button icon={Wrench} onClick={() => { const n = storage.repair(); toast.info(t('set.repaired|Repaired {n} items', { n })); }}>{t('error.repair')}</Button>
          <Button icon={RotateCcw} onClick={() => setDlg('settings')}>{t('set.resetSettings|Reset settings')}</Button>
          <Button variant="danger" icon={RotateCcw} onClick={() => setDlg('progress')}>{t('set.resetProgress|Reset progress')}</Button>
          <Button variant="danger" icon={Trash2} onClick={() => setDlg('all')}>{t('set.clearAll|Clear all data')}</Button>
        </div>
      </Section>

      <ConfirmDialog open={dlg === 'settings'} title={t('set.resetSettings|Reset settings')} message={t('set.resetSettingsAsk|Restore all settings to their defaults?')} onCancel={close} onConfirm={() => { reset(); close(); toast.success(t('set.done|Done')); }} />
      <ConfirmDialog open={dlg === 'progress'} danger title={t('set.resetProgress|Reset progress')} message={t('set.resetProgressAsk|This erases stats, history, XP and achievements for the active profile.')} onCancel={close} onConfirm={() => { resetProgress(); close(); toast.success(t('set.done|Done')); }} />
      <ConfirmDialog open={dlg === 'all'} danger title={t('set.clearAll|Clear all data')} message={t('set.clearAllAsk|This deletes every profile, setting and saved game on this device.')} onCancel={close} onConfirm={() => { storage.clearAll(); window.location.assign('/'); }} />
    </div>
  );
}
