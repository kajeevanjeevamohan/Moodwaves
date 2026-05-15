import { useState } from 'react';
import { Icon } from './UI.jsx';

const MOOD_META = {
  happy:     { emoji: '😊', color: '#fde047', bg: 'rgba(253,224,71,0.13)',  label: 'Happy' },
  sad:       { emoji: '😢', color: '#60a5fa', bg: 'rgba(96,165,250,0.13)',  label: 'Sad' },
  chill:     { emoji: '🧘', color: '#a78bfa', bg: 'rgba(167,139,250,0.13)', label: 'Chill' },
  energetic: { emoji: '🔥', color: '#f87171', bg: 'rgba(248,113,113,0.13)', label: 'Energetic' },
  romantic:  { emoji: '💕', color: '#f472b6', bg: 'rgba(244,114,182,0.13)', label: 'Romantic' },
  motivated: { emoji: '💪', color: '#fb923c', bg: 'rgba(251,146,60,0.13)',  label: 'Motivated' },
  angry:     { emoji: '😤', color: '#ef4444', bg: 'rgba(239,68,68,0.13)',   label: 'Angry' },
};

export default function SongCard({ song, isFav, onFav, onEdit, onDelete, user }) {
  const [playerOpen, setPlayerOpen] = useState(false);
  const meta = MOOD_META[song.mood] || { emoji: '🎵', color: 'var(--primary)', bg: 'rgba(83,224,118,0.1)', label: song.mood };

  const isAdmin = user?.role === 'admin';
  const isLoggedIn = !!user;

  return (
    <div
      className="glass fade-in"
      style={{
        borderRadius: 'var(--radius-md)',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        transition: 'transform 0.15s',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
      onMouseLeave={(e) => (e.currentTarget.style.transform = 'none')}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'Montserrat', fontWeight: 700, fontSize: '16px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {song.title}
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {song.artist}
          </div>
        </div>
        <span className="tag" style={{ background: meta.bg, color: meta.color, flexShrink: 0 }}>
          {meta.emoji} {meta.label}
        </span>
      </div>

      {/* Meta chips */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {song.genre && song.genre !== 'Unknown' && (
          <span style={{ fontSize: '12px', background: 'var(--surface-top)', borderRadius: 'var(--radius-full)', padding: '3px 10px', color: 'var(--text-muted)' }}>
            {song.genre}
          </span>
        )}
        {song.language && (
          <span style={{ fontSize: '12px', background: 'var(--surface-top)', borderRadius: 'var(--radius-full)', padding: '3px 10px', color: 'var(--text-muted)' }}>
            {song.language}
          </span>
        )}
        {song.releaseYear && (
          <span style={{ fontSize: '12px', background: 'var(--surface-top)', borderRadius: 'var(--radius-full)', padding: '3px 10px', color: 'var(--text-muted)' }}>
            {song.releaseYear}
          </span>
        )}
        {song.audioUrl && (
          <span style={{ fontSize: '12px', background: 'rgba(83,224,118,0.12)', borderRadius: 'var(--radius-full)', padding: '3px 10px', color: 'var(--primary)' }}>
            🎧 Audio
          </span>
        )}
      </div>

      {/* Audio player */}
      {song.audioUrl && (
        <>
          <button
            onClick={() => setPlayerOpen((p) => !p)}
            style={{
              background: playerOpen ? 'rgba(83,224,118,0.12)' : 'var(--surface-top)',
              border: `1px solid ${playerOpen ? 'var(--primary)' : 'var(--border)'}`,
              borderRadius: 'var(--radius-sm)',
              color: playerOpen ? 'var(--primary)' : 'var(--text-muted)',
              cursor: 'pointer', padding: '8px 12px', fontSize: '13px', fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: '6px',
            }}
          >
            <Icon name={playerOpen ? 'pause_circle' : 'play_circle'} style={{ fontSize: '18px' }} />
            {playerOpen ? 'Close Player' : 'Play Preview'}
          </button>
          {playerOpen && (
            <audio controls autoPlay src={song.audioUrl} style={{ width: '100%', borderRadius: 'var(--radius-sm)' }} />
          )}
        </>
      )}

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>

        {/* Favorite - all users */}
        {onFav && (
          <button
            onClick={() => onFav(song)}
            title={isFav ? 'Remove from favorites' : 'Add to favorites'}
            style={{
              flex: 1,
              background: isFav ? 'rgba(244,114,182,0.12)' : 'var(--surface-top)',
              border: `1px solid ${isFav ? '#f472b6' : 'var(--border)'}`,
              borderRadius: 'var(--radius-sm)',
              color: isFav ? '#f472b6' : 'var(--text-muted)',
              cursor: 'pointer', padding: '8px', fontSize: '13px', fontWeight: 600,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
            }}
          >
            <Icon name={isFav ? 'favorite' : 'favorite_border'} style={{ fontSize: '16px' }} />
            {isFav ? 'Saved' : 'Save'}
          </button>
        )}

        {/* Edit - any logged-in user */}
        {isLoggedIn && onEdit && (
          <button
            onClick={() => onEdit(song)}
            title="Edit song"
            style={{
              background: 'var(--surface-top)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)', color: 'var(--text-muted)',
              cursor: 'pointer', padding: '8px 12px', fontSize: '13px',
              display: 'flex', alignItems: 'center', gap: '4px',
            }}
          >
            <Icon name="edit" style={{ fontSize: '16px' }} />
          </button>
        )}

        {/* Delete - admin only */}
        {isAdmin && onDelete && (
          <button
            onClick={() => onDelete(song)}
            title="Delete song"
            style={{
              background: 'rgba(255,180,171,0.08)', border: '1px solid rgba(255,180,171,0.2)',
              borderRadius: 'var(--radius-sm)', color: 'var(--error)',
              cursor: 'pointer', padding: '8px 12px', fontSize: '13px',
              display: 'flex', alignItems: 'center', gap: '4px',
            }}
          >
            <Icon name="delete" style={{ fontSize: '16px' }} />
          </button>
        )}

      </div>
    </div>
  );
}