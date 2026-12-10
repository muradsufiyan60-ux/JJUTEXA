import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Search, Trophy, User } from 'lucide-react';
import { NewsCard } from '../../components/cards/NewsCard';
import { EmptyState } from '../../components/common/EmptyState';
import { MediaImage } from '../../components/common/MediaImage';
import { useAppData } from '../../contexts/AppDataContext';
import type { NewsCategory } from '../../types';
import { formatDisplayDate } from '../../utils/date';

const NEWS_CATEGORIES: Array<'All' | NewsCategory> = [
  'All',
  'Achievements',
  'Announcements',
  'Hackathons',
  'Competitions',
  'Workshops',
  'Events',
  'Technology News',
  'Club Activities',
];

export const NewsPage: React.FC = () => {
  const { news } = useAppData();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | NewsCategory>('All');

  const publishedNews = useMemo(
    () =>
      news
        .filter((item) => item.status === 'Published')
        .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate)),
    [news]
  );

  const featuredArticle =
    publishedNews.find((item) => item.isFeatured) ?? publishedNews[0] ?? null;

  const filteredNews = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedNews.filter((item) => {
      const matchesCat = category === 'All' || item.category === category;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [category, publishedNews, search]);

  return (
    <div className="bg-white overflow-x-hidden">
      <section className="relative overflow-hidden bg-[#08172C] py-16 text-white sm:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_75%_20%,rgba(59,139,255,0.26),transparent_60%)]" />
        <div className="bg-tech-grid absolute inset-0 opacity-30" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#3B8BFF]/30 bg-[#3B8BFF]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#8BC2FF]">
            JJUTEXA Newsroom
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">
            News &amp; Achievements
          </h1>
          <p className="mt-4 max-w-3xl text-base text-neutral-300">
            Official association announcements, national competition milestones, workshops, and
            student technology updates.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Featured Article */}
          {featuredArticle && category === 'All' && !search.trim() && (
            <div className="mb-12 overflow-hidden rounded-3xl border border-[#3B8BFF]/30 bg-[#EEF5FF]/40 shadow-card">
              <div className="grid items-center lg:grid-cols-12">
                <div className="relative aspect-[16/10] h-full overflow-hidden bg-[#0B1F3B] lg:col-span-6 lg:min-h-[360px]">
                  <MediaImage
                    src={featuredArticle.featuredImage}
                    alt={featuredArticle.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#3B8BFF] px-3 py-1 text-xs font-bold text-white">
                    <Trophy className="h-3.5 w-3.5" />
                    Featured {featuredArticle.category}
                  </span>
                </div>
                <div className="p-6 sm:p-10 lg:col-span-6">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#5B6B7F]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#3B8BFF]" />
                      {formatDisplayDate(featuredArticle.publishedDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-[#3B8BFF]" />
                      {featuredArticle.author}
                    </span>
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-extrabold leading-snug text-[#0B1F3B] sm:text-3xl">
                    {featuredArticle.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#5B6B7F] sm:text-base">
                    {featuredArticle.description}
                  </p>
                  <Link
                    to={`/news/${featuredArticle.id}`}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B1F3B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3B8BFF]"
                  >
                    Read Full Story
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Search & Category Filter */}
          <div className="mb-8 flex flex-col gap-4 border-b border-neutral-200 pb-6">
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B7F]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search news, hackathons, announcements..."
                className="w-full rounded-xl border border-neutral-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {NEWS_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    category === cat
                      ? 'bg-[#3B8BFF] text-white'
                      : 'bg-[#F6F8FB] text-[#0B1F3B] hover:bg-neutral-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredNews.length === 0 ? (
            <EmptyState
              title="No matching news articles"
              description="Try clearing your search filter or switching to All categories."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategory('All');
                  }}
                  className="rounded-lg bg-[#3B8BFF] px-4 py-2 text-xs font-semibold text-white"
                >
                  Reset Filters
                </button>
              }
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredNews.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
