import React from 'react';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  light?: boolean;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  description,
  align = 'left',
  light = false,
}) => {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      {eyebrow && (
        <span
          className={`inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.22em] ${
            light ? 'text-[#6FB0FF]' : 'text-[#3B8BFF]'
          }`}
        >
          <span className={`h-px w-6 ${light ? 'bg-[#6FB0FF]/70' : 'bg-[#3B8BFF]/70'}`} />
          {eyebrow}
          {align === 'center' && <span className={`h-px w-6 ${light ? 'bg-[#6FB0FF]/70' : 'bg-[#3B8BFF]/70'}`} />}
        </span>
      )}
      <h2
        className={`mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-balance sm:text-4xl lg:text-[2.65rem] ${
          light ? 'text-white' : 'text-[#0B1F3B]'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-4 text-base leading-relaxed sm:text-lg ${
            light ? 'text-slate-300' : 'text-[#5B6B7F]'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
};
