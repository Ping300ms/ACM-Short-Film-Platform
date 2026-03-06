import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { type Film } from '../types';

interface Props {
  film?: Film;
  onClose: () => void;
  onSaved: () => void;
}

export function FilmForm({ film, onClose, onSaved }: Props) {
  const [title, setTitle] = useState(film?.title ?? '');
  const [youtubeUrl, setYoutubeUrl] = useState(film?.youtube_url ?? '');
  const [director, setDirector] = useState(film?.director ?? '');
  const [year, setYear] = useState<number | ''>(film?.year ?? '');
  const [tagsInput, setTagsInput] = useState(film?.tags.join(', ') ?? '');
  const [description, setDescription] = useState(film?.description ?? '');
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
    const tags = tagsInput.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
    const payload = {
      title,
      youtube_url: youtubeUrl,
      director: director || null,
      year: year === '' ? null : year,
      tags,
      description: description || null,
    };
    const { error: dbError } = film
      ? await supabase.from('films').update(payload).eq('id', film.id)
      : await supabase.from('films').insert(payload);
    setLoading(false);
    if (dbError) { setError(dbError.message); return; }
    onSaved();
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal modal--form" onClick={(e) => e.stopPropagation()}>
        <button className="modal__close" onClick={onClose} aria-label="Fermer">✕</button>
        <h2 className="modal__title">{film ? 'Modifier le film' : 'Ajouter un film'}</h2>

        <form onSubmit={handleSubmit} className="add-form">
          <label className="form-label">
            Titre *
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="form-input" placeholder="Titre du film" />
          </label>

          <label className="form-label">
            URL YouTube *
            <input type="url" required value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} className="form-input" placeholder="https://www.youtube.com/watch?v=..." />
          </label>

          <div className="form-row">
            <label className="form-label">
              Réalisateur
              <input type="text" value={director} onChange={(e) => setDirector(e.target.value)} className="form-input" placeholder="Nom du réalisateur" />
            </label>
            <label className="form-label">
              Année
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value ? parseInt(e.target.value) : '')}
                min={1900}
                max={new Date().getFullYear()}
                className="form-input"
                placeholder="2024"
              />
            </label>
          </div>

          <label className="form-label">
            Tags <span className="form-hint">(séparés par des virgules)</span>
            <input type="text" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} className="form-input" placeholder="drame, animation, documentaire" />
          </label>

          <label className="form-label">
            Description
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="form-input form-textarea" />
          </label>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
            {loading ? 'Enregistrement…' : film ? 'Mettre à jour' : 'Ajouter le film'}
          </button>
        </form>
      </div>
    </div>
  );
}
