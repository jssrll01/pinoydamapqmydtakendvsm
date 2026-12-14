import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Copy, Download, History as HistIcon, Pause, Play, RefreshCw, Share2, SkipBack, SkipForward } from 'lucide-react';
import Gate from '../components/ui/Gate.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Segmented from '../components/ui/Segmented.jsx';
import Slider from '../components/ui/Slider.jsx';
import Button from '../components/ui/Button.jsx';
import Board from '../components/game/Board.jsx';
import MoveList from '../components/game/MoveList.jsx';
import PlayerBar from '../components/game/PlayerBar.jsx';
import useT from '../state/useT.js';
import { useSettings } from '../state/SettingsContext.jsx';
import { useProfile } from '../state/ProfileContext.jsx';
import { useToast } from '../state/ToastContext.jsx';
import { timelineFromPaths, gameToText } from '../engine/game.js';
import { copyText, downloadFile, fmtDate, shareText } from '../core/utils.js';

export default function Replay() {
  return <Gate variant="board"><ReplayInner /></Gate>;
}

function ReplayInner() {
  const t = useT();
  const nav = useNavigate();
  const { id } = useParams();
  const loc = useLocation();
  const { history } = useProfile();
  const match = (id && history.find((m) => m.id === id)) || (loc.state && loc.state.match && (!id || loc.state.match.id === id) ? loc.state.match : null);
  if (!match) {
    return (
      <div className="stack">
        <PageHeader title={t('replay.title|Replay')} back />
        <EmptyState icon={HistIcon} title={t('replay.none|Game not found')} text={t('replay.noneHint|Pick a finished game from your history.')}
          action={<Button variant="primary" onClick={() => nav('/history')}>{t('nav.history')}</Button>} />
      </div>
    );
  }
  return <ReplayView match={match} />;
}

function ReplayView({ match }) {
  const t = useT();
  const toast = useToast();
  const { settings } = useSettings();
  const tl = useMemo(() => timelineFromPaths(match.rules, { turn: match.rules.firstMover || 'red' }, match.paths), [match]);
  const total = tl.moves.length;
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [flip, setFlip] = useState(false);
  const st = tl.states[i];

  useEffect(() => {
    if (!playing) return undefined;
    if (i >= total) { setPlaying(false); return undefined; }
    const id = setTimeout(() => setI((x) => Math.min(total, x + 1)), 1100 / speed);
    return () => clearTimeout(id);
  }, [playing, i, total, speed]);

  const hop = settings.animationLevel === 'off' ? 0 : 200 / settings.animationSpeed;
  const notation = () => gameToText({
    red: match.red, black: match.black, date: new Date(match.date).toISOString().slice(0, 10),
    result: match.winner === 'red' ? '1-0' : match.winner === 'black' ? '0-1' : '1/2-1/2',
  }, tl.moves);
  const bottom = flip ? 'black' : 'red';
  const top = bottom === 'red' ? 'black' : 'red';
  const names = { red: match.red, black: match.black };
  const bar = (c) => <PlayerBar name={names[c]} color={c} avatar={c === 'red' ? 'crown' : 'swords'} active={false} captured={st.captures[c]} sub={match.winner === c ? t('replay.winner|Winner') : ''} />;

  return (
    <div className="stack">
      <PageHeader title={t('replay.title|Replay')} subtitle={fmtDate(match.date, settings.language) + ' - ' + t('reason.' + match.reason)} back
        actions={<Button size="sm" variant="secondary" icon={RefreshCw} aria-label={t('game.flip|Flip board')} onClick={() => setFlip((f) => !f)} />} />
      {bar(top)}
      <Board board={st.board} ply={i} lastMove={st.lastMove} interactive={false} flipped={flip} settings={settings} hop={hop} />
      {bar(bottom)}
      {total > 0 ? <Slider label="Move" min={0} max={total} value={i} onChange={(v) => { setPlaying(false); setI(v); }} format={(v) => v + ' / ' + total} /> : null}
      <div className="flex" style={{ justifyContent: 'center' }}>
        <Button variant="secondary" icon={SkipBack} aria-label="First" disabled={i === 0} onClick={() => { setPlaying(false); setI(0); }} />
        <Button variant="secondary" icon={ChevronLeft} aria-label="Previous" disabled={i === 0} onClick={() => { setPlaying(false); setI((x) => Math.max(0, x - 1)); }} />
        <Button variant="primary" icon={playing ? Pause : Play} aria-label={playing ? 'Pause' : 'Play'} disabled={total === 0} onClick={() => { if (!playing && i >= total) setI(0); setPlaying((p) => !p); }} />
        <Button variant="secondary" icon={ChevronRight} aria-label="Next" disabled={i >= total} onClick={() => { setPlaying(false); setI((x) => Math.min(total, x + 1)); }} />
        <Button variant="secondary" icon={SkipForward} aria-label="Last" disabled={i >= total} onClick={() => { setPlaying(false); setI(total); }} />
      </div>
      <div><span className="label">{t('replay.speed|Speed')}</span>
        <Segmented label={t('replay.speed|Speed')} value={speed} onChange={setSpeed} options={[{ value: 0.5, label: '0.5x' }, { value: 1, label: '1x' }, { value: 2, label: '2x' }, { value: 4, label: '4x' }]} />
      </div>
      <div className="card"><MoveList moves={tl.moves} cursor={i} onSeek={(n) => { setPlaying(false); setI(n); }} /></div>
      <div className="grid3">
        <Button size="sm" icon={Share2} onClick={async () => { const r = await shareText({ title: t('app.name'), text: notation() }); if (r === 'copied') toast.success(t('common.copied')); }}>{t('common.share')}</Button>
        <Button size="sm" icon={Copy} onClick={async () => { if (await copyText(notation())) toast.success(t('common.copied')); }}>{t('common.copy')}</Button>
        <Button size="sm" icon={Download} onClick={() => downloadFile('pinoy-dama-' + match.id + '.json', JSON.stringify(match, null, 2))}>JSON</Button>
      </div>
    </div>
  );
}
