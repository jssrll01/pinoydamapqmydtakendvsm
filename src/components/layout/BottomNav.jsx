import { memo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { BarChart3, History, Home, Swords, User } from 'lucide-react';
import useT from '../../state/useT.js';

const ITEMS = [
  { to: '/', icon: Home, key: 'nav.home' },
  { to: '/new', icon: Swords, key: 'nav.play' },
  { to: '/history', icon: History, key: 'nav.history' },
  { to: '/stats', icon: BarChart3, key: 'nav.stats' },
  { to: '/profile', icon: User, key: 'nav.profile' },
];

function BottomNav() {
  const { pathname } = useLocation();
  const t = useT();
  const active = ITEMS.findIndex((i) => (i.to === '/' ? pathname === '/' : pathname.startsWith(i.to)));
  return (
    <nav className="bnav" aria-label="Main">
      <div className="bnav__inner">
        <span className="bnav__ind" aria-hidden="true" style={{ transform: 'translateX(' + Math.max(active, 0) * 100 + '%)', opacity: active < 0 ? 0 : 1 }} />
        {ITEMS.map((it, i) => {
          const Ic = it.icon;
          return (
            <NavLink key={it.to} to={it.to} end={it.to === '/'} className={'bnav__item' + (i === active ? ' is-active' : '')}>
              <Ic size={22} strokeWidth={i === active ? 2.4 : 1.8} aria-hidden="true" />
              <span>{t(it.key)}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
export default memo(BottomNav);
