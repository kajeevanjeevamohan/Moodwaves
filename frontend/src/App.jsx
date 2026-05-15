import { useState, useEffect, useCallback, useRef } from 'react';
import { Icon, Spinner, Toast, Modal } from './components/UI.jsx';
import SongCard from './components/SongCard.jsx';
import SongForm from './components/SongForm.jsx';
import * as api from './services/api.js';

// ─── Constants ────────────────────────────────────────────────────────────────
const MOOD_META = {
  happy:     { emoji: '😊', color: '#fde047', bg: 'rgba(253,224,71,0.13)',  label: 'Happy',     sub: 'Upbeat & Joyful' },
  sad:       { emoji: '😢', color: '#60a5fa', bg: 'rgba(96,165,250,0.13)',  label: 'Sad',       sub: 'Melancholy Beats' },
  chill:     { emoji: '🧘', color: '#a78bfa', bg: 'rgba(167,139,250,0.13)', label: 'Chill',     sub: 'Relax & Unwind' },
  energetic: { emoji: '🔥', color: '#f87171', bg: 'rgba(248,113,113,0.13)', label: 'Energetic', sub: 'Power & Focus' },
  romantic:  { emoji: '💕', color: '#f472b6', bg: 'rgba(244,114,182,0.13)', label: 'Romantic',  sub: 'Love & Warmth' },
  motivated: { emoji: '💪', color: '#fb923c', bg: 'rgba(251,146,60,0.13)',  label: 'Motivated', sub: 'Drive & Purpose' },
  angry:     { emoji: '😤', color: '#ef4444', bg: 'rgba(239,68,68,0.13)',   label: 'Angry',     sub: 'Intense & Raw' },
};

// ─── Toast hook ───────────────────────────────────────────────────────────────
function useToast() {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((msg, type = 'info') => {
    const id = Date.now();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);
  return { toasts, push };
}

// ─── Nav ──────────────────────────────────────────────────────────────────────
function Nav({ page, setPage, user, onLogout }) {
  const tabs = [
    { id: 'discover', icon: 'explore',       label: 'Discover' },
    { id: 'songs',    icon: 'library_music', label: 'Songs' },
    { id: 'favorites',icon: 'favorite',      label: 'Favorites' },
  ];
  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: 0, right: 0,
      background: 'rgba(14,21,14,0.9)', backdropFilter: 'blur(20px)',
      borderTop: '1px solid var(--border)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-around',
      padding: '8px 16px 12px', zIndex: 100,
    }}>
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => setPage(t.id)}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px',
            color: page === t.id ? 'var(--primary)' : 'var(--text-muted)',
            transition: 'color 0.15s',
          }}
        >
          <Icon name={t.icon} style={{ fontSize: '24px' }} />
          <span style={{ fontSize: '11px', fontWeight: 600, fontFamily: 'Montserrat' }}>{t.label}</span>
        </button>
      ))}
      {user ? (
        <button
          onClick={onLogout}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px',
            color: 'var(--text-muted)',
          }}
        >
          <Icon name="logout" style={{ fontSize: '24px' }} />
          <span style={{ fontSize: '11px', fontWeight: 600, fontFamily: 'Montserrat' }}>Logout</span>
        </button>
      ) : (
        <button
          onClick={() => setPage('auth')}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px',
            color: page === 'auth' ? 'var(--primary)' : 'var(--text-muted)',
          }}
        >
          <Icon name="person" style={{ fontSize: '24px' }} />
          <span style={{ fontSize: '11px', fontWeight: 600, fontFamily: 'Montserrat' }}>Account</span>
        </button>
      )}
    </nav>
  );
}

