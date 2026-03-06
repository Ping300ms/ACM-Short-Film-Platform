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
  const [description, setDescription] = useState(festival?.description ?? '');
  const [startDate, setStartDate] = useState(festival?.start_date ?? '');
  const [endDate, setEndDate] = useState(festival?.end_date ?? '');
  const [location, setLocation] = useState(festival?.location ?? '');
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
      description: description || null,
      start_date: startDate || null,
      end_date: endDate || null,
      location: location || null,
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
        <h2 className="modal__title">{festival ? 'Modifier le festival' : 'Créer un festival'}</h2>

        <form onSubmit={handleSubmit} className="add-form">
          <label className="form-label">
            Nom du festival *
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="form-input" placeholder="ACM Festival 2026" />
          </label>

          <div className="form-row">
            <label className="form-label">
              Date de début
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="form-input" />
            </label>
            <label className="form-label">
              Date de fin
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="form-input" />
            </label>
          </div>

          <label className="form-label">
            Lieu
            <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className="form-input" placeholder="Paris, France" />
          </label>

          <label className="form-label">
            Description
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="form-input form-textarea" />
          </label>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
            {loading ? 'Enregistrement…' : festival ? 'Mettre à jour' : 'Créer le festival'}
          </button>
        </form>
      </div>
    </div>
  );
}
