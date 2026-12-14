import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { SettingsProvider } from './state/SettingsContext.jsx';
import { ToastProvider } from './state/ToastContext.jsx';
import { ProfileProvider } from './state/ProfileContext.jsx';
import { PwaProvider } from './state/PwaContext.jsx';
import AppShell from './components/layout/AppShell.jsx';
import ErrorBoundary from './components/layout/ErrorBoundary.jsx';
import RouteSkeleton from './components/skeletons/RouteSkeleton.jsx';

const Home = lazy(() => import('./pages/Home.jsx'));
const Onboarding = lazy(() => import('./pages/Onboarding.jsx'));
const NewGame = lazy(() => import('./pages/NewGame.jsx'));
const Game = lazy(() => import('./pages/Game.jsx'));
const Replay = lazy(() => import('./pages/Replay.jsx'));
const History = lazy(() => import('./pages/History.jsx'));
const Stats = lazy(() => import('./pages/Stats.jsx'));
const Achievements = lazy(() => import('./pages/Achievements.jsx'));
const Leaderboard = lazy(() => import('./pages/Leaderboard.jsx'));
const Practice = lazy(() => import('./pages/Practice.jsx'));
const Tutorial = lazy(() => import('./pages/Tutorial.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));
const Settings = lazy(() => import('./pages/Settings.jsx'));
const Rules = lazy(() => import('./pages/Rules.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

export default function App() {
  return (
    <ErrorBoundary>
      <SettingsProvider>
        <ToastProvider>
          <ProfileProvider>
            <PwaProvider>
              <AppShell>
                <Suspense fallback={<RouteSkeleton />}>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/welcome" element={<Onboarding />} />
                    <Route path="/new" element={<NewGame />} />
                    <Route path="/game" element={<Game />} />
                    <Route path="/replay" element={<Replay />} />
                    <Route path="/replay/:id" element={<Replay />} />
                    <Route path="/history" element={<History />} />
                    <Route path="/stats" element={<Stats />} />
                    <Route path="/achievements" element={<Achievements />} />
                    <Route path="/leaderboard" element={<Leaderboard />} />
                    <Route path="/practice" element={<Practice />} />
                    <Route path="/tutorial" element={<Tutorial />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/rules" element={<Rules />} />
                    <Route path="/about" element={<About />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
              </AppShell>
            </PwaProvider>
          </ProfileProvider>
        </ToastProvider>
      </SettingsProvider>
    </ErrorBoundary>
  );
}