// ─── Auth Page ────────────────────────────────────────────────────────────────
function AuthPage({ onLogin, push }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      let res;
      if (mode === 'login') {
        res = await api.loginUser(email, pass);
      } else {
        res = await api.registerUser(name, email, pass);
      }
      // Save JWT token then pass user to parent
      api.saveToken(res.token);
      push(res.message, 'success');
      onLogin(res.user);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 420, margin: '0 auto', padding: '24px 20px 100px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '6px' }}>
          {mode === 'login' ? 'Welcome back 👋' : 'Join MoodTunes 🎵'}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>
          {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
        </p>
      </div>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {mode === 'register' && (
          <input className="input-field" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required />
        )}
        <input className="input-field" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="input-field" placeholder="Password (min 6 characters)" type="password" minLength={6} value={pass} onChange={(e) => setPass(e.target.value)} required />
        {err && <div style={{ color: 'var(--error)', fontSize: '13px', background: 'rgba(255,0,0,0.08)', padding: '10px 14px', borderRadius: 'var(--radius-sm)' }}>{err}</div>}
        <button className="btn-primary" type="submit" disabled={loading} style={{ marginTop: '8px' }}>
          {loading ? '...' : mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>
        <button type="button" className="btn-ghost" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr(''); }}>
          {mode === 'login' ? "Don't have an account? Register" : 'Already have an account? Sign In'}
        </button>
      </form>
    </div>
  );
}

