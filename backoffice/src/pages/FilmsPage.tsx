import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { type Film } from '../types';
import { FilmForm } from '../components/FilmForm';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Pagination } from '../components/Pagination';
import { getYouTubeThumbnail } from '../utils/youtube';

const PAGE_SIZE = 20;

export function FilmsPage() {
  const [films, setFilms] = useState<Film[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editFilm, setEditFilm] = useState<Film | undefined>(undefined);
  const [showForm, setShowForm] = useState(false);
  const [deleteFilm, setDeleteFilm] = useState<Film | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  useEffect(() => {
    setLoading(true);
    void (async () => {
      let query = supabase
        .from('films')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

      if (search) query = query.or(`title.ilike.%${search}%,director.ilike.%${search}%`);

      const { data, error: fetchError, count } = await query;
      setLoading(false);
      if (fetchError) setError(fetchError.message);
      else { setFilms(data ?? []); setTotalCount(count ?? 0); }
    })();
  }, [page, search, refreshKey]);

  const handleSearch = (q: string) => { setSearch(q); setPage(0); };
  const handleSaved = () => { setPage(0); setRefreshKey((k) => k + 1); };

  const handleDelete = async () => {
    if (!deleteFilm) return;
    setDeleting(true);
    await supabase.from('films').delete().eq('id', deleteFilm.id);
    setDeleting(false);
    setDeleteFilm(null);
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Films</h2>
          <p className="page-sub">{totalCount} film{totalCount !== 1 ? 's' : ''} dans le catalogue</p>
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
        onChange={(e) => handleSearch(e.target.value)}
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
              {films.map((film) => (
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
              {films.length === 0 && (
                <tr>
                  <td colSpan={6} className="td-empty">Aucun film trouvé.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        pageSize={PAGE_SIZE}
        onChange={setPage}
      />

      {showForm && (
        <FilmForm
          film={editFilm}
          onClose={() => setShowForm(false)}
          onSaved={handleSaved}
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