import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

/**
 * Floating neo-brutalist sound dock + subtle tap ripple feedback.
 */
export default function SoundDock() {
  const [state, setState] = useState(() => soundEngine.getState());

  useEffect(() => {
    const unsubscribe = soundEngine.subscribe(setState);
    const detach = soundEngine.attachGlobalListeners();

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const spawnRipple = (e) => {
      if (prefersReducedMotion || e.clientX === undefined) return;
      const isTarget =
        e.target && typeof e.target.closest === 'function'
          ? Boolean(e.target.closest('a, button, [role="button"], .scrapbook-box, .service-card, .metric-card, .exp-card, .pipeline-node, .card-hover'))
          : false;

      const ripple = document.createElement('div');
      ripple.className = `tap-pulse ${isTarget ? 'tap-pulse--target' : ''}`;
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      document.body.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 550);
    };

    window.addEventListener('pointerdown', spawnRipple, { passive: true });

    return () => {
      unsubscribe();
      detach();
      window.removeEventListener('pointerdown', spawnRipple);
    };
  }, []);

  return (
    <div
      data-sound-dock="true"
      className="fixed bottom-4 right-4 z-50 flex flex-wrap items-center justify-end gap-2 max-w-[calc(100vw-2rem)]"
    >
      {/* Live interaction HUD */}
      <div
        className="hidden sm:flex items-center gap-3 border-2 border-[#111827] bg-[#fdfbf7]/95 backdrop-blur-sm px-3 py-1.5 shadow-[3px_3px_0px_#111827] font-mono text-[11px] font-bold uppercase tracking-wider text-[#111827] select-none"
        aria-live="polite"
      >
        <span>
          TAPS <span className="text-[#7209b7]">{state.clicks}</span>
        </span>
        <span className="h-3 w-[2px] bg-[#111827]/25" aria-hidden="true" />
        <span>
          NODES <span className="text-[#0284c7]">{state.targets}</span>
        </span>
      </div>

      {/* SFX Toggle */}
      <button
        type="button"
        onClick={() => soundEngine.toggleSfx()}
        aria-pressed={!state.sfxOn}
        aria-label={state.sfxOn ? 'Mute click sound effect' : 'Enable click sound effect'}
        className={`flex items-center gap-1.5 border-2 border-[#111827] px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider shadow-[3px_3px_0px_#111827] transition-all active:translate-x-[1px] active:translate-y-[1px] active:shadow-[2px_2px_0px_#111827] ${
          state.sfxOn
            ? 'bg-[#fdfbf7] text-[#111827] hover:bg-[#ffffff]'
            : 'bg-[#e5e7eb] text-[#4b5563] hover:bg-[#ffffff]'
        }`}
      >
        {state.sfxOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
        <span>{state.sfxOn ? 'SFX ON' : 'SFX OFF'}</span>
      </button>

      {/* Ambient Music Toggle */}
      <button
        type="button"
        onClick={() => soundEngine.toggleMusic()}
        aria-pressed={!state.musicOn}
        aria-label={state.musicOn ? 'Mute ambient music' : 'Play ambient music'}
        className={`flex items-center gap-2 border-2 border-[#111827] px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider shadow-[3px_3px_0px_#111827] transition-all active:translate-x-[1px] active:translate-y-[1px] active:shadow-[2px_2px_0px_#111827] ${
          state.musicOn
            ? 'bg-[#111827] text-[#fdfbf7] hover:bg-[#1f2937]'
            : 'bg-[#fdfbf7] text-[#111827] hover:bg-[#ffffff]'
        }`}
      >
        <Music size={14} />
        <span>{state.musicOn ? 'MUTE MUSIC' : 'PLAY MUSIC'}</span>
        {state.musicOn && (
          <span className="sound-eq" aria-hidden="true">
            <span className="sound-eq__bar" />
            <span className="sound-eq__bar" />
            <span className="sound-eq__bar" />
          </span>
        )}
      </button>
    </div>
  );
}
