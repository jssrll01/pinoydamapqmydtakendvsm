import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import BottomNav from './BottomNav.jsx';
import OfflineIndicator from './OfflineIndicator.jsx';
import InstallBanner from './InstallBanner.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';

const WIDE = /^\/(game|replay|practice|tutorial|stats|leaderboard)/;
const NO_NAV = /^\/(game|welcome)/;

export default function AppShell({ children }) {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const nav = !NO_NAV.test(pathname);
  return (
    <div className="app">
      <OfflineIndicator />
      <main id="main" className={'main' + (WIDE.test(pathname) ? ' main--wide' : '') + (nav ? '' : ' main--nonav')}>
        {pathname === '/' ? <InstallBanner /> : null}
        <ErrorBoundary resetKey={pathname}>
          <div key={pathname} className="page">{children}</div>
        </ErrorBoundary>
      </main>
      {nav ? <BottomNav /> : null}
    </div>
  );
}
