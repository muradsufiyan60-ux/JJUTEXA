import React, { useEffect, useRef, useState } from 'react';

type RevealVariant = 'up' | 'left' | 'right' | 'scale' | 'fade' | 'card';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  variant?: RevealVariant;
  delay?: number; // ms
  threshold?: number;
  once?: boolean;
  /** Custom horizontal travel distance for side-entry variants. Defaults to 72px. */
  distance?: string;
}

const variantClass: Record<RevealVariant, string> = {
  up: 'reveal',
  left: 'reveal-left',
  right: 'reveal-right',
  scale: 'reveal-scale',
  fade: 'reveal',
  card: 'reveal-card',
};

export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  variant = 'up',
  delay = 0,
  threshold = 0.15,
  once = true,
  distance,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // Respect reduced motion
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setVisible(false);
          }
        });
      },
      { threshold, rootMargin: '0px 0px -6% 0px' }
    );

    // If the page is restored at a lower scroll position, content above the
    // viewport would otherwise stay hidden because it can never intersect.
    if (node.getBoundingClientRect().bottom <= 0) {
      setVisible(true);
      return;
    }

    observer.observe(node);
    return () => observer.disconnect();
  }, [once, threshold]);

  const style = {
    ...(delay ? { transitionDelay: `${delay}ms` } : {}),
    ...(distance ? ({ '--reveal-distance': distance } as React.CSSProperties) : {}),
  } as React.CSSProperties;

  return (
    <div ref={ref} className={className || undefined}>
      <div
        className={`${variantClass[variant]} ${visible ? 'is-visible' : ''} h-full`}
        style={style}
      >
        {children}
      </div>
    </div>
  );
};

export default Reveal;
