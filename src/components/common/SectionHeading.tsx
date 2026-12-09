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
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F06427]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#F06427]" />
          {eyebrow}
        </span>
      )}
      <h2
        className={`mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl ${
          light ? 'text-white' : 'text-[#111111]'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-3 text-base leading-relaxed ${
            light ? 'text-neutral-300' : 'text-[#6B7280]'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
};
