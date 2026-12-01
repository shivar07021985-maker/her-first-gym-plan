import { useEffect } from 'react';
import HistoryScreen from './screens/HistoryScreen';
import HomeScreen from './screens/HomeScreen';
import LibraryScreen from './screens/LibraryScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import SessionScreen from './screens/SessionScreen';
import SettingsScreen from './screens/SettingsScreen';
import SheetScreen from './screens/SheetScreen';
import { navigate, useAppData, useRoute } from './state/store';

const TABS = [
  { path: '/', label: 'Home', ico: '🏠' },
  { path: '/library', label: 'Exercises', ico: '📖' },
  { path: '/history', label: 'History', ico: '📅' },
  { path: '/settings', label: 'Settings', ico: '⚙️' },
];

export default function App() {
  const data = useAppData();
  const route = useRoute();

  useEffect(() => {
    const t = data.settings.theme;
    if (t === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = t;
  }, [data.settings.theme]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);

  if (!data.settings.onboarded && !route.startsWith('/sheet')) return <OnboardingScreen />;

  const inSession = route === '/session' || route.startsWith('/sheet');

  let screen: React.ReactNode;
  if (route === '/session') screen = <SessionScreen />;
  else if (route.startsWith('/sheet')) screen = <SheetScreen only={route.split('/')[2]} />;
  else if (route.startsWith('/library')) screen = <LibraryScreen exerciseId={route.split('/')[2]} />;
  else if (route.startsWith('/history')) screen = <HistoryScreen />;
  else if (route.startsWith('/settings')) screen = <SettingsScreen />;
  else screen = <HomeScreen />;

  return (
    <>
      {screen}
      {!inSession && (
        <nav className="tabbar" aria-label="Main">
          {TABS.map((t) => (
            <button
              key={t.path}
              className={route === t.path || (t.path !== '/' && route.startsWith(t.path)) ? 'active' : ''}
              onClick={() => navigate(t.path)}
              aria-current={route === t.path ? 'page' : undefined}
            >
              <span className="ico" aria-hidden="true">
                {t.ico}
              </span>
              {t.label}
            </button>
          ))}
        </nav>
      )}
    </>
  );
}
