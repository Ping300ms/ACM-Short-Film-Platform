import { useEffect, useState } from 'react';
import { type Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabaseClient';
import { LoginPage } from './pages/LoginPage';
import { FilmsPage } from './pages/FilmsPage';
import { FestivalsPage } from './pages/FestivalsPage';
import { Sidebar } from './components/Sidebar';
import './App.css';

type Page = 'films' | 'festivals';

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState<Page>('films');

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return <div className="splash">Chargement…</div>;
  }

  if (!session) {
    return <LoginPage />;
  }

  return (
    <div className="admin-layout">
      <Sidebar currentPage={page} onNavigate={setPage} onLogout={handleLogout} />
      <main className="admin-main">
        {page === 'films' ? <FilmsPage /> : <FestivalsPage />}
      </main>
    </div>
  );
}

export default App;
