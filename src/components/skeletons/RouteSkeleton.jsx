import { useLocation } from 'react-router-dom';
import { Sk } from '../ui/Skeleton.jsx';

function Head() {
  return (
    <div style={{ display: 'grid', gap: 8, marginBottom: 24 }}>
      <Sk w="30%" h={12} /><Sk w="62%" h={32} /><Sk w="45%" h={14} />
    </div>
  );
}

const layouts = {
  home: () => (
    <div className="stack">
      <div className="flex"><Sk w={48} h={48} round /><div className="grow" style={{ display: 'grid', gap: 8 }}><Sk w="40%" h={14} /><Sk w="65%" h={22} /></div></div>
      <Sk h={168} r={16} />
      <div className="grid2"><Sk h={96} r={16} /><Sk h={96} r={16} /></div>
      <div className="grid2"><Sk h={84} r={16} /><Sk h={84} r={16} /></div>
    </div>
  ),
  board: () => (
    <div className="stack" style={{ alignItems: 'center' }}>
      <div className="flex between" style={{ width: '100%' }}><Sk w="38%" h={44} r={12} /><Sk w="38%" h={44} r={12} /></div>
      <Sk h="min(92vw,560px)" w="min(92vw,560px)" r={14} />
      <div className="flex" style={{ width: '100%' }}><Sk h={48} r={12} /><Sk h={48} r={12} /><Sk h={48} r={12} /></div>
    </div>
  ),
  stats: () => (
    <div className="stack">
      <Head />
      <div className="grid2"><Sk h={84} r={16} /><Sk h={84} r={16} /><Sk h={84} r={16} /><Sk h={84} r={16} /></div>
      <Sk h={190} r={16} /><Sk h={120} r={16} />
    </div>
  ),
  list: () => (
    <div className="stack">
      <Head />
      <Sk h={48} r={10} />
      {Array.from({ length: 5 }, (_, i) => <Sk key={i} h={76} r={16} />)}
    </div>
  ),
  form: () => (
    <div className="stack">
      <Head />
      {Array.from({ length: 4 }, (_, i) => <Sk key={i} h={64} r={16} />)}
    </div>
  ),
};

function pick(p) {
  if (p === '/') return 'home';
  if (/^\/(game|replay|practice|tutorial)/.test(p)) return 'board';
  if (/^\/(stats|leaderboard)/.test(p)) return 'stats';
  if (/^\/(history|achievements)/.test(p)) return 'list';
  return 'form';
}

export function PageSkeleton({ variant }) {
  const L = layouts[variant] || layouts.form;
  return <div role="status" aria-label="Loading"><L /></div>;
}

export default function RouteSkeleton() {
  const { pathname } = useLocation();
  return <PageSkeleton variant={pick(pathname)} />;
}
