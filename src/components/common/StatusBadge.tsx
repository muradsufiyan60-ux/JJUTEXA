import React from 'react';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const STATUS_STYLE_MAP: Record<string, string> = {
  Approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Published: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Enrolled: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Open: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Registration Open': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Completed: 'bg-neutral-100 text-[#111111] border-neutral-300',
  Resolved: 'bg-neutral-100 text-[#111111] border-neutral-300',
  'Active Member': 'bg-[#FFF3ED] text-[#C84A14] border-[#F06427]/30',
  'General Member': 'bg-neutral-100 text-neutral-800 border-neutral-200',
  Ongoing: 'bg-[#FFF3ED] text-[#C84A14] border-[#F06427]/30',
  'In Progress': 'bg-[#FFF3ED] text-[#C84A14] border-[#F06427]/30',
  Upcoming: 'bg-amber-50 text-amber-800 border-amber-200',
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  'Pending Confirmation': 'bg-amber-50 text-amber-800 border-amber-200',
  Waitlisted: 'bg-amber-50 text-amber-800 border-amber-200',
  Unread: 'bg-[#FFF3ED] text-[#C84A14] border-[#F06427]/30',
  Prototype: 'bg-amber-50 text-amber-800 border-amber-200',
  'Coming Soon': 'bg-neutral-100 text-[#6B7280] border-neutral-200',
  'To Be Appointed': 'bg-neutral-100 text-[#6B7280] border-neutral-300',
  Draft: 'bg-neutral-100 text-[#6B7280] border-neutral-300',
  Hidden: 'bg-neutral-100 text-[#6B7280] border-neutral-300',
  Read: 'bg-neutral-100 text-[#6B7280] border-neutral-200',
  Idea: 'bg-neutral-100 text-[#6B7280] border-neutral-200',
  'Invite Only': 'bg-amber-50 text-amber-800 border-amber-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
  Closed: 'bg-red-50 text-red-700 border-red-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
  Attended: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const style =
    STATUS_STYLE_MAP[status] ?? 'bg-neutral-100 text-neutral-800 border-neutral-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${style} ${className}`}
    >
      {status}
    </span>
  );
};
