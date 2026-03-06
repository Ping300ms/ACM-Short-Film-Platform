import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { type Film } from '../types';
import { FilmForm } from '../components/FilmForm';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { getYouTubeThumbnail } from '../utils/youtube';

export function FilmsPage() {
  const [films, setFilms] = useState<Film[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editFilm, setEditFilm] = useState<Film | undefined>(undefined);
  const [showForm, setShowForm] = useState(false);
  const [deleteFilm, setDeleteFilm] = useState<Film | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');

  const fetchFilms = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('films')
      .select('*')
      .order('created_at', { ascending: false });
    setLoading(false);
    if (error) setError(error.message);
    else setFilms(data ?? []);
  };

  useEffect(() => { void fetchFilms(); }, []);

  const handleDelete = async () => {
    if (!deleteFilm) return;
    setDeleting(true);
    await supabase.from('films').delete().eq('id', deleteFilm.id);
    setDeleting(false);
    setDeleteFilm(null);
    void fetchFilms();
  };

  const filtered = search
    ? films.filter((f) =>
        f.title.toLowerCase().includes(search.toLowerCase()) ||
        (f.director ?? '').toLowerCase().includes(search.toLowerCase())
      )
    : films;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Films</h2>
          <p className="page-sub">{films.length} film{films.length !== 1 ? 's' : ''} dans le catalogue</p>
        </div>
        <button
          className="btn btn--primary"
          onClick={() => { setEditFilm(undefined); setShowForm(true); }}
        >
          + Ajouter un film
        </button>
      </div>

      <input
        className="search-input"
        type="search"
        placeholder="Rechercher un titre ou réalisateur…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading && <p className="status-msg">Chargement…</p>}
      {error && <p className="status-msg status-msg--error">Erreur : {error}</p>}

      {!loading && !error && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 72 }}></th>
                <th>Titre</th>
                <th>Réalisateur</th>
                <th>Année</th>
                <th>Tags</th>
                <th style={{ width: 130 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((film) => (
                <tr key={film.id}>
                  <td>
                    <img
                      src={getYouTubeThumbnail(film.youtube_url)}
                      alt=""
                      className="table-thumb"
                    />
                  </td>
                  <td className="td-title">{film.title}</td>
                  <td className="td-muted">{film.director ?? '—'}</td>
                  <td className="td-muted">{film.year ?? '—'}</td>
                  <td>
                    <div className="table-tags">
                      {film.tags.map((t) => (
                        <span key={t} className="tag">{t}</span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="btn btn--sm btn--ghost"
                        onClick={() => { setEditFilm(film); setShowForm(true); }}
                      >
                        Éditer
                      </button>
                      <button
                        className="btn btn--sm btn--danger-ghost"
                        onClick={() => setDeleteFilm(film)}
                      >
                        Suppr.
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="td-empty">Aucun film trouvé.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <FilmForm
          film={editFilm}
          onClose={() => setShowForm(false)}
          onSaved={fetchFilms}
        />
      )}
      {deleteFilm && (
        <ConfirmDialog
          message={`Supprimer « ${deleteFilm.title} » ? Cette action est irréversible.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteFilm(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
