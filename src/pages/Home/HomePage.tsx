import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Code2,
  Compass,
  Cpu,
  Globe2,
  Lightbulb,
  Rocket,
  Sparkles,
  Target,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import { CourseCard } from '../../components/cards/CourseCard';
import { EventCard } from '../../components/cards/EventCard';
import { LeadershipCard } from '../../components/cards/LeadershipCard';
import { NewsCard } from '../../components/cards/NewsCard';
import { MediaImage } from '../../components/common/MediaImage';
import { SectionHeading } from '../../components/common/SectionHeading';
import { useAppData } from '../../contexts/AppDataContext';
import { ACTIVITY_PILLARS, PROPOSAL_OBJECTIVES } from '../../data/proposalContent';

export const HomePage: React.FC = () => {
  const {
    settings,
    news,
    courses,
    enrollments,
    events,
    eventRegistrations,
    leadership,
    applications,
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
  const previewLeaders = visibleLeaders
    .filter((l) => l.group === 'Executive Committee')
    .slice(0, 4);
  const approvedMembersCount = applications.filter((a) => a.status === 'Approved').length;

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#111111] text-white">
        <div className="bg-tech-grid absolute inset-0 opacity-40" />
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#F06427]/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#F06427]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F06427]/40 bg-[#F06427]/10 px-3.5 py-1.5 text-xs font-semibold text-[#F06427]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{settings.heroBadge}</span>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <span className="font-display text-sm font-extrabold uppercase tracking-[0.2em] text-[#F06427]">
                  {settings.abbreviation}
                </span>
                <span className="h-px w-8 bg-neutral-700" />
                <span className="text-xs font-medium text-neutral-300 sm:text-sm">
                  {settings.associationName}
                </span>
              </div>

              <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">
                {settings.heroHeading}
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-300 sm:text-lg">
                {settings.heroSubtext}
              </p>

              <p className="mt-4 text-sm font-semibold italic text-[#F06427]">
                “{settings.slogan}”
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F06427] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#F06427]/25 transition hover:bg-[#D9541C]"
                >
                  Explore Our Activities
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/membership"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:border-[#F06427] hover:bg-white/10"
                >
                  <UserPlus className="h-4 w-4 text-[#F06427]" />
                  Become a Member
                </Link>
              </div>
            </div>

            {/* Right Visual Showcase */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl border border-neutral-800 bg-gradient-to-br from-neutral-900 to-[#191919] p-6 shadow-2xl sm:p-8">
                <div className="flex flex-col items-center text-center">
                  <div className="relative h-36 w-36 overflow-hidden rounded-full border-4 border-[#F06427]/80 bg-white p-1 shadow-xl sm:h-44 sm:w-44">
                    <MediaImage
                      src={settings.logoUrl}
                      alt={`${settings.abbreviation} Official Seal`}
                      className="h-full w-full rounded-full object-contain"
                    />
                  </div>
                  <p className="mt-5 font-display text-lg font-extrabold text-white">
                    {settings.abbreviation} • Jigjiga University
                  </p>
                  <p className="mt-1 text-xs text-neutral-400">
                    Student Technology & Innovation Hub
                  </p>
                </div>

                {/* Live Local Stats */}
                <div className="mt-7 grid grid-cols-2 gap-3 border-t border-neutral-800 pt-6">
                  <div className="rounded-xl bg-white/5 p-3.5">
                    <p className="text-2xl font-extrabold text-[#F06427]">
                      {approvedMembersCount}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-400">Approved Members</p>
                  </div>
                  <div className="rounded-xl bg-white/5 p-3.5">
                    <p className="text-2xl font-extrabold text-white">{visibleCourses.length}</p>
                    <p className="mt-0.5 text-xs text-neutral-400">Training Modules</p>
                  </div>
                  <div className="rounded-xl bg-white/5 p-3.5">
                    <p className="text-2xl font-extrabold text-white">{upcomingEvents.length}</p>
                    <p className="mt-0.5 text-xs text-neutral-400">Upcoming Activities</p>
                  </div>
                  <div className="rounded-xl bg-white/5 p-3.5">
                    <p className="text-2xl font-extrabold text-[#F06427]">3rd</p>
                    <p className="mt-0.5 text-xs text-neutral-400">National Hackathon Rank</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* E. FEATURED OFFICIAL ACHIEVEMENT SPOTLIGHT */}
      {achievementArticle && (
        <section className="border-b border-neutral-200 bg-[#FFF3ED]/60 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="overflow-hidden rounded-3xl border border-[#F06427]/25 bg-white shadow-card">
              <div className="grid items-center lg:grid-cols-12">
                <div className="relative aspect-[16/10] h-full w-full overflow-hidden bg-[#111111] lg:col-span-5 lg:aspect-auto lg:min-h-[340px]">
                  <MediaImage
                    src={achievementArticle.featuredImage}
                    alt={achievementArticle.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#F06427] px-3 py-1 text-xs font-bold text-white shadow">
                    <Trophy className="h-3.5 w-3.5" />
                    Official Achievement
                  </div>
                </div>

                <div className="p-6 sm:p-10 lg:col-span-7">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F06427]">
                    National Recognition • Haramaya University
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-extrabold leading-snug text-[#111111] sm:text-3xl">
                    {achievementArticle.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#6B7280] sm:text-base">
                    {achievementArticle.description}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      to={`/news/${achievementArticle.id}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#F06427]"
                    >
                      Read Full Achievement Story
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/gallery"
                      className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-[#111111] transition hover:bg-[#F5F5F5]"
                    >
                      View Event Photos
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* A & B. ABOUT JJUTEXA + MISSION & VISION */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <SectionHeading
                eyebrow="About JJUTEXA"
                title="A Collaborative Tech Platform Built by JJU Students"
                description={settings.aboutOverview}
              />
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#F06427]"
                >
                  Explore Governance & History
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-2xl border border-neutral-200 bg-[#111111] p-6 text-white shadow-card">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F06427] text-white">
                  <Target className="h-5 w-5" />
                </div>
                <span className="mt-4 inline-block text-xs font-bold uppercase tracking-widest text-[#F06427]">
                  Official Mission (Proposal)
                </span>
                <h3 className="mt-1 text-xl font-bold">Our Mission</h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-300">
                  “{settings.mission}”
                </p>
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-[#F5F5F5] p-6 text-[#111111] shadow-card">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#111111] text-[#F06427]">
                  <Compass className="h-5 w-5" />
                </div>
                <span className="mt-4 inline-block text-xs font-bold uppercase tracking-widest text-[#F06427]">
                  {settings.visionStatus === 'approved'
                    ? 'Approved Vision'
                    : 'Draft Vision — Pending Approval'}
                </span>
                <h3 className="mt-1 text-xl font-bold">Our Vision</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#6B7280]">
                  “{settings.vision}”
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. OUR OBJECTIVES */}
      <section className="bg-[#F5F5F5] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Objectives"
            title="Focused on Practical Growth & Community Impact"
            description="Grounded in JJUTEXA's establishment proposal to bridge academic theory with hands-on software, hardware, and local innovation."
            align="center"
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Code2, ...PROPOSAL_OBJECTIVES[0] },
              { icon: Lightbulb, ...PROPOSAL_OBJECTIVES[1] },
              { icon: Rocket, ...PROPOSAL_OBJECTIVES[2] },
              { icon: Globe2, ...PROPOSAL_OBJECTIVES[3] },
            ].map((obj, idx) => {
              const Icon = obj.icon;
              return (
                <div
                  key={obj.title}
                  className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:border-[#F06427]/40"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF3ED] text-[#F06427]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-display text-2xl font-extrabold text-neutral-200">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#111111]">{obj.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
                    {obj.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* D. OUR CORE ACTIVITIES */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Core Activities"
              title="How Students Learn, Build & Lead"
              description="Active programs organized across JJUTEXA's five specialized working teams."
            />
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F06427] hover:underline shrink-0"
            >
              Explore Student Projects
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {ACTIVITY_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-2xl border border-neutral-200 bg-[#F5F5F5]/60 p-6 transition hover:border-[#F06427]/40 hover:bg-white hover:shadow-card"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#111111] text-[#F06427]">
                    <Cpu className="h-4 w-4" />
                  </div>
                  <h3 className="text-lg font-bold text-[#111111]">{pillar.title}</h3>
                </div>
                <ul className="mt-4 space-y-2.5 text-sm text-[#6B7280]">
                  {pillar.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F06427]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* F. FEATURED COURSES */}
      <section className="bg-[#F5F5F5] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Skill Development"
              title="Featured Courses & Training Tracks"
              description="Proposed and active peer-learning modules coordinated by JJUTEXA's Skill Development Team."
            />
            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F06427] hover:underline shrink-0"
            >
              <BookOpen className="h-4 w-4" />
              All Courses ({visibleCourses.length})
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                enrolledCount={
                  enrollments.filter((e) => e.courseId === course.id && e.status !== 'Cancelled')
                    .length
                }
              />
            ))}
          </div>
        </div>
      </section>

      {/* G. LATEST NEWS */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="News & Updates"
              title="Latest Announcements & Achievements"
              description="Stay updated with official student accomplishments, workshops, and club notices."
            />
            <Link
              to="/news"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F06427] hover:underline shrink-0"
            >
              View All News
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {latestNews.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        </div>
      </section>

      {/* H. OUR LEADERSHIP PREVIEW */}
      <section className="bg-[#111111] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Student Leadership"
              title="Executive Committee"
              description="Dedicated Jigjiga University students guiding JJUTEXA operations, projects, and transparency."
              light
            />
            <Link
              to="/leadership"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F06427] hover:underline shrink-0"
            >
              <Users className="h-4 w-4" />
              Full Leadership Directory ({visibleLeaders.length})
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {previewLeaders.map((leader) => (
              <LeadershipCard key={leader.id} member={leader} />
            ))}
          </div>
        </div>
      </section>

      {/* I. UPCOMING EVENTS */}
      <section className="bg-[#F5F5F5] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Events Calendar"
              title="Upcoming Events & Hackathons"
              description="Reserve your spot for workshops, orientations, and innovation challenges."
            />
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F06427] hover:underline shrink-0"
            >
              <Calendar className="h-4 w-4" />
              All Events ({events.filter((e) => e.eventStatus === 'Published').length})
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {upcomingEvents.map((evt) => (
              <EventCard
                key={evt.id}
                event={evt}
                registeredCount={
                  eventRegistrations.filter(
                    (r) => r.eventId === evt.id && r.status !== 'Cancelled'
                  ).length
                }
              />
            ))}
          </div>
        </div>
      </section>

      {/* J. BECOME A MEMBER CTA */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#111111] via-[#1c1c1c] to-[#111111] p-8 text-white shadow-2xl sm:p-12 lg:p-16">
            <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-[#F06427]/25 blur-3xl" />
            <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#F06427]/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F06427]">
                  <Award className="h-3.5 w-3.5" />
                  Open to Jigjiga University Students
                </span>
                <h2 className="mt-4 font-display text-2xl font-extrabold sm:text-4xl">
                  Ready to Build, Learn, and Innovate with JJUTEXA?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                  Whether you are in the Institute of Technology or another Jigjiga University
                  college, apply for General Membership to join workshops, projects, and national
                  competitions.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  to="/membership"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F06427] px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#D9541C]"
                >
                  <UserPlus className="h-4 w-4" />
                  Apply for Membership
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
