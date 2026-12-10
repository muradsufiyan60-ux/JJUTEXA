import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookCheck,
  CheckCircle2,
  Compass,
  FileCheck2,
  Landmark,
  Scale,
  ShieldCheck,
  Target,
  UserPlus,
  Users,
} from 'lucide-react';
import { SectionHeading } from '../../components/common/SectionHeading';
import { useAppData } from '../../contexts/AppDataContext';
import {
  ACTIVITY_PILLARS,
  CORE_VALUES,
  GENERAL_LEADERSHIP_DUTIES,
  ITEMS_PENDING_CONFIRMATION,
  LEADERSHIP_CONFIDENTIALITY_NOTE,
  MEMBERSHIP_GUIDE,
  PROPOSAL_DETAILED_GOALS,
  PROPOSAL_OBJECTIVES,
  RULES_AND_REGULATIONS,
  SUSTAINABILITY_PILLARS,
  WORKING_TEAMS,
} from '../../data/proposalContent';

export const AboutPage: React.FC = () => {
  const { settings } = useAppData();

  return (
    <div className="bg-white overflow-x-hidden">
      {/* Page Header */}
      <section className="relative overflow-hidden bg-[#08172C] py-16 text-white sm:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_75%_20%,rgba(59,139,255,0.26),transparent_60%)]" />
        <div className="bg-tech-grid absolute inset-0 opacity-30" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#3B8BFF]/30 bg-[#3B8BFF]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#8BC2FF]">
            Establishment Proposal & Governance
          </span>
          <h1 className="mt-5 font-display text-3xl font-extrabold leading-tight sm:text-5xl">
            About {settings.abbreviation}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300">
            {settings.associationName} — {settings.slogan}
          </p>
        </div>
      </section>

      {/* Our History & Establishment */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center min-w-0">
            <div className="lg:col-span-7">
              <SectionHeading
                eyebrow="Our History & Purpose"
                title="Rooted in the Institute of Technology at Jigjiga University"
              />
              <p className="mt-4 text-base leading-relaxed text-[#5B6B7F]">
                {settings.aboutOverview}
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#5B6B7F]">
                Guided by its 21-page establishment proposal, JJUTEXA connects classroom learning
                with real-world software engineering, workshops, mentorship, hackathons, and
                community-focused technological solutions.
              </p>
            </div>
            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-2xl border border-neutral-200 bg-[#0B1F3B] p-6 text-white">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3B8BFF]">
                  <Target className="h-4 w-4" />
                  Our Mission (Proposal)
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-neutral-200">
                  “{settings.mission}”
                </p>
              </div>
              <div className="rounded-2xl border border-neutral-200 bg-[#F6F8FB] p-6">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3B8BFF]">
                  <Compass className="h-4 w-4" />
                  Our Vision (
                  {settings.visionStatus === 'approved'
                    ? 'Officially Approved'
                    : 'Draft Pending Leadership Approval'}
                  )
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#0B1F3B]">“{settings.vision}”</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Objectives & Detailed Goals */}
      <section className="bg-[#F6F8FB] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Strategic Direction"
            title="Objectives & Detailed Goals"
            description="Official priorities extracted from the JJUTEXA establishment proposal."
          />

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {PROPOSAL_OBJECTIVES.map((obj) => (
              <div
                key={obj.title}
                className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-card"
              >
                <h3 className="text-base font-bold text-[#0B1F3B]">{obj.title}</h3>
                <p className="mt-2 text-sm text-[#5B6B7F]">{obj.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6 shadow-card sm:p-8">
            <h3 className="text-lg font-bold text-[#0B1F3B]">Detailed Association Goals</h3>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {PROPOSAL_DETAILED_GOALS.map((goal) => (
                <li key={goal} className="flex items-start gap-2.5 text-sm text-[#5B6B7F]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3B8BFF]" />
                  <span>{goal}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Principles" title="Our Core Values" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_VALUES.map((val) => (
              <div
                key={val.title}
                className="rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-[#3B8BFF]/40 hover:shadow-card"
              >
                <h3 className="text-base font-bold text-[#0B1F3B]">{val.title}</h3>
                <p className="mt-1.5 text-sm text-[#5B6B7F]">{val.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Activities & Sustainability */}
      <section className="bg-[#F6F8FB] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Activities & Local Relevance"
            title="What We Do & How We Sustain Impact"
          />

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {ACTIVITY_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card"
              >
                <h3 className="text-base font-bold text-[#0B1F3B]">{pillar.title}</h3>
                <ul className="mt-3 space-y-2 text-sm text-[#5B6B7F]">
                  {pillar.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B8BFF]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <h3 className="text-xl font-bold text-[#0B1F3B]">Sustainability & Local Focus</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SUSTAINABILITY_PILLARS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-neutral-200 bg-white p-5"
                >
                  <h4 className="font-bold text-[#0B1F3B]">{item.title}</h4>
                  <p className="mt-1.5 text-sm text-[#5B6B7F]">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Organizational Structure & Working Teams */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Governance"
              title="Organizational Structure & Working Teams"
              description="Executive leadership oversees five specialized student working teams."
            />
            <Link
              to="/leadership"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B8BFF] hover:underline shrink-0"
            >
              <Users className="h-4 w-4" />
              View Leadership Profiles
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WORKING_TEAMS.map((team) => (
              <div
                key={team.name}
                className="rounded-2xl border border-neutral-200 bg-[#F6F8FB]/60 p-5"
              >
                <h3 className="text-base font-bold text-[#0B1F3B]">{team.name}</h3>
                <p className="mt-2 text-sm text-[#5B6B7F]">{team.purpose}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-neutral-200 bg-[#0B1F3B] p-6 text-white sm:p-8">
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <ShieldCheck className="h-5 w-5 text-[#3B8BFF]" />
              General Responsibilities & Confidentiality
            </h3>
            <ul className="mt-4 grid gap-2.5 text-sm text-neutral-300 sm:grid-cols-2">
              {GENERAL_LEADERSHIP_DUTIES.map((duty) => (
                <li key={duty} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B8BFF]" />
                  <span>{duty}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl border border-neutral-800 bg-white/5 p-4 text-xs leading-relaxed text-slate-300">
              <strong className="text-[#3B8BFF]">Confidentiality Policy:</strong>{' '}
              {LEADERSHIP_CONFIDENTIALITY_NOTE}
            </p>
          </div>
        </div>
      </section>

      {/* Rules & Regulations */}
      <section id="rules" className="bg-[#F6F8FB] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Rules & Regulations"
            title="Association Guidelines & Accountability"
            description="Summary of JJUTEXA's official code of conduct, event standards, financial oversight, and conflict resolution."
          />

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
              <h3 className="flex items-center gap-2 text-lg font-bold text-[#0B1F3B]">
                <Scale className="h-5 w-5 text-[#3B8BFF]" />
                Code of Conduct
              </h3>
              <div className="mt-4 space-y-4">
                {RULES_AND_REGULATIONS.codeOfConduct.map((rule) => (
                  <div key={rule.title}>
                    <h4 className="text-sm font-bold text-[#0B1F3B]">{rule.title}</h4>
                    <p className="mt-1 text-sm text-[#5B6B7F]">{rule.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
              <h3 className="flex items-center gap-2 text-lg font-bold text-[#0B1F3B]">
                <BookCheck className="h-5 w-5 text-[#3B8BFF]" />
                Event Participation Guidelines
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#5B6B7F]">
                {RULES_AND_REGULATIONS.eventParticipation.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3B8BFF]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
              <h3 className="flex items-center gap-2 text-lg font-bold text-[#0B1F3B]">
                <Landmark className="h-5 w-5 text-[#3B8BFF]" />
                Financial Accountability
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#5B6B7F]">
                {RULES_AND_REGULATIONS.financialAccountability}
              </p>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
              <h3 className="flex items-center gap-2 text-lg font-bold text-[#0B1F3B]">
                <FileCheck2 className="h-5 w-5 text-[#3B8BFF]" />
                Conflict Resolution
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#5B6B7F]">
                {RULES_AND_REGULATIONS.conflictResolution.map((step) => (
                  <li key={step} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B8BFF]" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Membership Info */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Membership Structure"
              title="Eligibility, Tiers & Renewal"
              description={MEMBERSHIP_GUIDE.eligibility}
            />
            <Link
              to="/membership"
              className="inline-flex items-center gap-2 rounded-xl bg-[#3B8BFF] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2F74DB] shrink-0"
            >
              <UserPlus className="h-4 w-4" />
              Apply Now
            </Link>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
              <h3 className="text-lg font-bold text-[#0B1F3B]">General Members</h3>
              <ul className="mt-4 space-y-2 text-sm text-[#5B6B7F]">
                {MEMBERSHIP_GUIDE.generalMembers.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B8BFF]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#3B8BFF]/40 bg-[#EEF5FF]/40 p-6 shadow-card">
              <h3 className="text-lg font-bold text-[#0B1F3B]">Active Members</h3>
              <ul className="mt-4 space-y-2 text-sm text-[#5B6B7F]">
                {MEMBERSHIP_GUIDE.activeMembers.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B8BFF]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
              <h3 className="text-lg font-bold text-[#0B1F3B]">Application & Renewal</h3>
              <ul className="mt-4 space-y-2 text-sm text-[#5B6B7F]">
                {MEMBERSHIP_GUIDE.applicationAndRenewal.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B8BFF]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Pending Confirmations Transparency Card */}
          <div className="mt-10 rounded-2xl border border-amber-200 bg-amber-50/70 p-6">
            <h3 className="flex items-center gap-2 text-base font-bold text-[#0B1F3B]">
              <AlertCircle className="h-5 w-5 text-[#3B8BFF]" />
              Items Pending Formal Confirmation (Editorial Transparency)
            </h3>
            <ul className="mt-3 grid gap-2 text-sm text-[#5B6B7F] sm:grid-cols-2">
              {ITEMS_PENDING_CONFIRMATION.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B8BFF]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
