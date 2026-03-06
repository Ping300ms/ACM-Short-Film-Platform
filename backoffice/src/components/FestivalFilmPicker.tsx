import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { type Film, type Festival } from '../types';
import { getYouTubeThumbnail } from '../utils/youtube';

interface Props {
  festival: Festival;
  onClose: () => void;
}

export function FestivalFilmPicker({ festival, onClose }: Props) {
  const [allFilms, setAllFilms] = useState<Film[]>([]);
  const [linkedIds, setLinkedIds] = useState<Set<string>>(new Set());
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    void (async () => {
      const [filmsRes, linkedRes] = await Promise.all([
        supabase.from('films').select('*').order('title'),
        supabase.from('festival_films').select('film_id').eq('festival_id', festival.id),
      ]);
      setAllFilms(filmsRes.data ?? []);
      setLinkedIds(new Set((linkedRes.data ?? []).map((r) => r.film_id)));
      setLoading(false);
    })();
  }, [festival.id]);

  const toggle = async (filmId: string) => {
    setLoadingIds((s) => new Set(s).add(filmId));
    if (linkedIds.has(filmId)) {
      await supabase.from('festival_films').delete().match({ festival_id: festival.id, film_id: filmId });
      setLinkedIds((s) => { const n = new Set(s); n.delete(filmId); return n; });
    } else {
      await supabase.from('festival_films').insert({ festival_id: festival.id, film_id: filmId, order_index: linkedIds.size });
      setLinkedIds((s) => new Set(s).add(filmId));
    }
    setLoadingIds((s) => { const n = new Set(s); n.delete(filmId); return n; });
  };

  const filtered = search
    ? allFilms.filter((f) => f.title.toLowerCase().includes(search.toLowerCase()))
    : allFilms;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal modal--picker" onClick={(e) => e.stopPropagation()}>
        <button className="modal__close" onClick={onClose} aria-label="Fermer">✕</button>
        <h2 className="modal__title">🎬 {festival.name}</h2>
        <p className="modal__sub">
          {linkedIds.size} film{linkedIds.size !== 1 ? 's' : ''} dans ce festival
        </p>

        <input
          className="search-input search-input--sm"
          type="search"
          placeholder="Filtrer les films…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {loading ? (
          <p className="status-msg">Chargement…</p>
        ) : (
          <ul className="picker-list">
            {filtered.map((film) => {
              const checked = linkedIds.has(film.id);
              const busy = loadingIds.has(film.id);
              return (
                <li
                  key={film.id}
                  className={`picker-item${checked ? ' picker-item--on' : ''}`}
                  onClick={() => !busy && void toggle(film.id)}
                >
                  <img src={getYouTubeThumbnail(film.youtube_url)} alt="" className="picker-thumb" />
                  <div className="picker-info">
                    <p className="picker-title">{film.title}</p>
                    {film.director && <p className="picker-meta">{film.director}{film.year ? ` · ${film.year}` : ''}</p>}
                  </div>
                  <div className={`picker-check${checked ? ' picker-check--on' : ''}`} aria-hidden="true">
                    {busy ? '…' : checked ? '✔' : '+'}
                  </div>
                </li>
              );
            })}
            {filtered.length === 0 && <p className="status-msg">Aucun film trouvé.</p>}
          </ul>
        )}
      </div>
    </div>
  );
}
