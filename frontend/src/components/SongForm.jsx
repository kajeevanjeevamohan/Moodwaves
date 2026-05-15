import { useState } from 'react';
import AudioDropZone from './AudioDropZone.jsx';
import { createSongWithAudio, updateSongWithAudio } from '../services/api.js';

const MOODS = ['happy', 'sad', 'energetic', 'chill', 'romantic', 'angry', 'motivated'];

const MOOD_META = {
  happy:     { emoji: '😊', label: 'Happy' },
  sad:       { emoji: '😢', label: 'Sad' },
  chill:     { emoji: '🧘', label: 'Chill' },
  energetic: { emoji: '🔥', label: 'Energetic' },
  romantic:  { emoji: '💕', label: 'Romantic' },
  motivated: { emoji: '💪', label: 'Motivated' },
  angry:     { emoji: '😤', label: 'Angry' },
};

export default function SongForm({ song, onSuccess, onCancel }) {
  const isEdit = !!song;

  const [form, setForm] = useState({
    title:       song?.title || '',
    artist:      song?.artist || '',
    mood:        song?.mood || '',
    language:    song?.language || 'English',
    genre:       song?.genre || '',
    releaseYear: song?.releaseYear || '',
    coverUrl:    song?.coverUrl || '',
  });
  const [audioFile, setAudioFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title || !form.artist || !form.mood) {
      setError('Title, artist, and mood are required.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) fd.append(k, v);
      });
      if (audioFile) fd.append('audio', audioFile);

      let result;
      if (isEdit) {
        result = await updateSongWithAudio(song._id, fd);
      } else {
        result = await createSongWithAudio(fd);
      }
      onSuccess(result.song);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Title */}
      <div>
        <label style={{ fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
          Song Title *
        </label>
        <input
          className="input-field"
          placeholder="e.g. Blinding Lights"
          value={form.title}
          onChange={(e) => update('title', e.target.value)}
        />
      </div>

      {/* Artist */}
      <div>
        <label style={{ fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
          Artist *
        </label>
        <input
          className="input-field"
          placeholder="e.g. The Weeknd"
          value={form.artist}
          onChange={(e) => update('artist', e.target.value)}
        />
      </div>

      {/* Mood */}
      <div>
        <label style={{ fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '8px' }}>
          Mood *
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {MOODS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => update('mood', m)}
              style={{
                padding: '8px 14px',
                borderRadius: 'var(--radius-full)',
                border: `1px solid ${form.mood === m ? 'var(--primary)' : 'var(--border)'}`,
                background: form.mood === m ? 'rgba(83,224,118,0.12)' : 'var(--surface-top)',
                color: form.mood === m ? 'var(--primary)' : 'var(--text-muted)',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 600,
                transition: 'all 0.15s',
              }}
            >
              {MOOD_META[m].emoji} {MOOD_META[m].label}
            </button>
          ))}
        </div>
      </div>

      {/* Genre & Language */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
            Genre
          </label>
          <input
            className="input-field"
            placeholder="e.g. Pop"
            value={form.genre}
            onChange={(e) => update('genre', e.target.value)}
          />
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
            Language
          </label>
          <input
            className="input-field"
            placeholder="e.g. English"
            value={form.language}
            onChange={(e) => update('language', e.target.value)}
          />
        </div>
      </div>

      {/* Release Year & Cover URL */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
            Release Year
          </label>
          <input
            className="input-field"
            type="number"
            placeholder="e.g. 2023"
            value={form.releaseYear}
            onChange={(e) => update('releaseYear', e.target.value)}
          />
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
            Cover Image URL
          </label>
          <input
            className="input-field"
            placeholder="https://..."
            value={form.coverUrl}
            onChange={(e) => update('coverUrl', e.target.value)}
          />
        </div>
      </div>

      {/* Audio Upload */}
      <div>
        <label style={{ fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '8px' }}>
          Audio File {isEdit && song?.audioUrl ? '(replace existing)' : '(optional)'}
        </label>
        {isEdit && song?.audioUrl && !audioFile && (
          <div style={{ fontSize: '12px', color: 'var(--primary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>check_circle</span>
            Current audio attached — upload new to replace it
          </div>
        )}
        <AudioDropZone
          value={audioFile}
          onChange={setAudioFile}
          onClear={() => setAudioFile(null)}
        />
      </div>

      {error && (
        <div style={{ background: 'rgba(147,0,10,0.3)', border: '1px solid rgba(255,180,171,0.3)', borderRadius: 'var(--radius-sm)', padding: '12px', fontSize: '14px', color: 'var(--error)' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: '12px' }}>
        <button type="button" className="btn-ghost" onClick={onCancel} style={{ flex: 1 }}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 2 }}>
          {loading ? '...' : isEdit ? 'Save Changes' : 'Add Song'}
        </button>
      </div>
    </form>
  );
}
