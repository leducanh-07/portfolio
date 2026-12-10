'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { usePrefersReducedMotion } from '@/hooks/useContinuous3DStream';

const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·';
const PRESERVED_CHARS = new Set([' ', '/', '·', '—', '-', ':', '.']);

export interface ScrambleEyebrowProps {
  text: string;
  className?: string;
  as?: 'p' | 'span';
  durationMs?: number;
}

export function ScrambleEyebrow({
  text,
  className,
  as = 'p',
  durationMs = 420,
}: ScrambleEyebrowProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const elRef = useRef<HTMLElement | null>(null);
  const [prevText, setPrevText] = useState(text);
  const [scrambleState, setScrambleState] = useState<{
    source: string;
    display: string;
  } | null>(null);

  if (prevText !== text) {
    setPrevText(text);
    if (scrambleState !== null) {
      setScrambleState(null);
    }
  }

  const displayText =
    !prefersReducedMotion &&
    scrambleState !== null &&
    scrambleState.source === text
      ? scrambleState.display
      : text;

  useEffect(() => {
    const node = elRef.current;
    if (
      prefersReducedMotion ||
      !node ||
      typeof IntersectionObserver !== 'function'
    ) {
      return;
    }

    const chars = Array.from(text);
    let rafId = 0;
    let wasInView = false;

    const cancelFrame = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const startScramble = () => {
      cancelFrame();
      if (chars.length === 0) {
        setScrambleState(null);
        return;
      }

      const startTime = performance.now();
      const safeDuration = Math.max(1, durationMs);
      let tick = 0;

      const step = () => {
        const elapsed = Math.max(0, performance.now() - startTime);
        const progress = Math.min(1, elapsed / safeDuration);

        if (progress >= 1) {
          rafId = 0;
          setScrambleState(null);
          return;
        }

        const resolvedCount = Math.floor(progress * chars.length);
        tick += 1;

        const nextText = chars
          .map((ch, i) => {
            if (i < resolvedCount || PRESERVED_CHARS.has(ch) || /\s/.test(ch)) {
              return ch;
            }
            const glyphIndex = (i * 7 + tick) % SCRAMBLE_GLYPHS.length;
            return SCRAMBLE_GLYPHS[glyphIndex];
          })
          .join('');

        setScrambleState({ source: text, display: nextText });
        rafId = window.requestAnimationFrame(step);
      };

      rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!wasInView) {
              wasInView = true;
              startScramble();
            }
          } else {
            wasInView = false;
            cancelFrame();
            setScrambleState(null);
          }
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      cancelFrame();
    };
  }, [text, prefersReducedMotion, durationMs]);

  const setNodeRef = (node: HTMLElement | null) => {
    elRef.current = node;
  };

  if (as === 'span') {
    return (
      <span ref={setNodeRef} className={className}>
        {displayText}
      </span>
    );
  }

  return (
    <p ref={setNodeRef} className={className}>
      {displayText}
    </p>
  );
}

export interface EditorialHeadingProps {
  text: string;
  className?: string;
  staggerDelay?: number;
  ref?: React.Ref<HTMLHeadingElement>;
}

