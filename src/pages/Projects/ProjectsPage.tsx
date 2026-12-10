import React, { useMemo, useState } from 'react';
import { FolderGit2, Search } from 'lucide-react';
import { ProjectCard } from '../../components/cards/ProjectCard';
import { EmptyState } from '../../components/common/EmptyState';
import { useAppData } from '../../contexts/AppDataContext';
import type { ProjectCategory, ProjectStatus } from '../../types';

const PROJECT_CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'Web Development',
  'Mobile Development',
  'Artificial Intelligence',
  'Robotics',
  'Networking',
  'Software Engineering',
  'Community Solutions',
];

const PROJECT_STATUSES: Array<'All' | ProjectStatus> = [
  'All',
  'Idea',
  'In Progress',
  'Prototype',
  'Completed',
];

export const ProjectsPage: React.FC = () => {
  const { projects } = useAppData();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | ProjectCategory>('All');
  const [status, setStatus] = useState<'All' | ProjectStatus>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((proj) => {
      const catOk = category === 'All' || proj.category === category;
      const stOk = status === 'All' || proj.status === status;
      const qOk =
        !q ||
        proj.title.toLowerCase().includes(q) ||
        proj.description.toLowerCase().includes(q) ||
        proj.technologies.some((t) => t.toLowerCase().includes(q)) ||
        proj.teamMembers.some((m) => m.toLowerCase().includes(q));
      return catOk && stOk && qOk;
    });
  }, [category, projects, search, status]);

  return (
    <div className="bg-white overflow-x-hidden">
      <section className="relative overflow-hidden bg-[#08172C] py-16 text-white sm:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_75%_20%,rgba(59,139,255,0.26),transparent_60%)]" />
        <div className="bg-tech-grid absolute inset-0 opacity-30" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#3B8BFF]/30 bg-[#3B8BFF]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#8BC2FF]">
            Student Innovation
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">
            Projects Showcase
          </h1>
          <p className="mt-4 max-w-3xl text-base text-neutral-300">
            Explore student-led initiatives supported by JJUTEXA&apos;s Projects Team—from early
            ideas and prototypes to community solutions serving Jigjiga University and local needs.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 space-y-4 border-b border-neutral-200 pb-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="relative w-full max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B7F]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search projects, technologies, teams..."
                  className="w-full rounded-xl border border-neutral-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {PROJECT_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatus(st)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      status === st
                        ? 'bg-[#0B1F3B] text-white'
                        : 'bg-[#F6F8FB] text-[#5B6B7F] hover:text-[#0B1F3B]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {PROJECT_CATEGORIES.map((cat) => (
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
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<FolderGit2 className="h-6 w-6" />}
              title="No matching projects"
              description="Try another category or add new student projects from the Admin Dashboard."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategory('All');
                    setStatus('All');
                  }}
                  className="rounded-lg bg-[#3B8BFF] px-4 py-2 text-xs font-semibold text-white"
                >
                  Reset Filters
                </button>
              }
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
