import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { type Festival } from '../types';
import { FestivalForm } from '../components/FestivalForm';
import { FestivalFilmPicker } from '../components/FestivalFilmPicker';
import { ConfirmDialog } from '../components/ConfirmDialog';

function formatDate(d: string | null): string | null {
  return d ? new Date(d).toLocaleDateString('fr-FR') : null;
}

export function FestivalsPage() {
  const [festivals, setFestivals] = useState<Festival[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editFestival, setEditFestival] = useState<Festival | undefined>(undefined);
  const [showForm, setShowForm] = useState(false);
  const [pickerFestival, setPickerFestival] = useState<Festival | null>(null);
  const [deleteFestival, setDeleteFestival] = useState<Festival | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchFestivals = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('festivals')
      .select('*')
      .order('start_date', { ascending: false });
    setLoading(false);
    if (error) setError(error.message);
    else setFestivals(data ?? []);
  };

  useEffect(() => { void fetchFestivals(); }, []);

  const handleDelete = async () => {
    if (!deleteFestival) return;
    setDeleting(true);
    await supabase.from('festivals').delete().eq('id', deleteFestival.id);
    setDeleting(false);
    setDeleteFestival(null);
    void fetchFestivals();
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Festivals</h2>
          <p className="page-sub">{festivals.length} festival{festivals.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          className="btn btn--primary"
          onClick={() => { setEditFestival(undefined); setShowForm(true); }}
        >
          + Créer un festival
        </button>
      </div>

      {loading && <p className="status-msg">Chargement…</p>}
      {error && <p className="status-msg status-msg--error">Erreur : {error}</p>}

      {!loading && !error && (
        <div className="festival-grid">
          {festivals.map((fest) => {
            const start = formatDate(fest.start_date);
            const end = formatDate(fest.end_date);
            return (
              <div key={fest.id} className="festival-card">
                <div className="festival-card__header">
                  <h3 className="festival-card__name">{fest.name}</h3>
                  <div className="row-actions">
                    <button
                      className="btn btn--sm btn--ghost"
                      onClick={() => { setEditFestival(fest); setShowForm(true); }}
                    >
                      Éditer
                    </button>
                    <button
                      className="btn btn--sm btn--danger-ghost"
                      onClick={() => setDeleteFestival(fest)}
                    >
                      Suppr.
                    </button>
                  </div>
                </div>

                {fest.location && (
                  <p className="festival-card__meta">📍 {fest.location}</p>
                )}
                {(start || end) && (
                  <p className="festival-card__meta">
                    📅 {[start, end].filter(Boolean).join(' → ')}
                  </p>
                )}
                {fest.description && (
                  <p className="festival-card__desc">{fest.description}</p>
                )}

                <button
                  className="btn btn--outline btn--full"
                  onClick={() => setPickerFestival(fest)}
                >
                  🎬 Gérer les films
                </button>
              </div>
            );
          })}

          {festivals.length === 0 && (
            <p className="status-msg">Aucun festival créé.</p>
          )}
        </div>
      )}

      {showForm && (
        <FestivalForm
          festival={editFestival}
          onClose={() => setShowForm(false)}
          onSaved={fetchFestivals}
        />
      )}
      {pickerFestival && (
        <FestivalFilmPicker
          festival={pickerFestival}
          onClose={() => setPickerFestival(null)}
        />
      )}
      {deleteFestival && (
        <ConfirmDialog
          message={`Supprimer le festival « ${deleteFestival.name} » ? Les associations avec les films seront supprimées.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteFestival(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
