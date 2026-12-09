import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, User } from 'lucide-react';
import type { NewsArticle } from '../../types';
import { formatDisplayDate } from '../../utils/date';
import { MediaImage } from '../common/MediaImage';

interface NewsCardProps {
  article: NewsArticle;
}

export const NewsCard: React.FC<NewsCardProps> = ({ article }) => {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-card transition duration-300 hover:-translate-y-0.5 hover:border-[#F06427]/40 hover:shadow-card-hover">
      <Link to={`/news/${article.id}`} className="relative aspect-[16/10] overflow-hidden bg-[#111111]">
        <MediaImage
          src={article.featuredImage}
          alt={article.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="rounded-full bg-[#111111]/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            {article.category}
          </span>
          {article.isFeatured && (
            <span className="rounded-full bg-[#F06427] px-2.5 py-1 text-xs font-bold text-white">
              Featured
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#6B7280]">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-[#F06427]" />
              {formatDisplayDate(article.publishedDate)}
            </span>
            <span className="inline-flex items-center gap-1">
              <User className="h-3.5 w-3.5 text-[#F06427]" />
              {article.author}
            </span>
          </div>

          <h3 className="mt-2.5 text-lg font-bold leading-snug text-[#111111] transition group-hover:text-[#F06427]">
            <Link to={`/news/${article.id}`}>{article.title}</Link>
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#6B7280] line-clamp-3">
            {article.description}
          </p>
        </div>

        <Link
          to={`/news/${article.id}`}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#F06427] transition group-hover:gap-2.5"
        >
          Read Article
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
};
