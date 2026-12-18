import { useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { TabBar } from './components/TabBar/TabBar';
import { TodayPage } from './pages/TodayPage/TodayPage';
import { AppsPage } from './pages/AppsPage/AppsPage';
import { SearchPage } from './pages/SearchPage/SearchPage';
import { FavoritesPage } from './pages/FavoritesPage/FavoritesPage';
import { CategoryPage } from './pages/CategoryPage/CategoryPage';
import { CollectionPage } from './pages/CollectionPage/CollectionPage';
import { AppDetailPage } from './pages/AppDetailPage/AppDetailPage';
import { NotFoundPage } from './pages/NotFoundPage/NotFoundPage';

const TAB_ROUTES = new Set(['/', '/apps', '/search', '/favorites']);

/** Сбрасывает прокрутку к началу при переходе между экранами. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const { pathname } = useLocation();
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const showTabBar = TAB_ROUTES.has(normalized);

  return (
    <div className="app-frame">
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<TodayPage />} />
        <Route path="/apps" element={<AppsPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/category/:slug" element={<CategoryPage />} />
        <Route path="/collection/:id" element={<CollectionPage />} />
        <Route path="/app/:id" element={<AppDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      {showTabBar ? <TabBar /> : null}
    </div>
  );
}

/**
 * HashRouter + относительная база сборки позволяют открывать каталог
 * из любого подпути GitHub Pages без серверной настройки маршрутов.
 */
export default function App() {
  return (
    <HashRouter>
      <AppShell />
    </HashRouter>
  );
}
