import type { Festival } from '../types';

interface Props {
  festival: Festival;
  onClick: (festival: Festival) => void;
  filmCount?: number;
}

export function FestivalBanner({ festival, onClick, filmCount }: Props) {
  const accent = festival.accent_color;
  return (
    <div
      className="festival-banner"
      onClick={() => onClick(festival)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onClick(festival); }}
      style={{
        '--banner-accent': accent,
        '--banner-accent-dim': `${accent}33`,
        '--banner-accent-glow': `${accent}18`,
      } as React.CSSProperties}
    >
      <div className="festival-banner__inner">
        <div className="festival-banner__text">
          <span className="festival-banner__label">Collection</span>
          <h2 className="festival-banner__name">{festival.name}</h2>
          {festival.tagline && <p className="festival-banner__tagline">{festival.tagline}</p>}
          {filmCount !== undefined && (
            <span className="festival-banner__count">
              {filmCount} film{filmCount !== 1 ? 's' : ''}
            </span>
          )}
        </div>
        <span className="festival-banner__cta">Voir la collection →</span>
      </div>
    </div>
  );
}
