import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter, Link, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import HomePage from './pages/Home';
import MonitorPage from './pages/Monitor';
import RegulationsPage from './pages/Regulations';
import WorkbenchPage from './pages/Workbench';
import WorkbenchDetailPage from './pages/WorkbenchDetail';
import { AppStoreProvider } from './store/AppStore';
import './styles.css';

function NotFound() {
  return (
    <div className="page">
      <div className="empty-state panel">
        <div className="empty-state-icon"><span aria-hidden="true">404</span></div>
        <h2>这个页面不存在</h2>
        <p>链接可能已失效，返回首页继续查看合规工作台。</p>
        <Link className="btn btn--primary" to="/">返回首页</Link>
      </div>
    </div>
  );
}

function AppRoutes() {
  return (
    <AppStoreProvider>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/workbench" element={<WorkbenchPage />} />
          <Route path="/workbench/:skuId" element={<WorkbenchDetailPage />} />
          <Route path="/monitor" element={<MonitorPage />} />
          <Route path="/regulations" element={<RegulationsPage />} />
          <Route path="/regulations/:regId" element={<RegulationsPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AppStoreProvider>
  );
}

// The local demo uses clean BrowserRouter URLs. The GitHub Pages sub-site is
// served from a static subfolder, so its production build uses hash routing to
// keep every deep link refreshable without server-side rewrites.
const useHashRouting = import.meta.env.VITE_HASH_ROUTER === '1';
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {useHashRouting ? (
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    ) : (
      <BrowserRouter basename={basePath === '/' ? undefined : basePath}>
        <AppRoutes />
      </BrowserRouter>
    )}
  </StrictMode>,
);
