import { useEffect } from 'react';
import { type Film } from '../types';
import { getYouTubeEmbedUrl } from '../utils/youtube';

interface Props {
  film: Film;
  onClose: () => void;
}

export function FilmModal({ film, onClose }: Props) {
  const embedUrl = getYouTubeEmbedUrl(film.youtube_url);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal__close" onClick={onClose} aria-label="Fermer">
          ✕
        </button>

        <div className="modal__player">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={film.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <p className="modal__error">URL YouTube invalide.</p>
          )}
        </div>

        <div className="modal__info">
          <h2 className="modal__title">{film.title}</h2>
          {(film.director || film.year) && (
            <p className="modal__meta">
              {film.director && (
                <>
                  Réalisé par <strong>{film.director}</strong>
                </>
              )}
              {film.year && <span> · {film.year}</span>}
            </p>
          )}
          {film.description && <p className="modal__desc">{film.description}</p>}
          {film.tags.length > 0 && (
            <div className="film-card__tags">
              {film.tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
