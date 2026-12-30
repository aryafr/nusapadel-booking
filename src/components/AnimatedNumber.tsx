import { useEffect, useRef } from 'react';
import { useMotionValue, useSpring } from 'framer-motion';

interface AnimatedNumberProps {
  value: number;
  format?: (val: number) => string;
  className?: string;
}

/**
 * Smooth 60fps spring-interpolated number display with tabular numerals
 * and zero React re-render churn during transitions.
 */
export function AnimatedNumber({
  value,
  format = (v) => String(Math.round(v)),
  className = '',
}: AnimatedNumberProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const motionVal = useMotionValue(value);
  const springVal = useSpring(motionVal, {
    stiffness: 170,
    damping: 24,
    mass: 0.55,
  });

  useEffect(() => {
    motionVal.set(value);
  }, [value, motionVal]);

  useEffect(() => {
    const unsubscribe = springVal.on('change', (latest) => {
      if (spanRef.current) {
        spanRef.current.textContent = format(latest);
      }
    });
    return () => unsubscribe();
  }, [springVal, format]);

  return (
    <span ref={spanRef} className={`tabular-nums ${className}`}>
      {format(value)}
    </span>
  );
}
