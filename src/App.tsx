import { useEffect, useState } from 'react';
import { HomePage } from './pages/HomePage';
import { ReportPage } from './pages/ReportPage';

function parseRoute(pathname: string): { page: 'home' } | { page: 'report'; token: string } {
  const match = pathname.match(/^\/report\/([^/?#]+)/);
  if (match && match[1]) {
    return { page: 'report', token: decodeURIComponent(match[1]) };
  }
  return { page: 'home' };
}

export default function App() {
  const [route, setRoute] = useState(() => parseRoute(window.location.pathname));

  useEffect(() => {
    const onPop = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setRoute(parseRoute(path));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (route.page === 'report') {
    return <ReportPage token={route.token} onBackHome={() => navigate('/')} />;
  }

  return <HomePage onOpenReport={(token) => navigate(`/report/${encodeURIComponent(token)}`)} />;
}
