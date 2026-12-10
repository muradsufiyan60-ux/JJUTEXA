import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Trophy, User, Video } from 'lucide-react';
import { NewsCard } from '../../components/cards/NewsCard';
import { EmptyState } from '../../components/common/EmptyState';
import { MediaImage } from '../../components/common/MediaImage';
import { Modal } from '../../components/common/Modal';
import { useAppData } from '../../contexts/AppDataContext';
import { formatDisplayDate } from '../../utils/date';

export const NewsDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { news } = useAppData();
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const article = news.find(
    (item) => (item.id === id || item.slug === id) && item.status === 'Published'
  );

  if (!article) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20">
        <EmptyState
          title="Article not found"
          description="This news article is currently unavailable or unpublished."
          action={
            <Link
              to="/news"
              className="rounded-lg bg-[#3B8BFF] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Back to News
            </Link>
          }
        />
      </div>
    );
  }

  const related = news
    .filter((item) => item.id !== article.id && item.status === 'Published')
    .slice(0, 3);

  const paragraphs = article.content.split(/\n\s*\n/).filter(Boolean);

  return (
    <div className="bg-white overflow-x-hidden">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/news"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B8BFF] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All News
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <span className="rounded-full bg-[#0B1F3B] px-3 py-1 text-xs font-semibold text-white">
            {article.category}
          </span>
          {article.isOfficialAchievement && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#3B8BFF] px-3 py-1 text-xs font-bold text-white">
              <Trophy className="h-3.5 w-3.5" />
              Official Achievement
            </span>
          )}
        </div>

        <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight text-[#0B1F3B] sm:text-4xl">
          {article.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-4 border-b border-neutral-200 pb-6 text-sm text-[#5B6B7F]">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-[#3B8BFF]" />
            {formatDisplayDate(article.publishedDate)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <User className="h-4 w-4 text-[#3B8BFF]" />
            {article.author}
          </span>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-neutral-200 bg-[#0B1F3B] shadow-card">
          <MediaImage
            src={article.featuredImage}
            alt={article.title}
            className="max-h-[520px] w-full object-cover"
          />
        </div>

        <div className="mt-8 space-y-5 text-base leading-relaxed text-[#0B1F3B]">
          {paragraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        {/* Additional Images */}
        {article.additionalImages.length > 0 && (
          <div className="mt-10 border-t border-neutral-200 pt-8">
            <h2 className="text-lg font-bold text-[#0B1F3B]">Event Photographs</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {article.additionalImages.map((img, index) => (
                <button
                  key={`${img}-${index}`}
                  type="button"
                  onClick={() => setLightboxImage(img)}
                  className="group aspect-[4/3] overflow-hidden rounded-xl border border-neutral-200 bg-[#F6F8FB]"
                >
                  <MediaImage
                    src={img}
                    alt={`${article.title} photo ${index + 1}`}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Video URL */}
        {article.videoUrl && (
          <div className="mt-8 rounded-2xl border border-neutral-200 bg-[#F6F8FB] p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#0B1F3B]">
              <Video className="h-4 w-4 text-[#3B8BFF]" />
              Related Video Coverage
            </h3>
            <a
              href={article.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-sm font-semibold text-[#3B8BFF] underline"
            >
              Watch Video Resource ({article.videoUrl})
            </a>
          </div>
        )}

        {/* Related News */}
        {related.length > 0 && (
          <div className="mt-16 border-t border-neutral-200 pt-10">
            <h2 className="text-2xl font-extrabold text-[#0B1F3B]">Related News & Updates</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <NewsCard key={item.id} article={item} />
              ))}
            </div>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(lightboxImage)}
        onClose={() => setLightboxImage(null)}
        title="Event Photograph"
        maxWidthClass="max-w-4xl"
      >
        {lightboxImage && (
          <div className="overflow-hidden rounded-xl bg-[#0B1F3B]">
            <MediaImage
              src={lightboxImage}
              alt={article.title}
              className="max-h-[75vh] w-full object-contain"
            />
          </div>
        )}
      </Modal>
    </div>
  );
};
