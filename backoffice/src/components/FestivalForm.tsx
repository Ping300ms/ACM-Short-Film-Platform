import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { type Festival } from '../types';

interface Props {
  festival?: Festival;
  onClose: () => void;
  onSaved: () => void;
}

export function FestivalForm({ festival, onClose, onSaved }: Props) {
  const [name, setName] = useState(festival?.name ?? '');
  const [tagline, setTagline] = useState(festival?.tagline ?? '');
  const [description, setDescription] = useState(festival?.description ?? '');
  const [accentColor, setAccentColor] = useState(festival?.accent_color ?? '#d4a84b');
  const [isActive, setIsActive] = useState(festival?.is_active ?? false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const payload = {
      name,
      tagline: tagline || null,
      description: description || null,
      accent_color: accentColor,
      is_active: isActive,
    };
    const { error: dbError } = festival
      ? await supabase.from('festivals').update(payload).eq('id', festival.id)
      : await supabase.from('festivals').insert(payload);
    setLoading(false);
    if (dbError) { setError(dbError.message); return; }
    onSaved();
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal modal--form" onClick={(e) => e.stopPropagation()}>
        <button className="modal__close" onClick={onClose} aria-label="Fermer">✕</button>
        <h2 className="modal__title">{festival ? 'Modifier la collection' : 'Créer une collection'}</h2>

        <form onSubmit={handleSubmit} className="add-form">
          <label className="form-label">
            Nom *
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="form-input" placeholder="Cycle sci-fi" />
          </label>

          <label className="form-label">
            Accroche
            <input type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} className="form-input" placeholder="Une courte phrase pour le bandeau…" />
          </label>

          <label className="form-label">
            Description
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="form-input form-textarea" />
          </label>

          <div className="form-row">
            <label className="form-label">
              Couleur accent
              <div className="color-pick-row">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="form-color-input"
                />
                <span className="color-hex-preview">{accentColor}</span>
                <span className="color-swatch" style={{ background: accentColor }} />
              </div>
            </label>

            <label className="form-label form-label--center">
              Visible sur l&apos;app
              <div
                className={`toggle${isActive ? ' toggle--on' : ''}`}
                role="checkbox"
                aria-checked={isActive}
                tabIndex={0}
                onClick={() => setIsActive((v) => !v)}
                onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') setIsActive((v) => !v); }}
              >
                <span className="toggle__thumb" />
              </div>
            </label>
          </div>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
            {loading ? 'Enregistrement…' : festival ? 'Mettre à jour' : 'Créer la collection'}
          </button>
        </form>
      </div>
    </div>
  );
}
