import { useRef, useState } from 'react';
import { Loader2, Upload } from 'lucide-react';
import SafeImage from '../SafeImage';
import { compressImageToDataUrl } from '../../lib/imageUpload';

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
}

export default function ImageField({
  label,
  value,
  onChange,
  placeholder = 'https://... or upload from device',
}: ImageFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file?: File) => {
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      onChange(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process image.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-royal-deep">{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value.startsWith('data:') ? '[Uploaded device image]' : value}
          onChange={(e) => onChange(e.target.value)}
          readOnly={value.startsWith('data:')}
          placeholder={placeholder}
          className="flex-1 px-3.5 py-2.5 rounded-xl border border-plum-border bg-white text-sm text-ink focus:outline-none focus:border-royal read-only:bg-orchid/60 read-only:text-ink-muted"
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-orchid border border-plum-border text-royal text-xs font-semibold hover:bg-blush-pop transition-colors disabled:opacity-60 whitespace-nowrap"
        >
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          {uploading ? 'Compressing...' : 'Upload Photo'}
        </button>
        {value.startsWith('data:') && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="px-3 py-2.5 rounded-xl border border-plum-border text-xs font-medium text-ink-muted hover:text-royal"
          >
            Clear
          </button>
        )}
      </div>
      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
      {value && (
        <div className="w-28 h-20 rounded-xl overflow-hidden border border-plum-border bg-orchid">
          <SafeImage src={value} alt={label} className="w-full h-full object-cover" />
        </div>
      )}
    </div>
  );
}
