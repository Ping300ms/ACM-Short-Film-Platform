import { useEffect, useState } from 'react';
import { supabase } from './lib/supabaseClient';
import type { Film, Festival } from './types';
import { FilmCard } from './components/FilmCard';
import { FilmModal } from './components/FilmModal';
import { AddFilmModal } from './components/AddFilmModal';
import { TagFilter } from './components/TagFilter';
import { Pagination } from './components/Pagination';
import { FestivalBanner } from './components/FestivalBanner';
import { FestivalView } from './components/FestivalView';
import './App.css';

const PAGE_SIZE = 12;

type AppView = 'catalog' | { type: 'festival'; festival: Festival };

function App() {
  const [films, setFilms] = useState<Film[]>([]);
  const [allTags, setAllTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFilm, setSelectedFilm] = useState<Film | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeFestivals, setActiveFestivals] = useState<Festival[]>([]);
  const [view, setView] = useState<AppView>('catalog');

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  // Fetch active festivals once
  useEffect(() => {
    void supabase
      .from('festivals')
      .select('*')
      .eq('is_active', true)
      .order('created_at')
      .then(({ data }) => setActiveFestivals(data ?? []));
  }, []);

  // Fetch all tags once (lightweight — only 'tags' column)
  const fetchTags = () => {
    void supabase.from('films').select('tags').then(({ data }) => {
      if (data) {
        const set = new Set<string>();
        data.forEach((r) => (r.tags as string[]).forEach((t) => set.add(t)));
        setAllTags(Array.from(set).sort());
      }
    });
  };

  useEffect(() => { fetchTags(); }, []);

  // Main paginated + filtered fetch (catalog view only)
  useEffect(() => {
    if (view !== 'catalog') return;
    setLoading(true);
    setError(null);
    void (async () => {
      let query = supabase
        .from('films')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

      if (search) query = query.or(`title.ilike.%${search}%,director.ilike.%${search}%`);
      if (selectedTag) query = query.contains('tags', [selectedTag]);

      const { data, error: fetchError, count } = await query;
      setLoading(false);
      if (fetchError) setError(fetchError.message);
      else { setFilms(data ?? []); setTotalCount(count ?? 0); }
    })();
  }, [page, selectedTag, search, refreshKey, view]);

  const handleSearch = (q: string) => { setSearch(q); setPage(0); };
  const handleTagChange = (tag: string | null) => { setSelectedTag(tag); setPage(0); };
  const handleAdded = () => { fetchTags(); setPage(0); setRefreshKey((k) => k + 1); };

  const openFestival = (festival: Festival) => setView({ type: 'festival', festival });
  const goBack = () => setView('catalog');

  // Festival view
  if (view !== 'catalog') {
    return (
      <div className="app">
        <header className="header">
          <div className="header__inner">
            <div className="header__brand">
              <span className="header__logo" aria-hidden="true">🎬</span>
              <h1 className="header__title">ACM <span>Court Métrages</span></h1>
            </div>
          </div>
        </header>

        <main className="main main--festival">
          <FestivalView
            festival={view.festival}
            onBack={goBack}
            onFilmClick={setSelectedFilm}
          />
        </main>

        {selectedFilm && (
          <FilmModal film={selectedFilm} onClose={() => setSelectedFilm(null)} />
        )}
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header__inner">
          <div className="header__brand">
            <span className="header__logo" aria-hidden="true">🎬</span>
            <h1 className="header__title">
              ACM <span>Court Métrages</span>
            </h1>
          </div>
          <button className="btn btn--primary" onClick={() => setShowAddModal(true)}>
            + Ajouter un film
          </button>
        </div>
      </header>

      <main className="main">
        {activeFestivals.length > 0 && (
          <section className="festival-banners">
            {activeFestivals.map((fest) => (
              <FestivalBanner key={fest.id} festival={fest} onClick={openFestival} />
            ))}
          </section>
        )}

        <div className="controls">
          <input
            className="search-input"
            type="search"
            placeholder="Rechercher un titre ou un réalisateur…"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
          <TagFilter tags={allTags} selected={selectedTag} onChange={handleTagChange} />
        </div>

        {loading && <p className="status-msg">Chargement du catalogue…</p>}
        {error && <p className="status-msg status-msg--error">Erreur : {error}</p>}
        {!loading && !error && films.length === 0 && (
          <p className="status-msg">Aucun film trouvé.</p>
        )}

        <div className="film-grid">
          {films.map((film) => (
            <FilmCard key={film.id} film={film} onClick={setSelectedFilm} />
          ))}
        </div>

        <Pagination
          page={page}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
          onChange={setPage}
        />
      </main>

      {selectedFilm && (
        <FilmModal film={selectedFilm} onClose={() => setSelectedFilm(null)} />
      )}
      {showAddModal && (
        <AddFilmModal onClose={() => setShowAddModal(false)} onAdded={handleAdded} />
      )}
    </div>
  );
}

export default App;
