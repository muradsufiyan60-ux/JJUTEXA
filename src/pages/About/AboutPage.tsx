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
    <div className="bg-white">
      {/* Page Header */}
      <section className="bg-[#111111] py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F06427]">
            Establishment Proposal & Governance
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">
            About {settings.abbreviation}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-neutral-300">
            {settings.associationName} — {settings.slogan}
          </p>
        </div>
      </section>

      {/* Our History & Establishment */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <SectionHeading
                eyebrow="Our History & Purpose"
                title="Rooted in the Institute of Technology at Jigjiga University"
              />
              <p className="mt-4 text-base leading-relaxed text-[#6B7280]">
                {settings.aboutOverview}
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#6B7280]">
                Guided by its 21-page establishment proposal, JJUTEXA connects classroom learning
                with real-world software engineering, workshops, mentorship, hackathons, and
                community-focused technological solutions.
              </p>
            </div>
            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-2xl border border-neutral-200 bg-[#111111] p-6 text-white">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F06427]">
                  <Target className="h-4 w-4" />
                  Our Mission (Proposal)
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-neutral-200">
                  “{settings.mission}”
                </p>
              </div>
              <div className="rounded-2xl border border-neutral-200 bg-[#F5F5F5] p-6">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F06427]">
                  <Compass className="h-4 w-4" />
                  Our Vision (
                  {settings.visionStatus === 'approved'
                    ? 'Officially Approved'
                    : 'Draft Pending Leadership Approval'}
                  )
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#111111]">“{settings.vision}”</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Objectives & Detailed Goals */}
      <section className="bg-[#F5F5F5] py-14 sm:py-16">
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
                <h3 className="text-base font-bold text-[#111111]">{obj.title}</h3>
                <p className="mt-2 text-sm text-[#6B7280]">{obj.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6 shadow-card sm:p-8">
            <h3 className="text-lg font-bold text-[#111111]">Detailed Association Goals</h3>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {PROPOSAL_DETAILED_GOALS.map((goal) => (
                <li key={goal} className="flex items-start gap-2.5 text-sm text-[#6B7280]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F06427]" />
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
                className="rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-[#F06427]/40 hover:shadow-card"
              >
                <h3 className="text-base font-bold text-[#111111]">{val.title}</h3>
                <p className="mt-1.5 text-sm text-[#6B7280]">{val.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Activities & Sustainability */}
      <section className="bg-[#F5F5F5] py-14 sm:py-16">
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
                <h3 className="text-base font-bold text-[#111111]">{pillar.title}</h3>
                <ul className="mt-3 space-y-2 text-sm text-[#6B7280]">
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

          <div className="mt-10">
            <h3 className="text-xl font-bold text-[#111111]">Sustainability & Local Focus</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SUSTAINABILITY_PILLARS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-neutral-200 bg-white p-5"
                >
                  <h4 className="font-bold text-[#111111]">{item.title}</h4>
                  <p className="mt-1.5 text-sm text-[#6B7280]">{item.description}</p>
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
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F06427] hover:underline shrink-0"
            >
              <Users className="h-4 w-4" />
              View Leadership Profiles
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WORKING_TEAMS.map((team) => (
              <div
                key={team.name}
                className="rounded-2xl border border-neutral-200 bg-[#F5F5F5]/60 p-5"
              >
                <h3 className="text-base font-bold text-[#111111]">{team.name}</h3>
                <p className="mt-2 text-sm text-[#6B7280]">{team.purpose}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-neutral-200 bg-[#111111] p-6 text-white sm:p-8">
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <ShieldCheck className="h-5 w-5 text-[#F06427]" />
              General Responsibilities & Confidentiality
            </h3>
            <ul className="mt-4 grid gap-2.5 text-sm text-neutral-300 sm:grid-cols-2">
              {GENERAL_LEADERSHIP_DUTIES.map((duty) => (
                <li key={duty} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F06427]" />
                  <span>{duty}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl border border-neutral-800 bg-white/5 p-4 text-xs leading-relaxed text-neutral-300">
              <strong className="text-[#F06427]">Confidentiality Policy:</strong>{' '}
              {LEADERSHIP_CONFIDENTIALITY_NOTE}
            </p>
          </div>
        </div>
      </section>

      {/* Rules & Regulations */}
      <section id="rules" className="bg-[#F5F5F5] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Rules & Regulations"
            title="Association Guidelines & Accountability"
            description="Summary of JJUTEXA's official code of conduct, event standards, financial oversight, and conflict resolution."
          />

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
              <h3 className="flex items-center gap-2 text-lg font-bold text-[#111111]">
                <Scale className="h-5 w-5 text-[#F06427]" />
                Code of Conduct
              </h3>
              <div className="mt-4 space-y-4">
                {RULES_AND_REGULATIONS.codeOfConduct.map((rule) => (
                  <div key={rule.title}>
                    <h4 className="text-sm font-bold text-[#111111]">{rule.title}</h4>
                    <p className="mt-1 text-sm text-[#6B7280]">{rule.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
              <h3 className="flex items-center gap-2 text-lg font-bold text-[#111111]">
                <BookCheck className="h-5 w-5 text-[#F06427]" />
                Event Participation Guidelines
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#6B7280]">
                {RULES_AND_REGULATIONS.eventParticipation.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F06427]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
              <h3 className="flex items-center gap-2 text-lg font-bold text-[#111111]">
                <Landmark className="h-5 w-5 text-[#F06427]" />
                Financial Accountability
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#6B7280]">
                {RULES_AND_REGULATIONS.financialAccountability}
              </p>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
              <h3 className="flex items-center gap-2 text-lg font-bold text-[#111111]">
                <FileCheck2 className="h-5 w-5 text-[#F06427]" />
                Conflict Resolution
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#6B7280]">
                {RULES_AND_REGULATIONS.conflictResolution.map((step) => (
                  <li key={step} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F06427]" />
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
              className="inline-flex items-center gap-2 rounded-xl bg-[#F06427] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#D9541C] shrink-0"
            >
              <UserPlus className="h-4 w-4" />
              Apply Now
            </Link>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
              <h3 className="text-lg font-bold text-[#111111]">General Members</h3>
              <ul className="mt-4 space-y-2 text-sm text-[#6B7280]">
                {MEMBERSHIP_GUIDE.generalMembers.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F06427]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#F06427]/40 bg-[#FFF3ED]/40 p-6 shadow-card">
              <h3 className="text-lg font-bold text-[#111111]">Active Members</h3>
              <ul className="mt-4 space-y-2 text-sm text-[#6B7280]">
                {MEMBERSHIP_GUIDE.activeMembers.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F06427]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
              <h3 className="text-lg font-bold text-[#111111]">Application & Renewal</h3>
              <ul className="mt-4 space-y-2 text-sm text-[#6B7280]">
                {MEMBERSHIP_GUIDE.applicationAndRenewal.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F06427]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Pending Confirmations Transparency Card */}
          <div className="mt-10 rounded-2xl border border-amber-200 bg-amber-50/70 p-6">
            <h3 className="flex items-center gap-2 text-base font-bold text-[#111111]">
              <AlertCircle className="h-5 w-5 text-[#F06427]" />
              Items Pending Formal Confirmation (Editorial Transparency)
            </h3>
            <ul className="mt-3 grid gap-2 text-sm text-[#6B7280] sm:grid-cols-2">
              {ITEMS_PENDING_CONFIRMATION.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F06427]" />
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