const EDITORIAL_WORD_VARIANTS = {
  hidden: {
    opacity: 0,
    y: '105%',
    rotateX: -32,
    filter: 'blur(6px)',
  },
  visible: {
    opacity: 1,
    y: '0%',
    rotateX: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.65,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

export function EditorialHeading({
  text,
  className,
  staggerDelay = 0.045,
  ref,
}: EditorialHeadingProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const words = useMemo(
    () => text.trim().split(/\s+/).filter(Boolean),
    [text]
  );

  if (prefersReducedMotion) {
    return (
      <h2
        ref={ref}
        aria-label={text}
        className={className}
        style={{ perspective: '900px' }}
      >
        <span aria-hidden="true">
          {words.map((word, index) => (
            <React.Fragment key={`${text}-${index}`}>
              <span className="inline-block overflow-hidden align-bottom pt-[0.16em] -mt-[0.16em] pb-[0.12em] -mb-[0.12em]">
                <span className="inline-block">{word}</span>
              </span>
              {index < words.length - 1 ? ' ' : null}
            </React.Fragment>
          ))}
        </span>
      </h2>
    );
  }

  return (
    <motion.h2
      ref={ref}
      aria-label={text}
      className={className}
      style={{ perspective: '900px' }}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.15 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
    >
      <span aria-hidden="true">
        {words.map((word, index) => (
          <React.Fragment key={`${text}-${index}`}>
            <span className="inline-block overflow-hidden align-bottom pt-[0.16em] -mt-[0.16em] pb-[0.12em] -mb-[0.12em]">
              <motion.span
                className="inline-block will-change-transform"
                variants={EDITORIAL_WORD_VARIANTS}
              >
                {word}
              </motion.span>
            </span>
            {index < words.length - 1 ? ' ' : null}
          </React.Fragment>
        ))}
      </span>
    </motion.h2>
  );
}

export interface BlurSlideTextProps {
  text: string;
  className?: string;
  delay?: number;
  as?: 'p' | 'span' | 'div';
}

export function BlurSlideText({
  text,
  className,
  delay = 0.12,
  as = 'p',
}: BlurSlideTextProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  if (prefersReducedMotion) {
    if (as === 'span') {
      return <span className={className}>{text}</span>;
    }
    if (as === 'div') {
      return <div className={className}>{text}</div>;
    }
    return <p className={className}>{text}</p>;
  }

  const initial = { opacity: 0, y: 16, filter: 'blur(5px)' };
  const whileInView = { opacity: 1, y: 0, filter: 'blur(0px)' };
  const viewport = { once: false, amount: 0.1 };
  const transition = {
    duration: 0.55,
    delay,
    ease: [0.16, 1, 0.3, 1] as const,
  };

  if (as === 'span') {
    return (
      <motion.span
        initial={initial}
        whileInView={whileInView}
        viewport={viewport}
        transition={transition}
        className={className}
      >
        {text}
      </motion.span>
    );
  }

  if (as === 'div') {
    return (
      <motion.div
        initial={initial}
        whileInView={whileInView}
        viewport={viewport}
        transition={transition}
        className={className}
      >
        {text}
      </motion.div>
    );
  }

  return (
    <motion.p
      initial={initial}
      whileInView={whileInView}
      viewport={viewport}
      transition={transition}
      className={className}
    >
      {text}
    </motion.p>
  );
}

export interface ScrollLitTextProps {
  text: string;
  className?: string;
}

interface ScrollLitWordProps {
  word: string;
  progress: MotionValue<number>;
  start: number;
  end: number;
  reducedMotion: boolean;
}

function ScrollLitWord({
  word,
  progress,
  start,
  end,
  reducedMotion,
}: ScrollLitWordProps) {
  const opacity = useTransform(progress, [start, end], [0.22, 1]);

  if (reducedMotion) {
    return <span className="inline-block opacity-100">{word}</span>;
  }

  return (
    <motion.span
      style={{ opacity }}
      className="inline-block will-change-[opacity]"
    >
      {word}
    </motion.span>
  );
}

export function ScrollLitText({ text, className }: ScrollLitTextProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 88%', 'end 52%'],
  });

  const words = useMemo(
    () => text.trim().split(/\s+/).filter(Boolean),
    [text]
  );

  const total = Math.max(1, words.length);
  const step = 1 / total;

  return (
    <p ref={containerRef} className={className}>
      {words.map((word, index) => {
        const start = (index / total) * 0.82;
        const end = Math.min(1, start + Math.max(step * 1.4, 0.18));

        return (
          <React.Fragment key={`${text}-${index}`}>
            <ScrollLitWord
              word={word}
              progress={scrollYProgress}
              start={start}
              end={end}
              reducedMotion={prefersReducedMotion}
            />
            {index < words.length - 1 ? ' ' : null}
          </React.Fragment>
        );
      })}
    </p>
  );
}