// ─── Discover Page ────────────────────────────────────────────────────────────
function DiscoverPage({ user, favorites, onFav, push }) {
  const [selectedMood, setSelectedMood] = useState(null);
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(false);

  async function selectMood(mood) {
    setSelectedMood(mood);
    setLoading(true);
    try {
      const res = await api.getSongsByMood(mood);
     setSongs(res.recommendations || res.songs || []);
    } catch (e) {
      push(e.message, 'error');
      setSongs([]);
    } finally {
      setLoading(false);
    }
  }

  const favIds = new Set(favorites.map((f) => f.songId?._id || f.songId));

  return (
    <div style={{ padding: '24px 20px 100px', maxWidth: 900, margin: '0 auto' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '4px' }}>🎵 Discover</h1>
        <p style={{ color: 'var(--text-muted)' }}>How are you feeling today?</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px', marginBottom: '32px' }}>
        {Object.entries(MOOD_META).map(([mood, meta]) => (
          <button
            key={mood}
            onClick={() => selectMood(mood)}
            style={{
              padding: '20px 12px',
              borderRadius: 'var(--radius-md)',
              border: `1px solid ${selectedMood === mood ? meta.color : 'var(--border)'}`,
              background: selectedMood === mood ? meta.bg : 'rgba(255,255,255,0.03)',
              cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
              transition: 'all 0.15s',
            }}
          >
            <span style={{ fontSize: '32px' }}>{meta.emoji}</span>
            <span style={{ fontFamily: 'Montserrat', fontWeight: 700, fontSize: '13px', color: selectedMood === mood ? meta.color : 'var(--text)' }}>
              {meta.label}
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{meta.sub}</span>
          </button>
        ))}
      </div>

      {selectedMood && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <span style={{ fontSize: '24px' }}>{MOOD_META[selectedMood].emoji}</span>
            <h2 style={{ fontFamily: 'Montserrat', fontWeight: 700, fontSize: '20px' }}>
              {MOOD_META[selectedMood].label} Songs
            </h2>
          </div>
          {loading ? (
            <Spinner />
          ) : songs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
              No songs found for this mood yet.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
              {songs.map((s) => (
                <SongCard
                  key={s._id}
                  song={s}
                  user={user}
                  isFav={favIds.has(s._id)}
                  onFav={user ? () => onFav(s) : null}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── Songs Page ───────────────────────────────────────────────────────────────
function SongsPage({ user, favorites, onFav, push }) {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterMood, setFilterMood] = useState('');
  const [filterAudio, setFilterAudio] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editSong, setEditSong] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterMood) params.mood = filterMood;
      if (filterAudio) params.hasAudio = 'true';
      const res = await api.getSongs(params);
      setSongs(res.songs || []);
    } catch {
      setSongs([]);
    } finally {
      setLoading(false);
    }
  }, [filterMood, filterAudio]);

  useEffect(() => { load(); }, [load]);

  async function handleDelete(song) {
    if (!confirm(`Delete "${song.title}"?`)) return;
    try {
      await api.deleteSong(song._id);
      push(`"${song.title}" deleted.`, 'success');
      load();
    } catch (e) {
      push(e.message, 'error');
    }
  }

  const favIds = new Set(favorites.map((f) => f.songId?._id || f.songId));
  const filtered = songs.filter((s) =>
    !search || s.title.toLowerCase().includes(search.toLowerCase()) || s.artist.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: '24px 20px 100px', maxWidth: 900, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', gap: '12px', flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '2px' }}>🎶 Songs</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{songs.length} total</p>
        </div>
        {user && (
          <button className="btn-primary" onClick={() => { setEditSong(null); setShowForm(true); }} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Icon name="add" style={{ fontSize: '20px' }} />
            Add Song
          </button>
        )}
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <input
          className="input-field"
          style={{ flex: 1, minWidth: 200 }}
          placeholder="Search songs or artists…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="input-field"
          style={{ width: 'auto' }}
          value={filterMood}
          onChange={(e) => setFilterMood(e.target.value)}
        >
          <option value="">All moods</option>
          {Object.entries(MOOD_META).map(([m, meta]) => (
            <option key={m} value={m}>{meta.emoji} {meta.label}</option>
          ))}
        </select>
        <button
          onClick={() => setFilterAudio((v) => !v)}
          style={{
            background: filterAudio ? 'rgba(83,224,118,0.12)' : 'var(--surface-top)',
            border: `1px solid ${filterAudio ? 'var(--primary)' : 'var(--border)'}`,
            borderRadius: 'var(--radius-md)',
            color: filterAudio ? 'var(--primary)' : 'var(--text-muted)',
            cursor: 'pointer', padding: '0 16px', fontSize: '13px', fontWeight: 600,
            display: 'flex', alignItems: 'center', gap: '6px',
          }}
        >
          <Icon name="audio_file" style={{ fontSize: '18px' }} />
          With Audio
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 0', color: 'var(--text-muted)' }}>
          <Icon name="library_music" style={{ fontSize: '48px', display: 'block', marginBottom: '12px' }} />
          {search || filterMood || filterAudio ? 'No songs match your filters.' : 'No songs yet. Add the first one!'}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {filtered.map((s) => (
            <SongCard
  key={s._id}
  song={s}
  user={user}
  isFav={favIds.has(s._id)}
  onFav={user ? () => onFav(s) : null}
  onEdit={(s) => { setEditSong(s); setShowForm(true); }}
  onDelete={handleDelete}
/>
          ))}
        </div>
      )}

      {showForm && (
        <Modal title={editSong ? 'Edit Song' : 'Add New Song'} onClose={() => setShowForm(false)}>
          <SongForm
            song={editSong}
            onSuccess={() => {
              push(editSong ? 'Song updated!' : 'Song added!', 'success');
              setShowForm(false);
              load();
            }}
            onCancel={() => setShowForm(false)}
          />
        </Modal>
      )}
    </div>
  );
}

