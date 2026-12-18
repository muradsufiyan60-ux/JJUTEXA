import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  Globe2,
  Lightbulb,
  Sparkles,
  Target,
  Trophy,
  UserPlus,
} from 'lucide-react';
import { CourseCard } from '../../components/cards/CourseCard';
import { EventCard } from '../../components/cards/EventCard';
import { LeadershipCard } from '../../components/cards/LeadershipCard';
import { NewsCard } from '../../components/cards/NewsCard';
import { LeadershipProfileDetails } from '../../components/leadership/LeadershipProfileDetails';
import { MediaImage } from '../../components/common/MediaImage';
import { Modal } from '../../components/common/Modal';
import { Reveal } from '../../components/common/Reveal';
import { SectionHeading } from '../../components/common/SectionHeading';
import { useAppData } from '../../contexts/AppDataContext';
import { ACTIVITY_PILLARS, PROPOSAL_OBJECTIVES } from '../../data/proposalContent';
import type { LeadershipMember } from '../../types';

/* Animated counter for genuine stats */
const CountUp: React.FC<{ end: number; suffix?: string; duration?: number }> = ({
  end,
  suffix = '',
  duration = 1400,
}) => {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLSpanElement | null>(null);
  const started = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setValue(end);
      return;
    }

    let rafId = 0;
    started.current = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            // easeOutCubic
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(Math.round(eased * end));
            if (progress < 1) rafId = requestAnimationFrame(tick);
          };
          rafId = requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [duration, end]);

  return (
    <span ref={ref}>
      {value}
      {suffix}
    </span>
  );
};

