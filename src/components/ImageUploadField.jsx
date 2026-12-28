import { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { adminApi } from '../services/api';

export function ImageUploadField({
  label,
  value = '',
  onChange,
  folder = 'general',
  placeholder = 'Upload an image or paste URL',
  previewHeight = 96,
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('folder', folder);
      const res = await adminApi.post('/upload', fd);
      onChange(res.data.data.url);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div>
      {label && <label className="sln-eyebrow d-block mb-1">{label}</label>}
      <div className="d-flex flex-wrap gap-2 align-items-center mb-2">
        <label
          className="btn-sln-outline py-2 px-3 m-0"
          style={{ cursor: uploading ? 'not-allowed' : 'pointer', fontSize: 10.5 }}
        >
          <Upload size={13} /> {uploading ? 'Uploading...' : 'Upload Image'}
          <input type="file" hidden accept="image/*" disabled={uploading} onChange={handleFile} />
        </label>
        <input
          type="text"
          className="sln-input flex-grow-1"
          style={{ minWidth: 180 }}
          placeholder={placeholder}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
        {value && (
          <button
            type="button"
            className="btn btn-sm btn-outline-danger rounded-0 py-2 px-2"
            title="Remove image"
            onClick={() => onChange('')}
          >
            <X size={14} />
          </button>
        )}
      </div>
      {error && <div className="text-danger mb-1" style={{ fontSize: 11.5 }}>{error}</div>}
      {value && (
        <div
          className="border d-inline-flex align-items-center justify-content-center p-1"
          style={{ background: folder === 'branding' ? '#0c131d' : '#f8f6f2' }}
        >
          <img
            src={value}
            alt={label || 'Preview'}
            style={{ maxHeight: previewHeight, maxWidth: 220, objectFit: 'contain' }}
          />
        </div>
      )}
    </div>
  );
}
