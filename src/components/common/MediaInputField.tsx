import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { contentApi } from '../../services/contentService';
import { MediaImage } from './MediaImage';

const PRESET_MEDIA = [
  { label: 'Hackathon Award', url: '/images/hackathon-award.jpg' },
  { label: 'Hackathon Collage', url: '/images/hackathon-haramaya.jpg' },
  { label: 'Hackathon Lab', url: '/images/hackathon-lab.jpg' },
  { label: 'Team Leader', url: '/images/hackathon-leader.jpg' },
  { label: 'JJUTEXA Seal', url: '/logo/jjutexa-seal.png' },
];

interface MediaInputFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  accept?: string;
  allowVideo?: boolean;
}

export const MediaInputField: React.FC<MediaInputFieldProps> = ({
  label,
  value,
  onChange,
  accept = 'image/*',
  allowVideo = false,
}) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const url = await contentApi.uploadMedia(file);
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload file to the server.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-[#0B1F3B]">{label}</label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/hackathon-award.jpg or https://..."
          className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
        />
        <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#0B1F3B] bg-[#0B1F3B] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#2a2a2a]">
          <Upload className="h-3.5 w-3.5" />
          {uploading ? 'Saving...' : allowVideo ? 'Upload Media' : 'Upload Image'}
          <input
            type="file"
            accept={accept}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center justify-center rounded-lg border border-neutral-300 p-2 text-[#5B6B7F] hover:bg-[#F6F8FB] hover:text-[#0B1F3B]"
            aria-label="Clear media"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-[#5B6B7F]">Quick select:</span>
        {PRESET_MEDIA.map((preset) => (
          <button
            key={preset.url}
            type="button"
            onClick={() => onChange(preset.url)}
            className={`rounded-md border px-2 py-0.5 text-xs transition ${
              value === preset.url
                ? 'border-[#3B8BFF] bg-[#EEF5FF] font-semibold text-[#3B8BFF]'
                : 'border-neutral-200 bg-[#F6F8FB] text-[#5B6B7F] hover:border-neutral-300'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      {value && (
        <div className="mt-2 h-28 w-44 overflow-hidden rounded-lg border border-neutral-200 bg-[#F6F8FB]">
          <MediaImage src={value} alt="Selected media preview" />
        </div>
      )}
    </div>
  );
};
