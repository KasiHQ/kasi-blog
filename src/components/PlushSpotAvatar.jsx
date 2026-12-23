import React, { Suspense, lazy, useEffect, useId, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const LazyBotAvatar = lazy(() =>
  import('bot-avatars').then((mod) => ({ default: mod.BotAvatar }))
);

const KASI_TUFTED_SPOT_PATH =
  'M 36 19 C 31 8, 18 11, 20 23 C 20 26, 21 28, 23 30 C 13 41, 12 58, 17 73 C 22 87, 35 92, 50 92 C 65 92, 78 87, 83 73 C 88 58, 87 41, 77 30 C 79 28, 80 26, 80 23 C 82 11, 69 8, 64 19 C 57 16, 43 16, 36 19 Z';

const PRESETS = {
  faq: { type: 'pebble', color: '#95BA87', useTuftedPath: true, seed: 0.14 },
  footer: { type: 'pebble', color: '#7ED8BE', useTuftedPath: true, seed: 0.37 },
};

export function PlushSpotAvatar({
  preset = 'footer',
  size = 32,
  state = 'default',
  theme = 'dark',
  interactive = true,
  label = 'Kasi support avatar',
  className = '',
}) {
  const instanceId = useId();
  const wrapperRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);
  const [isInViewport, setIsInViewport] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);

  useEffect(() => {
    const onVis = () => setIsTabHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        setIsInViewport(visible);
        if (visible) {
          setHasEnteredViewport(true);
        }
      },
      { rootMargin: '80px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [instanceId]);

  const cfg = PRESETS[preset] || PRESETS.footer;
  const isPaused = Boolean(prefersReducedMotion || !isInViewport || isTabHidden);

  return (
    <span
      ref={wrapperRef}
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
    >
      {hasEnteredViewport ? (
        <Suspense
          fallback={
            <span
              aria-hidden="true"
              className="w-[76%] h-[76%] rounded-full"
              style={{ backgroundColor: cfg.color, opacity: 0.42 }}
            />
          }
        >
          <LazyBotAvatar
            type={cfg.type}
            path={cfg.useTuftedPath ? KASI_TUFTED_SPOT_PATH : undefined}
            shading="fabric"
            face="mouth"
            color={cfg.color}
            furLength={1.1}
            furDensity={1.6}
            furFuzz={0.9}
            furClumps={0.5}
            furCurl={0.7}
            roundness={1}
            depth={0.8}
            interactive={interactive}
            theme={theme}
            state={state}
            seed={cfg.seed}
            paused={isPaused}
            size={size}
            aria-label={label}
          />
        </Suspense>
      ) : (
        <span
          aria-hidden="true"
          className="w-[76%] h-[76%] rounded-full"
          style={{ backgroundColor: cfg.color, opacity: 0.32 }}
        />
      )}
    </span>
  );
}

export default PlushSpotAvatar;
