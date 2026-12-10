import React from 'react';
import { HardDrive } from 'lucide-react';

interface PrototypeNoticeBannerProps {
  compact?: boolean;
  className?: string;
}

export const PrototypeNoticeBanner: React.FC<PrototypeNoticeBannerProps> = ({
  compact = false,
  className = '',
}) => {
  return (
    <div
      className={`flex items-start gap-3 rounded-xl border border-[#3B8BFF]/30 bg-[#EEF5FF] px-4 py-3 text-xs sm:text-sm text-[#0B1F3B] ${className}`}
    >
      <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-[#3B8BFF]" />
      <p className="leading-relaxed">
        <span className="font-semibold">Frontend Prototype Notice:</span>{' '}
        {compact
          ? 'Data is stored locally in this browser (localStorage & IndexedDB) and is not shared across devices or users.'
          : 'This web platform runs purely on the frontend using browser localStorage and IndexedDB. Submissions, edits, and login state remain saved in this browser only and are not centrally shared across devices until a backend is connected.'}
      </p>
    </div>
  );
};
