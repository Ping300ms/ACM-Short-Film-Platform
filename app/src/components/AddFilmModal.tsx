import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { type NewFilm } from '../types';

interface Props {
  onClose: () => void;
  onAdded: () => void;
}

const EMPTY_FORM: NewFilm = {
  title: '',
  youtube_url: '',
  tags: [],
  description: '',
  director: '',
  year: null,
};

export function AddFilmModal({ onClose, onAdded }: Props) {
  const [form, setForm] = useState<NewFilm>(EMPTY_FORM);
  const [tagsInput, setTagsInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const { error: insertError } = await supabase.from('films').insert({
      title: form.title,
      youtube_url: form.youtube_url,
      tags,
      description: form.description || null,
      director: form.director || null,
      year: form.year,
    });

    setLoading(false);
    if (insertError) {
      setError(insertError.message);
    } else {
      onAdded();
      onClose();
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal modal--form" onClick={(e) => e.stopPropagation()}>
        <button className="modal__close" onClick={onClose} aria-label="Fermer">
          ✕
        </button>
        <h2 className="modal__title">Ajouter un court métrage</h2>

        <form onSubmit={handleSubmit} className="add-form">
          <label className="form-label">
            Titre *
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Titre du film"
              className="form-input"
            />
          </label>

          <label className="form-label">
            URL YouTube *
            <input
              type="url"
              required
              value={form.youtube_url}
              onChange={(e) =>
                setForm((f) => ({ ...f, youtube_url: e.target.value }))
              }
              placeholder="https://www.youtube.com/watch?v=..."
              className="form-input"
            />
          </label>

          <div className="form-row">
            <label className="form-label">
              Réalisateur
              <input
                type="text"
                value={form.director ?? ''}
                onChange={(e) =>
                  setForm((f) => ({ ...f, director: e.target.value }))
                }
                placeholder="Nom du réalisateur"
                className="form-input"
              />
            </label>

            <label className="form-label">
              Année
              <input
                type="number"
                value={form.year ?? ''}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    year: e.target.value ? parseInt(e.target.value) : null,
                  }))
                }
                placeholder="2024"
                min={1900}
                max={new Date().getFullYear()}
                className="form-input"
              />
            </label>
          </div>

          <label className="form-label">
            Tags <span className="form-hint">(séparés par des virgules)</span>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="drame, animation, documentaire"
              className="form-input"
            />
          </label>

          <label className="form-label">
            Description
            <textarea
              value={form.description ?? ''}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              placeholder="Courte description du film…"
              rows={3}
              className="form-input form-textarea"
            />
          </label>

          {error && <p className="form-error">{error}</p>}

          <button
            type="submit"
            className="btn btn--primary btn--full"
            disabled={loading}
          >
            {loading ? 'Ajout en cours…' : 'Ajouter le film'}
          </button>
        </form>
      </div>
    </div>
  );
}
