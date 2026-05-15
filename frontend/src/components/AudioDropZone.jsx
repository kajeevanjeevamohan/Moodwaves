import { useState, useRef } from 'react';
import { Icon } from './UI.jsx';

const ALLOWED_TYPES = [
  'audio/mpeg', 'audio/mp4', 'audio/ogg', 'audio/wav',
  'audio/webm', 'audio/flac', 'audio/x-flac', 'audio/aac', 'audio/x-m4a',
];
const MAX_SIZE_MB = 50;

export default function AudioDropZone({ value, onChange, onClear }) {
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  function validate(file) {
    if (!file) return 'No file selected.';
    if (!ALLOWED_TYPES.includes(file.type) && !file.name.match(/\.(mp3|m4a|ogg|wav|webm|flac|aac)$/i)) {
      return 'Unsupported format. Use MP3, M4A, OGG, WAV, WEBM, FLAC, or AAC.';
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      return `File too large. Maximum size is ${MAX_SIZE_MB} MB.`;
    }
    return '';
  }

  function handle(file) {
    const err = validate(file);
    if (err) { setError(err); return; }
    setError('');
    onChange(file);
  }

  return (
    <div>
      {value ? (
        <div
          className="glass"
          style={{
            borderRadius: 'var(--radius-md)', padding: '16px',
            display: 'flex', alignItems: 'center', gap: '12px',
          }}
        >
          <Icon name="audio_file" style={{ color: 'var(--primary)', fontSize: '28px' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '14px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {value.name}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {(value.size / (1024 * 1024)).toFixed(2)} MB
            </div>
            <audio
              controls
              src={URL.createObjectURL(value)}
              style={{ marginTop: '8px' }}
            />
          </div>
          <button
            type="button"
            onClick={onClear}
            style={{
              background: 'rgba(255,180,171,0.1)', border: 'none',
              color: 'var(--error)', borderRadius: 'var(--radius-sm)',
              padding: '6px', cursor: 'pointer',
            }}
          >
            <Icon name="delete" />
          </button>
        </div>
      ) : (
        <div
          className={`drop-zone${dragOver ? ' drag-over' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const file = e.dataTransfer.files[0];
            if (file) handle(file);
          }}
        >
          <Icon name="audio_file" style={{ fontSize: '36px', color: 'var(--text-muted)', marginBottom: '8px' }} />
          <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '4px' }}>
            Drop audio file here or click to browse
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            MP3 · M4A · OGG · WAV · WEBM · FLAC · AAC &nbsp;·&nbsp; Max 50 MB
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="audio/*"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handle(file);
              e.target.value = '';
            }}
          />
        </div>
      )}
      {error && (
        <div style={{ marginTop: '6px', fontSize: '13px', color: 'var(--error)' }}>{error}</div>
      )}
    </div>
  );
}
