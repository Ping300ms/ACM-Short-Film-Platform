import { type Film } from '../types';
import { getYouTubeThumbnail } from '../utils/youtube';

interface Props {
  film: Film;
  onClick: (film: Film) => void;
}

export function FilmCard({ film, onClick }: Props) {
  const thumbnail = getYouTubeThumbnail(film.youtube_url);

  return (
    <article className="film-card" onClick={() => onClick(film)}>
      <div className="film-card__thumb">
        {thumbnail ? (
          <img src={thumbnail} alt={film.title} loading="lazy" />
        ) : (
          <div className="film-card__thumb-placeholder" />
        )}
        <div className="film-card__play" aria-hidden="true">▶</div>
      </div>
      <div className="film-card__info">
        <h3 className="film-card__title">{film.title}</h3>
        {(film.director || film.year) && (
          <p className="film-card__meta">
            {[film.director, film.year].filter(Boolean).join(' · ')}
          </p>
        )}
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
    </article>
  );
}
