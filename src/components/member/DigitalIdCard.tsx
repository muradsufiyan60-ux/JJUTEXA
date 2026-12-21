import React from 'react';
import { Phone, ShieldCheck, UserRound } from 'lucide-react';
import type { StudentIdCard } from '../../types';
import { formatDisplayDate } from '../../utils/date';
import { formatEthiopianPhone } from '../../utils/validation';
import { MediaImage } from '../common/MediaImage';

interface DigitalIdCardProps {
  card: StudentIdCard;
  logoUrl: string;
  className?: string;
}

/**
 * Premium JJUTEXA student membership card.
 * Sized entirely with container-query units so the very same markup is used for
 * the on-screen preview, the 3x PNG export and the print-ready PDF.
 */
export const DigitalIdCard: React.FC<DigitalIdCardProps> = ({ card, logoUrl, className = '' }) => {
  return (
    <div className={`id-card-stage ${className}`}>
      <div className="id-card-3d">
        <div
          data-id-card="true"
          className="id-card relative aspect-[1.586] w-full overflow-hidden rounded-[3.2cqw] bg-[#08172C] text-white shadow-[0_34px_70px_-32px_rgba(6,19,38,0.9)] ring-1 ring-white/10"
        >
          {/* Base gradients */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,#0A1A31_0%,#0D2242_46%,#123560_100%)]" />
          <div className="id-card-pulse pointer-events-none absolute -right-[16%] -top-[52%] h-[112cqw] w-[112cqw] rounded-full bg-[radial-gradient(circle,rgba(59,139,255,0.38),transparent_62%)]" />
          <div className="pointer-events-none absolute -bottom-[58%] -left-[20%] h-[96cqw] w-[96cqw] rounded-full bg-[radial-gradient(circle,rgba(212,168,83,0.2),transparent_66%)]" />

          {/* Texture */}
          <div className="id-card-grid pointer-events-none absolute inset-0" />
          <div className="id-card-dots pointer-events-none absolute inset-0" />

          {/* Concentric rings */}
          <div className="pointer-events-none absolute -right-[8%] top-[4%] h-[54cqw] w-[54cqw] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-[3%] top-[13%] h-[36cqw] w-[36cqw] rounded-full border border-[#3B8BFF]/25" />

          {/* Accent + holographic sweep */}
          <div className="absolute inset-x-0 top-0 h-[0.5cqw] bg-gradient-to-r from-[#D4A853] via-[#8BC2FF] to-transparent" />
          <div className="id-card-sheen pointer-events-none absolute inset-y-0 left-0 w-[46%] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.16),transparent)]" />
          <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />

          {/* Content */}
          <div className="relative flex h-full flex-col justify-between p-[4.2cqw]">
            {/* Header */}
            <div className="flex items-start justify-between gap-[3cqw]">
              <div className="flex min-w-0 items-center gap-[2.3cqw]">
                <div className="h-[8.4cqw] w-[8.4cqw] shrink-0 overflow-hidden rounded-[2.1cqw] bg-white p-[0.9cqw] shadow-[0_1.2cqw_2.6cqw_-0.8cqw_rgba(0,0,0,0.6)]">
                  <MediaImage
                    src={logoUrl}
                    alt="JJUTEXA emblem"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-[3.8cqw] font-extrabold leading-none tracking-[-0.02em]">
                    JJUTEXA
                  </p>
                  <p className="mt-[0.9cqw] truncate text-[1.75cqw] font-semibold uppercase tracking-[0.26em] text-white/50">
                    Student Membership
                  </p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[1.65cqw] font-bold uppercase tracking-[0.24em] text-[#D4A853]">
                  Member ID
                </p>
                <p className="mt-[0.7cqw] font-mono text-[2.6cqw] font-semibold tracking-tight text-white/90">
                  {card.membershipId ?? card.cardNumber}
                </p>
              </div>
            </div>

            {/* Identity */}
            <div className="mt-[2cqw] flex min-h-0 flex-1 items-center gap-[3.2cqw]">
              <div className="id-card-photo relative h-[26cqw] w-[19.5cqw] shrink-0 overflow-hidden rounded-[2.4cqw] bg-[#0B1F3B] ring-1 ring-white/20">
                <MediaImage
                  src={card.photoUrl}
                  alt={card.fullName}
                  className="h-full w-full object-cover object-[center_18%]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08172C]/50 via-transparent to-white/5" />
              </div>

              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-[1cqw] rounded-full border border-[#3B8BFF]/35 bg-[#3B8BFF]/15 px-[1.7cqw] py-[0.6cqw] text-[max(8px,1.65cqw)] font-bold uppercase tracking-[0.2em] text-[#A9D2FF]">
                  <ShieldCheck className="h-[2.1cqw] w-[2.1cqw]" aria-hidden />
                  Verified member
                </span>

                <h3 className="mt-[1.5cqw] truncate font-display text-[max(15px,4.7cqw)] font-extrabold leading-[1.05] tracking-[-0.02em]">
                  {card.fullName}
                </h3>
                <p className="mt-[0.9cqw] truncate text-[max(9px,2.2cqw)] font-medium text-[#A9C6EA]">
                  {card.course}
                </p>

                <div className="mt-[1.6cqw] flex flex-wrap items-center gap-[1cqw]">
                  <span className="rounded-[1cqw] border border-white/15 bg-white/[0.07] px-[1.5cqw] py-[0.6cqw] font-mono text-[max(8.5px,1.95cqw)] tracking-tight text-white/85">
                    {card.studentId}
                  </span>
                  <span className="min-w-0 max-w-full truncate rounded-[1cqw] border border-white/15 bg-white/[0.07] px-[1.5cqw] py-[0.6cqw] text-[max(8.5px,1.95cqw)] text-white/80">
                    {card.department}
                  </span>
                </div>

                <div className="mt-[1.1cqw] flex flex-wrap items-center gap-x-[1.5cqw] gap-y-[0.7cqw] text-[max(8px,1.75cqw)] font-medium text-white/60">
                  <span className="inline-flex items-center gap-[0.7cqw]">
                    <UserRound
                      className="h-[max(8px,1.85cqw)] w-[max(8px,1.85cqw)] text-[#8BC2FF]"
                      aria-hidden
                    />
                    <span className="text-[max(6.5px,1.4cqw)] font-bold uppercase tracking-[0.16em] text-white/35">
                      Gender
                    </span>
                    <span className="text-white/80">{card.gender}</span>
                  </span>
                  <span
                    className="h-[0.4cqw] w-[0.4cqw] shrink-0 rounded-full bg-white/25"
                    aria-hidden
                  />
                  <span className="inline-flex min-w-0 items-center gap-[0.7cqw]">
                    <Phone
                      className="h-[max(8px,1.85cqw)] w-[max(8px,1.85cqw)] shrink-0 text-[#8BC2FF]"
                      aria-hidden
                    />
                    <span className="text-[max(6.5px,1.4cqw)] font-bold uppercase tracking-[0.16em] text-white/35">
                      Phone
                    </span>
                    <span className="truncate text-white/80">{formatEthiopianPhone(card.phone)}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-[1.8cqw] flex items-end justify-between gap-[2.4cqw] border-t border-white/10 pt-[1.7cqw]">
              <div className="min-w-0">
                <p className="text-[max(7.5px,1.6cqw)] font-semibold uppercase tracking-[0.22em] text-white/40">
                  Issued
                </p>
                <p className="mt-[0.5cqw] text-[max(8px,1.95cqw)] font-semibold text-white/80">
                  {formatDisplayDate(card.issuedAt)}
                </p>
                <p className="mt-[1cqw] truncate text-[max(7px,1.6cqw)] text-white/40">
                  Jigjiga University • Institute of Technology
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-[1.8cqw]">
                <div className="hidden text-right sm:block">
                  <p className="text-[max(7px,1.55cqw)] font-semibold uppercase tracking-[0.18em] text-[#D4A853]">
                    Scan to verify
                  </p>
                  <p className="mt-[0.4cqw] text-[max(6.5px,1.45cqw)] text-white/40">
                    Member · Gender · Course
                  </p>
                </div>
                <div className="rounded-[1.4cqw] bg-white p-[0.9cqw] shadow-[0_1.2cqw_2.6cqw_-0.8cqw_rgba(0,0,0,0.55)]">
                  <img
                    src={card.qrImage}
                    alt={`Membership QR code for ${card.fullName}`}
                    className="h-[max(28px,10.5cqw)] w-[max(28px,10.5cqw)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
