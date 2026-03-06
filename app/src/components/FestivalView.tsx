import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import type { Festival, Film } from '../types';
import { FilmCard } from './FilmCard';
import { Pagination } from './Pagination';

interface Props {
  festival: Festival;
  onBack: () => void;
  onFilmClick: (film: Film) => void;
}

const PAGE_SIZE = 12;

export function FestivalView({ festival, onBack, onFilmClick }: Props) {
  const [films, setFilms] = useState<Film[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  const accent = festival.accent_color;

  useEffect(() => {
    setLoading(true);
    setError(null);
    void (async () => {
      // Count total films in this festival
      const { count } = await supabase
        .from('festival_films')
        .select('*', { count: 'exact', head: true })
        .eq('festival_id', festival.id);
      setTotalCount(count ?? 0);

      if (!count) {
        setFilms([]);
        setLoading(false);
        return;
      }

      // Get ordered film_ids for current page
      const { data: ffRows, error: ffErr } = await supabase
        .from('festival_films')
        .select('film_id')
        .eq('festival_id', festival.id)
        .order('order_index')
        .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

      if (ffErr) { setError(ffErr.message); setLoading(false); return; }
      if (!ffRows?.length) { setFilms([]); setLoading(false); return; }

      const filmIds = ffRows.map((r) => r.film_id as string);
      const { data: filmsData, error: filmsErr } = await supabase
        .from('films')
        .select('*')
        .in('id', filmIds);

      if (filmsErr) { setError(filmsErr.message); setLoading(false); return; }

      // Restore festival ordering
      const filmMap = new Map((filmsData ?? []).map((f) => [f.id as string, f as Film]));
      setFilms(filmIds.map((id) => filmMap.get(id)).filter((f): f is Film => !!f));
      setLoading(false);
    })();
  }, [festival.id, page]);

  return (
    <div
      className="festival-view"
      style={{ '--fest-accent': accent, '--fest-accent-dim': `${accent}22` } as React.CSSProperties}
    >
      <div className="festival-view__header">
        <div className="festival-view__header-inner">
          <button className="festival-view__back" onClick={onBack}>
            ← Retour au catalogue
          </button>
          <span className="festival-view__label">Collection</span>
          <h1 className="festival-view__title">{festival.name}</h1>
          {festival.tagline && <p className="festival-view__tagline">{festival.tagline}</p>}
          {festival.description && <p className="festival-view__desc">{festival.description}</p>}
          <p className="festival-view__count">{totalCount} film{totalCount !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="festival-view__films">
        {loading && <p className="status-msg">Chargement…</p>}
        {error && <p className="status-msg status-msg--error">Erreur : {error}</p>}
        {!loading && !error && films.length === 0 && (
          <p className="status-msg">Aucun film dans cette collection.</p>
        )}

        <div className="film-grid">
          {films.map((film) => (
            <FilmCard key={film.id} film={film} onClick={onFilmClick} />
          ))}
        </div>

        <Pagination
          page={page}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
          onChange={setPage}
        />
      </div>
    </div>
  );
}