export const HomePage: React.FC = () => {
  const {
    settings,
    news,
    courses,
    enrollments,
    events,
    eventRegistrations,
    leadership,
    approvedMembersCount,
  } = useAppData();

  const publishedNews = news.filter((n) => n.status === 'Published');
  const achievementArticle =
    publishedNews.find((n) => n.isOfficialAchievement) ??
    publishedNews.find((n) => n.isFeatured) ??
    publishedNews[0];

  const latestNews = publishedNews.slice(0, 3);
  const visibleCourses = courses.filter((c) => c.isPublished !== false);
  const featuredCourses = [...visibleCourses]
    .sort((a, b) => {
      const rank = (s: string) => (s === 'Registration Open' ? 0 : s === 'Ongoing' ? 1 : 2);
      return rank(a.status) - rank(b.status);
    })
    .slice(0, 3);
  const upcomingEvents = events
    .filter((e) => e.eventStatus === 'Published' && e.timelineStatus !== 'Completed')
    .slice(0, 3);
  const visibleLeaders = leadership.filter((l) => l.isPublished !== false);
  const executiveLeaders = visibleLeaders.filter((l) => l.group === 'Executive Committee');
  const [selectedLeader, setSelectedLeader] = useState<LeadershipMember | null>(null);

  const objectiveIcons = [Code2, Lightbulb, Briefcase, Globe2];

  return (
    <div className="overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="relative isolate overflow-hidden bg-[#08172C] text-white">
        {/* Background layers */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_70%_20%,rgba(59,139,255,0.28),transparent_60%),radial-gradient(ellipse_50%_50%_at_15%_80%,rgba(212,168,83,0.10),transparent_60%)]" />
        <div className="bg-tech-grid absolute inset-0 opacity-40" />
        <div className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-[#3B8BFF]/20 blur-3xl animate-pulse-soft" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-[#3B8BFF]/10 blur-3xl" />
        {/* Decorative ring */}
        <div className="pointer-events-none absolute right-[8%] top-[12%] hidden h-72 w-72 rounded-full border border-white/10 lg:block" />
        <div className="pointer-events-none absolute right-[10%] top-[16%] hidden h-56 w-56 rounded-full border border-[#3B8BFF]/20 lg:block" />

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 sm:pb-24 sm:pt-14 lg:px-8 lg:pb-28 lg:pt-20">
          <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#3B8BFF]/30 bg-[#3B8BFF]/10 px-4 py-2 text-xs font-semibold text-[#8BC2FF] backdrop-blur-sm">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#3B8BFF] opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#3B8BFF]" />
                </span>
                <span>{settings.heroBadge}</span>
              </div>

              <div className="mt-7 flex items-center gap-4">
                <span className="font-display text-sm font-extrabold uppercase tracking-[0.28em] text-[#6FB0FF]">
                  {settings.abbreviation}
                </span>
                <span className="h-px w-10 bg-white/20" />
                <span className="text-xs font-medium tracking-wide text-slate-300 sm:text-sm">
                  {settings.associationName}
                </span>
              </div>

              <h1 className="mt-6 max-w-4xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.6rem] xl:text-6xl">
                <span className="block text-balance">{settings.heroHeading}</span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {settings.heroSubtext}
              </p>

              <div className="mt-5 flex items-center gap-3">
                <span className="h-px w-8 bg-[#D4A853]/70" />
                <p className="text-sm font-semibold italic text-[#E7C97A]">
                  “{settings.slogan}”
                </p>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  to="/events"
                  className="group inline-flex items-center gap-2.5 rounded-xl bg-[#3B8BFF] px-7 py-4 text-sm font-bold text-white shadow-[0_12px_28px_-10px_rgba(59,139,255,0.8)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2F74DB] hover:shadow-[0_16px_32px_-10px_rgba(59,139,255,0.9)]"
                >
                  Explore Our Activities
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/membership"
                  className="group inline-flex items-center gap-2.5 rounded-xl border border-white/20 bg-white/5 px-7 py-4 text-sm font-bold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/10"
                >
                  <UserPlus className="h-4 w-4 text-[#6FB0FF]" />
                  Become a Member
                </Link>
              </div>

              {/* Trust / quick stats */}
              <div className="mt-12 grid grid-cols-3 gap-6 border-t border-white/10 pt-8 sm:max-w-lg">
                <div>
                  <p className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                    <CountUp end={approvedMembersCount} suffix="+" />
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-400">Active Members</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                    <CountUp end={visibleCourses.length} />
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-400">Training Tracks</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#6FB0FF] sm:text-3xl">
                    3rd
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-400">National Rank</p>
                </div>
              </div>
            </div>

            {/* Right Visual Showcase */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                {/* Glow behind card */}
                <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-[#3B8BFF]/20 via-transparent to-[#D4A853]/10 blur-2xl" />
                <div className="relative rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-2xl backdrop-blur-md sm:p-8">
                  <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-6">
                    <div className="flex items-center gap-4">
                      <div className="relative h-20 w-20 overflow-hidden rounded-2xl bg-white p-1.5 shadow-lg ring-1 ring-white/20 sm:h-24 sm:w-24">
                        <MediaImage
                          src={settings.logoUrl}
                          alt={`${settings.abbreviation} Official Seal`}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div>
                        <p className="font-display text-xl font-extrabold text-white">
                          {settings.abbreviation}
                        </p>
                        <p className="mt-1 text-xs font-medium text-slate-300">
                          Jigjiga University
                        </p>
                        <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#6FB0FF]">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          Student Innovation Hub
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 transition hover:bg-white/[0.08]">
                      <p className="font-display text-2xl font-extrabold text-white">
                        <CountUp end={approvedMembersCount} />
                      </p>
                      <p className="mt-1 text-xs text-slate-400">Approved Members</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 transition hover:bg-white/[0.08]">
                      <p className="font-display text-2xl font-extrabold text-[#6FB0FF]">
                        <CountUp end={visibleCourses.length} />
                      </p>
                      <p className="mt-1 text-xs text-slate-400">Training Modules</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 transition hover:bg-white/[0.08]">
                      <p className="font-display text-2xl font-extrabold text-white">
                        <CountUp end={upcomingEvents.length} />
                      </p>
                      <p className="mt-1 text-xs text-slate-400">Upcoming Activities</p>
                    </div>
                    <div className="rounded-2xl border border-[#D4A853]/20 bg-[#D4A853]/10 p-4">
                      <p className="font-display text-2xl font-extrabold text-[#E7C97A]">3rd</p>
                      <p className="mt-1 text-xs text-[#E7C97A]/80">National Hackathon</p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0B1F3B]/60 p-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3B8BFF]/15 text-[#6FB0FF]">
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">Built by students, for impact</p>
                        <p className="text-xs text-slate-400">Learn • Build • Innovate • Lead</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom wave divider */}
        <div className="absolute inset-x-0 bottom-0 leading-none">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-10 w-full sm:h-14 lg:h-20" preserveAspectRatio="none">
            <path d="M0 80V32C120 48 240 64 360 58.7C480 53 600 27 720 21.3C840 16 960 32 1080 42.7C1200 53 1320 59 1380 61.3L1440 64V80H0Z" fill="#F8FAFC"/>
          </svg>
        </div>
      </section>

      {/* FEATURED OFFICIAL ACHIEVEMENT SPOTLIGHT */}
      {achievementArticle && (
        <section className="bg-[#F8FAFC] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_20px_50px_-20px_rgba(11,31,59,0.18)]">
                <div className="grid lg:grid-cols-12">
                  <div className="relative min-h-[280px] overflow-hidden bg-[#0B1F3B] lg:col-span-5">
                    <MediaImage
                      src={achievementArticle.featuredImage}
                      alt={achievementArticle.title}
                      className="absolute inset-0 h-full w-full object-cover transition duration-700 hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#08172C]/50 via-transparent to-transparent lg:bg-gradient-to-r" />
                    <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-[#D4A853] px-4 py-1.5 text-xs font-bold text-[#0B1F3B] shadow-lg">
                      <Trophy className="h-3.5 w-3.5" />
                      Official Achievement
                    </div>
                  </div>

                  <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-7 lg:p-12">
                    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#3B8BFF]">
                      <span className="h-px w-5 bg-[#3B8BFF]" />
                      National Recognition • Haramaya University
                    </span>
                    <h2 className="mt-4 font-display text-2xl font-extrabold leading-snug text-[#0B1F3B] sm:text-3xl lg:text-4xl">
                      {achievementArticle.title}
                    </h2>
                    <p className="mt-4 text-base leading-relaxed text-[#5B6B7F]">
                      {achievementArticle.description}
                    </p>
                    <div className="mt-7 flex flex-wrap gap-3">
                      <Link
                        to={`/news/${achievementArticle.id}`}
                        className="group inline-flex items-center gap-2 rounded-xl bg-[#0B1F3B] px-6 py-3 text-sm font-bold text-white transition-all duration-200 hover:bg-[#3B8BFF] hover:-translate-y-0.5"
                      >
                        Read Full Story
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                      <Link
                        to="/gallery"
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-[#0B1F3B] transition-all duration-200 hover:border-[#3B8BFF]/30 hover:bg-[#F6F8FB]"
                      >
                        View Event Photos
                        <ArrowUpRight className="h-4 w-4 text-[#5B6B7F]" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* ABOUT JJUTEXA + MISSION & VISION */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-10">
            <div className="lg:col-span-5">
              <Reveal>
                <SectionHeading
                  eyebrow="About JJUTEXA"
                  title="A student-led technology community built for real impact"
                  description={settings.aboutOverview}
                />
                <div className="mt-8 space-y-4">
                  {[
                    'Practical skill-building through workshops and peer learning.',
                    'Collaborative projects that solve real campus and community problems.',
                    'A supportive platform for innovation, leadership, and national competitions.',
                  ].map((point) => (
                    <div key={point} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EEF5FF] text-[#3B8BFF]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </span>
                      <p className="text-sm leading-relaxed text-[#5B6B7F]">{point}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-8">
                  <Link
                    to="/about"
                    className="group inline-flex items-center gap-2 rounded-xl bg-[#0B1F3B] px-6 py-3 text-sm font-bold text-white transition-all duration-200 hover:bg-[#3B8BFF] hover:-translate-y-0.5"
                  >
                    Learn More About Us
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </Reveal>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              <Reveal delay={100} className="sm:col-span-1">
                <div className="group relative h-full overflow-hidden rounded-2xl border border-[#0B1F3B]/10 bg-[#0B1F3B] p-7 text-white shadow-card transition duration-300 hover:-translate-y-1">
                  <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#3B8BFF]/20 blur-2xl transition group-hover:bg-[#3B8BFF]/30" />
                  <div className="relative">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#3B8BFF] text-white shadow-lg shadow-[#3B8BFF]/30">
                      <Target className="h-5 w-5" />
                    </div>
                    <span className="mt-5 inline-block text-[11px] font-bold uppercase tracking-[0.2em] text-[#6FB0FF]">
                      Our Mission
                    </span>
                    <h3 className="mt-2 font-display text-2xl font-bold">Driving practical innovation</h3>
                    <p className="mt-4 text-sm leading-relaxed text-slate-300">“{settings.mission}”</p>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={200} className="sm:col-span-1">
                <div className="group relative h-full overflow-hidden rounded-2xl border border-slate-200 bg-[#F6F8FB] p-7 shadow-card transition duration-300 hover:-translate-y-1 hover:border-[#3B8BFF]/20">
                  <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#D4A853]/10 blur-2xl" />
                  <div className="relative">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#0B1F3B] shadow-sm ring-1 ring-slate-200">
                      <Compass className="h-5 w-5 text-[#3B8BFF]" />
                    </div>
                    <span className="mt-5 inline-block text-[11px] font-bold uppercase tracking-[0.2em] text-[#3B8BFF]">
                      {settings.visionStatus === 'approved' ? 'Our Vision' : 'Vision (Draft)'}
                    </span>
                    <h3 className="mt-2 font-display text-2xl font-bold text-[#0B1F3B]">A future-ready community</h3>
                    <p className="mt-4 text-sm leading-relaxed text-[#5B6B7F]">“{settings.vision}”</p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* OBJECTIVES */}
      <section className="relative overflow-hidden bg-[#F6F8FB] py-20 sm:py-24">
        {/* Subtle brand accents kept inside the section to avoid horizontal overflow */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -right-24 top-16 h-64 w-64 rounded-full bg-[#3B8BFF]/5 blur-3xl" />
          <div className="absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-[#D4A853]/5 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Our Objectives"
              title="Focused on growth, innovation, and community impact"
              description="Guided by JJUTEXA's establishment proposal to bridge academic theory with hands-on technology, teamwork, and local solutions."
              align="center"
            />
          </Reveal>

          <div className="mt-12 grid gap-5 sm:mt-14 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">
            {PROPOSAL_OBJECTIVES.slice(0, 4).map((obj, idx) => {
              const Icon = objectiveIcons[idx] ?? Code2;
              return (
                <Reveal key={obj.title} variant="right" delay={idx * 120} className="h-full">
                  <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-[#3B8BFF]/30 hover:shadow-card-hover sm:p-7">
                    <span
                      aria-hidden
                      className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#3B8BFF] to-[#6FB0FF] transition-transform duration-500 group-hover:scale-x-100"
                    />

                    <div className="flex items-start justify-between gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#3B8BFF] ring-1 ring-[#3B8BFF]/10 transition-all duration-300 group-hover:bg-[#3B8BFF] group-hover:text-white group-hover:shadow-lg group-hover:shadow-[#3B8BFF]/25">
                        <Icon className="h-5 w-5" aria-hidden />
                      </div>
                      <span
                        aria-hidden
                        className="font-display text-sm font-extrabold tracking-[0.18em] text-[#D4A853] transition-colors duration-300 group-hover:text-[#3B8BFF]"
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <h3 className="mt-6 font-display text-lg font-bold leading-snug text-[#0B1F3B]">{obj.title}</h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-[#5B6B7F]">{obj.description}</p>

                    <div aria-hidden className="mt-6 flex items-center gap-2">
                      <span className="h-px w-6 bg-[#3B8BFF]/40 transition-all duration-300 group-hover:w-10 group-hover:bg-[#3B8BFF]" />
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 transition-colors duration-300 group-hover:text-[#3B8BFF]">
                        Objective
                      </span>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* CORE ACTIVITIES */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <SectionHeading
                eyebrow="What We Do"
                title="Programs that turn curiosity into capability"
                description="From hands-on training to national competitions, JJUTEXA creates spaces where students learn, build, and lead together."
              />
              <Link
                to="/projects"
                className="group inline-flex items-center gap-2 self-start text-sm font-bold text-[#3B8BFF] transition hover:text-[#2F74DB] shrink-0"
              >
                Explore student projects
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {ACTIVITY_PILLARS.map((pillar, idx) => (
              <Reveal key={pillar.title} delay={idx * 80}>
                <div className="group h-full rounded-2xl border border-slate-200/80 bg-[#FBFCFE] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#3B8BFF]/20 hover:bg-white hover:shadow-card-hover">
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1F3B] text-[#6FB0FF] shadow-sm transition-colors duration-300 group-hover:bg-[#3B8BFF] group-hover:text-white">
                      <Cpu className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#0B1F3B]">{pillar.title}</h3>
                  </div>
                  <ul className="mt-5 space-y-3">
                    {pillar.items.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-[#5B6B7F]">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B8BFF]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED COURSES */}
      <section className="bg-[#F6F8FB] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <SectionHeading
                eyebrow="Skill Development"
                title="Practical courses built for future-ready students"
                description="Peer-led training tracks that help students master in-demand technologies through hands-on learning."
              />
              <Link
                to="/courses"
                className="group inline-flex items-center gap-2 self-start text-sm font-bold text-[#3B8BFF] transition hover:text-[#2F74DB] shrink-0"
              >
                <BookOpen className="h-4 w-4" />
                View all courses
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.map((course, idx) => (
              <Reveal key={course.id} delay={idx * 100}>
                <CourseCard
                  course={course}
                  enrolledCount={
                    enrollments.filter((e) => e.courseId === course.id && e.status !== 'Cancelled').length
                  }
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* LATEST NEWS */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <SectionHeading
                eyebrow="News & Updates"
                title="Stories, milestones, and official announcements"
                description="Stay informed about JJUTEXA achievements, events, and opportunities across Jigjiga University."
              />
              <Link
                to="/news"
                className="group inline-flex items-center gap-2 self-start text-sm font-bold text-[#3B8BFF] transition hover:text-[#2F74DB] shrink-0"
              >
                View all news
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {latestNews.map((article, idx) => (
              <Reveal key={article.id} delay={idx * 100}>
                <NewsCard article={article} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* LEADERSHIP PREVIEW (Continuous full-viewport conveyor) */}
      <section className="relative overflow-hidden bg-[#08172C] py-20 text-white sm:py-24">
        {/* Layered navy backdrop with a subtle dot matrix */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_12%_8%,rgba(59,139,255,0.2),transparent_62%),radial-gradient(ellipse_50%_45%_at_90%_88%,rgba(212,168,83,0.1),transparent_60%)]" />
          <div className="leadership-section-dots absolute inset-0" />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Student Leadership"
            title="Meet the team guiding JJUTEXA forward"
            description="Dedicated student leaders coordinating programs, projects, and partnerships with transparency and purpose."
            light
          />
        </div>

        <div
          className="leadership-conveyor relative mt-14 w-full"
          role="region"
          aria-label="Student leadership profiles"
        >
          {/* Four identical groups keep the loop seamless; only the first is exposed to assistive tech. */}
          <div className="leadership-conveyor-track">
            {[0, 1, 2, 3].map((groupIndex) => (
              <div
                key={groupIndex}
                data-duplicate={groupIndex > 0 ? 'true' : undefined}
                aria-hidden={groupIndex > 0 ? true : undefined}
                className="leadership-conveyor-group"
              >
                {executiveLeaders.map((leader) => (
                  <div key={leader.id} className="leadership-conveyor-card">
                    <LeadershipCard
                      member={leader}
                      onSelect={setSelectedLeader}
                      focusable={groupIndex === 0}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mx-auto mt-10 max-w-2xl text-center text-sm text-slate-400">
            JJUTEXA leadership is student-driven and accountable.{' '}
            <Link
              to="/leadership"
              className="font-semibold text-[#8BC2FF] underline decoration-[#3B8BFF]/40 underline-offset-4 transition hover:text-white hover:decoration-white"
            >
              View full profiles, duties, and team structure
            </Link>
            .
          </p>
        </div>
      </section>

      {/* UPCOMING EVENTS */}
      <section className="bg-[#F6F8FB] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <SectionHeading
                eyebrow="Events & Hackathons"
                title="Join what’s happening next"
                description="Workshops, build sessions, and competitions where ideas become real projects and meaningful connections."
              />
              <Link
                to="/events"
                className="group inline-flex items-center gap-2 self-start text-sm font-bold text-[#3B8BFF] transition hover:text-[#2F74DB] shrink-0"
              >
                <Calendar className="h-4 w-4" />
                View all events
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {upcomingEvents.map((evt, idx) => (
              <Reveal key={evt.id} delay={idx * 100}>
                <EventCard
                  event={evt}
                  registeredCount={
                    eventRegistrations.filter((r) => r.eventId === evt.id && r.status !== 'Cancelled').length
                  }
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal variant="scale">
            <div className="relative overflow-hidden rounded-3xl bg-[#0B1F3B] px-8 py-12 text-white shadow-2xl sm:px-12 sm:py-16">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_80%_20%,rgba(59,139,255,0.35),transparent_60%),radial-gradient(ellipse_40%_50%_at_10%_90%,rgba(212,168,83,0.18),transparent_60%)]" />
              <div className="bg-tech-grid absolute inset-0 opacity-20" />
              <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#D4A853]/30 bg-[#D4A853]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#E7C97A]">
                    <Award className="h-3.5 w-3.5" />
                    Open to Jigjiga University Students
                  </span>
                  <h2 className="mt-5 font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                    Ready to build the future with JJUTEXA?
                  </h2>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
                    Join a community of creators, engineers, and problem-solvers. Learn new skills, work on real projects, and grow with a team that believes in your potential.
                  </p>
                </div>
                <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col lg:items-stretch">
                  <Link
                    to="/membership"
                    className="group inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#3B8BFF] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-[#3B8BFF]/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2F74DB]"
                  >
                    <UserPlus className="h-4 w-4" />
                    Apply for Membership
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-8 py-4 text-sm font-bold text-white transition-all duration-200 hover:bg-white/10"
                  >
                    Talk to Us
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <Modal
        open={Boolean(selectedLeader)}
        onClose={() => setSelectedLeader(null)}
        title={selectedLeader?.fullName ?? ''}
        subtitle={selectedLeader ? `${selectedLeader.position} • ${selectedLeader.group}` : ''}
      >
        {selectedLeader && <LeadershipProfileDetails member={selectedLeader} />}
      </Modal>
    </div>
  );
};
