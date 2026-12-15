import React, { useEffect, useRef } from 'react';

const INTERACTIVE_SELECTOR = [
  'a',
  'button',
  '[role="button"]',
  '.scrapbook-box',
  '.service-card',
  '.metric-card',
  '.exp-card',
  '.pipeline-node',
  '.card-hover',
].join(', ');

/**
 * Desktop-only precision crosshair reticle cursor inspired by the reference portfolio,
 * styled for Shirmeen's Neo-Brutalist Scrapbook & AI Terminal palette.
 */
export default function CustomCursor() {
  const reticleRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return;

    const reticle = reticleRef.current;
    if (!reticle) return;

    document.body.classList.add('custom-cursor');

    const onMouseMove = (e) => {
      reticle.style.left = `${e.clientX}px`;
      reticle.style.top = `${e.clientY}px`;
      reticle.classList.add('reticle--visible');

      const overInteractive =
        e.target && typeof e.target.closest === 'function'
          ? Boolean(e.target.closest(INTERACTIVE_SELECTOR))
          : false;
      reticle.classList.toggle('reticle--target', overInteractive);
    };

    const onMouseLeave = () => {
      reticle.classList.remove('reticle--visible');
    };

    const onPointerDown = () => {
      reticle.classList.add('reticle--pressed');
    };

    const onPointerUp = () => {
      reticle.classList.remove('reticle--pressed');
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });

    return () => {
      document.body.classList.remove('custom-cursor');
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  return (
    <div id="reticle" ref={reticleRef} aria-hidden="true">
      <svg viewBox="0 0 46 46">
        {/* Subtle light halo so the reticle stays crisp over dark terminal/footer sections */}
        <circle cx="23" cy="23" r="17" fill="none" stroke="#fdfbf7" strokeWidth="3" opacity="0.55" />
        {/* Main outer ring */}
        <circle className="reticle__outer" cx="23" cy="23" r="17" fill="none" stroke="#111827" strokeWidth="1.4" opacity="0.9" />
        {/* Inner dashed precision ring */}
        <circle
          className="reticle__dash"
          cx="23"
          cy="23"
          r="13"
          fill="none"
          stroke="#7209b7"
          strokeWidth="1.2"
          strokeDasharray="2 4"
          opacity="0.75"
        />
        {/* Crosshair ticks */}
        <line x1="23" y1="2" x2="23" y2="14" stroke="#fdfbf7" strokeWidth="2.8" opacity="0.6" />
        <line x1="23" y1="32" x2="23" y2="44" stroke="#fdfbf7" strokeWidth="2.8" opacity="0.6" />
        <line x1="2" y1="23" x2="14" y2="23" stroke="#fdfbf7" strokeWidth="2.8" opacity="0.6" />
        <line x1="32" y1="23" x2="44" y2="23" stroke="#fdfbf7" strokeWidth="2.8" opacity="0.6" />

        <line className="reticle__tick" x1="23" y1="2" x2="23" y2="14" stroke="#111827" strokeWidth="1.4" />
        <line className="reticle__tick" x1="23" y1="32" x2="23" y2="44" stroke="#111827" strokeWidth="1.4" />
        <line className="reticle__tick" x1="2" y1="23" x2="14" y2="23" stroke="#111827" strokeWidth="1.4" />
        <line className="reticle__tick" x1="32" y1="23" x2="44" y2="23" stroke="#111827" strokeWidth="1.4" />

        {/* Center precision dot */}
        <circle className="reticle__dot" cx="23" cy="23" r="2.2" fill="#00f0ff" stroke="#111827" strokeWidth="1" />
      </svg>
    </div>
  );
}
