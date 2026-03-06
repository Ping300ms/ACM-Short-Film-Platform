import { useEffect, useMemo, useState } from 'react';
import { supabase } from './lib/supabaseClient';
import type { Film } from './types';
import { FilmCard } from './components/FilmCard';
import { FilmModal } from './components/FilmModal';
import { AddFilmModal } from './components/AddFilmModal';
import { TagFilter } from './components/TagFilter';
import './App.css';

function App() {
  const [films, setFilms] = useState<Film[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFilm, setSelectedFilm] = useState<Film | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const fetchFilms = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('films')
      .select('*')
      .order('created_at', { ascending: false });
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setFilms(data ?? []);
    }
  };

  useEffect(() => {
    fetchFilms();
  }, []);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    films.forEach((f) => f.tags.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [films]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return films.filter((f) => {
      const matchesTag = !selectedTag || f.tags.includes(selectedTag);
      const matchesSearch =
        !q ||
        f.title.toLowerCase().includes(q) ||
        (f.director ?? '').toLowerCase().includes(q);
      return matchesTag && matchesSearch;
    });
  }, [films, selectedTag, search]);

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
        <div className="controls">
          <input
            className="search-input"
            type="search"
            placeholder="Rechercher un titre ou un réalisateur…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <TagFilter tags={allTags} selected={selectedTag} onChange={setSelectedTag} />
        </div>

        {loading && <p className="status-msg">Chargement du catalogue…</p>}
        {error && <p className="status-msg status-msg--error">Erreur : {error}</p>}
        {!loading && !error && filtered.length === 0 && (
          <p className="status-msg">Aucun film trouvé.</p>
        )}

        <div className="film-grid">
          {filtered.map((film) => (
            <FilmCard key={film.id} film={film} onClick={setSelectedFilm} />
          ))}
        </div>
      </main>

      {selectedFilm && (
        <FilmModal film={selectedFilm} onClose={() => setSelectedFilm(null)} />
      )}
      {showAddModal && (
        <AddFilmModal onClose={() => setShowAddModal(false)} onAdded={fetchFilms} />
      )}
    </div>
  );
}

export default App;
