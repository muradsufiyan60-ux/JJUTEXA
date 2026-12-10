import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon, Maximize2, Play, X } from 'lucide-react';
import { EmptyState } from '../../components/common/EmptyState';
import { MediaImage } from '../../components/common/MediaImage';
import { useAppData } from '../../contexts/AppDataContext';
import { useResolvedMedia } from '../../hooks/useResolvedMedia';
import type { GalleryCategory, GalleryItem } from '../../types';
import { formatDisplayDate } from '../../utils/date';

const GALLERY_CATEGORIES: Array<'All' | GalleryCategory> = [
  'All',
  'Hackathons',
  'Competitions',
  'Workshops',
  'Training',
  'Events',
  'Leadership',
  'Club Activities',
  'Projects',
];

const VideoPreview: React.FC<{ item: GalleryItem }> = ({ item }) => {
  const resolved = useResolvedMedia(item.mediaUrl);
  const isExternalLink =
    resolved.includes('youtube.com') ||
    resolved.includes('youtu.be') ||
    resolved.includes('tiktok.com');

  if (isExternalLink) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 bg-[#0B1F3B] p-10 text-center text-white">
        <Play className="h-12 w-12 text-[#3B8BFF]" />
        <p className="text-sm text-neutral-300">External video link attached:</p>
        <a
          href={resolved}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg bg-[#3B8BFF] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#2F74DB]"
        >
          Open Video in New Tab
        </a>
      </div>
    );
  }

  return (
    <video src={resolved} controls className="max-h-[72vh] w-full rounded-xl bg-black">
      Your browser does not support embedded video playback.
    </video>
  );
};

export const GalleryPage: React.FC = () => {
  const { gallery } = useAppData();
  const [category, setCategory] = useState<'All' | GalleryCategory>('All');
  const [mediaFilter, setMediaFilter] = useState<'All' | 'image' | 'video'>('All');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const filtered = useMemo(() => {
    return gallery.filter((item) => {
      const catOk = category === 'All' || item.category === category;
      const typeOk = mediaFilter === 'All' || item.mediaType === mediaFilter;
      return catOk && typeOk;
    });
  }, [category, gallery, mediaFilter]);

  const activeItem = activeIndex !== null ? filtered[activeIndex] ?? null : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % filtered.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, filtered.length]);

  return (
    <div className="bg-white overflow-x-hidden">
      <section className="relative overflow-hidden bg-[#08172C] py-16 text-white sm:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_75%_20%,rgba(59,139,255,0.26),transparent_60%)]" />
        <div className="bg-tech-grid absolute inset-0 opacity-30" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#3B8BFF]/30 bg-[#3B8BFF]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#8BC2FF]">
            Media Archive
          </span>
          <h1 className="mt-5 font-display text-3xl font-extrabold leading-tight sm:text-5xl">
            Photo &amp; Video Gallery
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300">
            Moments from national competitions, hands-on student labs, leadership, and association
            milestones at Jigjiga University.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 border-b border-neutral-200 pb-6 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {GALLERY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    category === cat
                      ? 'bg-[#3B8BFF] text-white'
                      : 'bg-[#F6F8FB] text-[#0B1F3B] hover:bg-neutral-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex gap-1.5">
              {([
                { label: 'All Media', value: 'All' },
                { label: 'Photos', value: 'image' },
                { label: 'Videos', value: 'video' },
              ] as const).map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setMediaFilter(tab.value)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    mediaFilter === tab.value
                      ? 'bg-[#0B1F3B] text-white'
                      : 'bg-[#F6F8FB] text-[#5B6B7F] hover:text-[#0B1F3B]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<ImageIcon className="h-6 w-6" />}
              title="No gallery items in this category"
              description="Admins can upload photos or attach videos from the Admin Gallery manager."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item, idx) => (
                <article
                  key={item.id}
                  onClick={() => setActiveIndex(idx)}
                  className="group cursor-pointer overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-card transition hover:-translate-y-0.5 hover:border-[#3B8BFF]/50 hover:shadow-card-hover"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#0B1F3B]">
                    {item.mediaType === 'image' ? (
                      <MediaImage
                        src={item.mediaUrl}
                        alt={item.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-[#181818] text-white">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#3B8BFF]">
                          <Play className="h-6 w-6 fill-white" />
                        </div>
                        <span className="mt-2 text-xs font-semibold text-neutral-300">
                          Preview Video
                        </span>
                      </div>
                    )}
                    <div className="absolute left-3 top-3 flex gap-1.5">
                      <span className="rounded-full bg-[#0B1F3B]/85 px-2.5 py-0.5 text-xs font-semibold text-white">
                        {item.category}
                      </span>
                    </div>
                    <div className="absolute bottom-3 right-3 rounded-lg bg-black/70 p-1.5 text-white opacity-0 transition group-hover:opacity-100">
                      <Maximize2 className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-medium text-[#3B8BFF]">
                      {formatDisplayDate(item.date)}
                    </p>
                    <h2 className="mt-1 text-base font-bold text-[#0B1F3B] line-clamp-1">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs text-[#5B6B7F] line-clamp-2">{item.description}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Fullscreen Lightbox Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-between bg-black/95 p-4 text-white"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="flex items-center justify-between px-2 py-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <span className="rounded-full bg-[#3B8BFF] px-2.5 py-0.5 text-xs font-bold text-white">
                {activeItem.category}
              </span>
              <span className="ml-3 text-xs text-neutral-400">
                {(activeIndex ?? 0) + 1} / {filtered.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
              aria-label="Close fullscreen preview"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className="relative mx-auto flex max-h-[75vh] w-full max-w-5xl items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {filtered.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) =>
                    prev === null ? null : (prev - 1 + filtered.length) % filtered.length
                  )
                }
                className="absolute left-2 z-10 rounded-full bg-black/70 p-2.5 text-white hover:bg-[#3B8BFF]"
                aria-label="Previous item"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            {activeItem.mediaType === 'image' ? (
              <MediaImage
                src={activeItem.mediaUrl}
                alt={activeItem.title}
                className="max-h-[72vh] w-auto max-w-full rounded-xl object-contain"
              />
            ) : (
              <div className="w-full max-w-3xl">
                <VideoPreview item={activeItem} />
              </div>
            )}

            {filtered.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev === null ? null : (prev + 1) % filtered.length))
                }
                className="absolute right-2 z-10 rounded-full bg-black/70 p-2.5 text-white hover:bg-[#3B8BFF]"
                aria-label="Next item"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}
          </div>

          <div
            className="mx-auto max-w-3xl pb-2 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold">{activeItem.title}</h3>
            <p className="mt-1 text-sm text-neutral-300">{activeItem.description}</p>
          </div>
        </div>
      )}
    </div>
  );
};
