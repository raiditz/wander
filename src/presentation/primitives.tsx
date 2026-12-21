import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, type MotionStyle } from 'framer-motion';

export const EASE = [0.22, 1, 0.36, 1] as const;
/** Content starts moving once the slide wipe is under way. */
export const BASE_DELAY = 0.42;

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  className?: string;
  style?: MotionStyle;
}

/** Fade + rise, timed relative to the slide transition. */
export const Reveal: React.FC<RevealProps> = ({ children, delay = 0, y = 22, x = 0, className, style }) => (
  <motion.div
    initial={{ opacity: 0, y, x }}
    animate={{ opacity: 1, y: 0, x: 0 }}
    transition={{ duration: 0.85, delay: BASE_DELAY + delay, ease: EASE }}
    className={className}
    style={style}
  >
    {children}
  </motion.div>
);

/** Headline whose words rise out of a mask, one after another. */
export const MaskText: React.FC<{
  text: string;
  delay?: number;
  stagger?: number;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  style?: MotionStyle;
}> = ({ text, delay = 0, stagger = 0.055, className, as = 'h1', style }) => {
  const Tag = motion[as];
  const words = text.split(' ');
  return (
    <Tag className={className} style={style} aria-label={text}>
      {words.map((w, i) => (
        <span key={`${w}-${i}`} className="mask-line" aria-hidden>
          <motion.span
            style={{ display: 'inline-block' }}
            initial={{ y: '112%' }}
            animate={{ y: '0%' }}
            transition={{ duration: 0.95, delay: BASE_DELAY + delay + i * stagger, ease: EASE }}
          >
            {w}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};

/** Image that is unveiled with a clip-path wipe and a slow settle. */
export const ImageReveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  from?: 'bottom' | 'right' | 'left' | 'top';
  className?: string;
  style?: MotionStyle;
}> = ({ children, delay = 0, from = 'bottom', className, style }) => {
  const start = {
    bottom: 'inset(100% 0 0 0)',
    top: 'inset(0 0 100% 0)',
    left: 'inset(0 100% 0 0)',
    right: 'inset(0 0 0 100%)',
  }[from];
  return (
    <motion.div
      initial={{ clipPath: start }}
      animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      transition={{ duration: 1.15, delay: BASE_DELAY + delay, ease: [0.76, 0, 0.18, 1] }}
      className={className}
      style={style}
    >
      <motion.div
        initial={{ scale: 1.18 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.8, delay: BASE_DELAY + delay, ease: EASE }}
        style={{ width: '100%', height: '100%' }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

/** Counts up the first number found in a string, keeping the rest as-is. */
export const CountUp: React.FC<{ value: string; delay?: number }> = ({ value, delay = 0 }) => {
  const match = value.match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  const [text, setText] = useState(match ? `${match[1]}0${match[3]}` : value);
  const started = useRef(false);

  useEffect(() => {
    if (!match || started.current) return;
    started.current = true;
    const target = parseFloat(match[2].replace(/,/g, ''));
    const hasComma = match[2].includes(',');
    const decimals = match[2].includes('.') ? match[2].split('.')[1].length : 0;
    const controls = animate(0, target, {
      duration: 1.6,
      delay: BASE_DELAY + delay,
      ease: EASE,
      onUpdate: (v) => {
        const formatted = hasComma
          ? v.toLocaleString('en-US', { maximumFractionDigits: decimals, minimumFractionDigits: decimals })
          : v.toFixed(decimals);
        setText(`${match[1]}${formatted}${match[3]}`);
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <>{text}</>;
};

/** First n sentences of a block of text, so slides stay slide-sized. */
export function firstSentences(text: string, n: number): string {
  const parts = text.match(/[^.!?]+[.!?]+(\s|$)/g);
  if (!parts) return text;
  return parts.slice(0, n).join('').trim();
}

/** Starts animating only once scrolled into view (used on long pages). */
export function useOnceInView<T extends Element>() {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  return { ref, inView };
}