// ─── Favorites Page ───────────────────────────────────────────────────────────
function FavoritesPage({ user, favorites, onUnfav, push }) {
  if (!user) {
    return (
      <div style={{ padding: '80px 20px', textAlign: 'center' }}>
        <Icon name="lock" style={{ fontSize: '48px', color: 'var(--text-muted)', display: 'block', marginBottom: '12px' }} />
        <h2 style={{ fontFamily: 'Montserrat', fontWeight: 700, marginBottom: '8px' }}>Sign in to see favorites</h2>
        <p style={{ color: 'var(--text-muted)' }}>Create an account or log in to save your favorite songs.</p>
      </div>
    );
  }

  const songs = favorites.map((f) => ({ ...f.songId, _favId: f._id })).filter(Boolean);

  return (
    <div style={{ padding: '24px 20px 100px', maxWidth: 900, margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '4px' }}>💖 Favorites</h1>
        <p style={{ color: 'var(--text-muted)' }}>{songs.length} saved song{songs.length !== 1 ? 's' : ''}</p>
      </div>
      {songs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 0', color: 'var(--text-muted)' }}>
          <Icon name="heart_broken" style={{ fontSize: '48px', display: 'block', marginBottom: '12px' }} />
          No favorites yet. Explore songs and save the ones you love!
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {songs.map((s) => (
            <SongCard
  key={s._id}
  song={s}
  user={user}
  isFav
  onFav={() => onUnfav(s._favId, s.title)}
/>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState('discover');
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mt_user')); } catch { return null; }
  });
  const [favorites, setFavorites] = useState([]);
  const { toasts, push } = useToast();

  // Listen for token expiry (fired by api.js on 401 response)
  useEffect(() => {
    function onExpired() {
      setUser(null);
      setFavorites([]);
      setPage('auth');
      push('Your session expired. Please sign in again.', 'error');
    }
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [push]);

  // Load favorites whenever user changes
  useEffect(() => {
    if (!user) { setFavorites([]); return; }
    api.getFavorites(user._id)
      .then((r) => setFavorites(r.favorites || []))
      .catch(() => setFavorites([]));
  }, [user]);

  function handleLogin(u) {
    // token is already saved in AuthPage before calling this
    setUser(u);
    localStorage.setItem('mt_user', JSON.stringify(u));
    setPage('discover');
  }

  function handleLogout() {
    setUser(null);
    setFavorites([]);
    api.clearToken();
    localStorage.removeItem('mt_user');
    setPage('discover');
    push('Signed out.', 'info');
  }

  async function handleFav(song) {
    if (!user) { push('Sign in to save favorites.', 'error'); return; }
    const favIds = new Set(favorites.map((f) => f.songId?._id || f.songId));
    if (favIds.has(song._id)) {
      const fav = favorites.find((f) => (f.songId?._id || f.songId) === song._id);
      if (!fav) return;
      try {
        await api.removeFavorite(fav._id);
        setFavorites((prev) => prev.filter((f) => f._id !== fav._id));
        push(`"${song.title}" removed from favorites.`, 'info');
      } catch (e) { push(e.message, 'error'); }
    } else {
      try {
        const res = await api.addFavorite(user._id, song._id);
        setFavorites((prev) => [...prev, res.favorite]);
        push(`"${song.title}" saved! ❤️`, 'success');
      } catch (e) { push(e.message, 'error'); }
    }
  }

  async function handleUnfav(favId, title) {
    try {
      await api.removeFavorite(favId);
      setFavorites((prev) => prev.filter((f) => f._id !== favId));
      push(`"${title}" removed.`, 'info');
    } catch (e) { push(e.message, 'error'); }
  }

  return (
    <>
      <header style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(14,21,14,0.9)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border)',
        padding: '14px 20px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '24px' }}>🎵</span>
          <span style={{ fontFamily: 'Montserrat', fontWeight: 800, fontSize: '20px', color: 'var(--primary)' }}>
            MoodTunes
          </span>
        </div>
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--text-muted)' }}>
            <Icon name="verified_user" style={{ fontSize: '16px', color: 'var(--primary)' }} />
            {user.name}
          </div>
        )}
      </header>

      {page === 'discover'  && <DiscoverPage  user={user} favorites={favorites} onFav={handleFav}    push={push} />}
      {page === 'songs'     && <SongsPage     user={user} favorites={favorites} onFav={handleFav}    push={push} />}
      {page === 'favorites' && <FavoritesPage user={user} favorites={favorites} onUnfav={handleUnfav} push={push} />}
      {page === 'auth'      && <AuthPage onLogin={handleLogin} push={push} />}

      <Nav page={page} setPage={setPage} user={user} onLogout={handleLogout} />
      <Toast toasts={toasts} />
    </>
  );
}
