import React, { useEffect, useState } from 'react';
import profileImage from '../../profile.png';

const TYPING_ROLES = [
  'AI ENGINEER',
  'DATA SCIENTIST',
  'GEN AI SPECIALIST',
  'LLM ARCHITECT',
  'ML RESEARCHER',
];

function TypedRole() {
  const [roleIdx, setRoleIdx] = useState(0);
  const [displayed, setDisplayed] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const target = TYPING_ROLES[roleIdx];

    if (paused) {
      const t = setTimeout(() => { setPaused(false); setDeleting(true); }, 1800);
      return () => clearTimeout(t);
    }

    if (!deleting) {
      if (displayed.length < target.length) {
        const t = setTimeout(() => setDisplayed(target.slice(0, displayed.length + 1)), 70);
        return () => clearTimeout(t);
      } else {
        setPaused(true);
      }
    } else {
      if (displayed.length > 0) {
        const t = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 40);
        return () => clearTimeout(t);
      } else {
        setDeleting(false);
        setRoleIdx((i) => (i + 1) % TYPING_ROLES.length);
      }
    }
  }, [displayed, deleting, paused, roleIdx]);

  return (
    <span className="font-mono text-lg sm:text-xl md:text-2xl font-bold tracking-wider text-[#111827]">
      <span className="inline-block border-b-2 border-[#111827] pb-1 min-w-[200px]">
        {displayed}
        <span className="typing-cursor" />
      </span>
    </span>
  );
}

/* ── Floating decorative particles ────────────────────────── */
const PARTICLES = [
  { size: 14, top: '12%', left: '5%', dur: '6s', delay: '0s', shape: 'square' },
  { size: 8, top: '30%', left: '92%', dur: '8s', delay: '1s', shape: 'circle' },
  { size: 10, top: '70%', left: '3%', dur: '7s', delay: '2s', shape: 'square' },
  { size: 6, top: '20%', left: '80%', dur: '9s', delay: '0.5s', shape: 'circle' },
  { size: 12, top: '80%', left: '88%', dur: '5.5s', delay: '1.5s', shape: 'square' },
  { size: 7, top: '55%', left: '96%', dur: '7.5s', delay: '0.3s', shape: 'circle' },
];

function FloatingParticles() {
  return (
    <>
      {PARTICLES.map((p, i) => (
        <div
          key={i}
          className="float-particle"
          style={{
            width: p.size,
            height: p.size,
            top: p.top,
            left: p.left,
            animationDuration: p.dur,
            animationDelay: p.delay,
            borderRadius: p.shape === 'circle' ? '50%' : '0',
          }}
        />
      ))}
    </>
  );
}

const DrawnArrow = () => (
  <svg
    width="160"
    height="90"
    viewBox="0 0 160 90"
    className="drawn-arrow w-36 h-20 md:w-44 md:h-24 pointer-events-none"
    style={{ zIndex: 10 }}
  >
    <path d="M10,12 Q70,82 145,42" />
    <path d="M126,28 L145,42 L130,58" />
  </svg>
);

const Smiley = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="inline-block ml-2 mb-1"
  >
    <circle cx="12" cy="12" r="10"></circle>
    <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
    <line x1="9" y1="9" x2="9.01" y2="9"></line>
    <line x1="15" y1="9" x2="15.01" y2="9"></line>
  </svg>
);

export default function HeroSection() {
  return (
    <section id="about" className="min-h-[85vh] py-10 relative overflow-hidden">
      <FloatingParticles />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">

        {/* Left Column */}
        <div className="relative pt-12 md:pt-24 z-10 animate-fade-up" style={{ animationDelay: '0.1s' }}>
          {/* Animated typing role */}
          <div className="mb-8">
            <TypedRole />
          </div>

          <div className="relative inline-block mb-16 mt-4">
            <div
              className="scrapbook-box animate-float-hero text-3xl md:text-5xl lg:text-6xl text-[#111827] transition-all duration-300 hover:scale-105 hover:-rotate-6 hover:shadow-[8px_8px_0px_#111827] cursor-pointer"
              style={{ animationDelay: '0.2s' }}
            >
              <Smiley /> SHIRMEEN
            </div>
            <div className="absolute -bottom-24 -right-24 md:-right-36 hidden md:block pointer-events-none transition-transform duration-300 hover:scale-110">
              <DrawnArrow />
            </div>
          </div>

          {/* Status badge */}
          <div className="mt-4 flex items-center gap-2 animate-fade-up" style={{ animationDelay: '0.4s' }}>
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
            <span className="font-mono text-xs font-bold text-green-700 uppercase tracking-wider">
              Available for Opportunities
            </span>
          </div>
        </div>

        {/* Right Column */}
        <div
          className="relative flex justify-center md:justify-end pr-0 md:pr-12 pt-8 animate-scale-in"
          style={{ animationDelay: '0.3s' }}
        >
          <div className="relative w-[280px] h-[380px] md:w-[320px] md:h-[440px] group">
            {/* Decorative border offset */}
            <div className="absolute inset-0 translate-x-3 translate-y-3 border-2 border-[#11182730] pointer-events-none" />
            <img
              src={profileImage}
              alt="Shirmeen Aamir"
              className="w-full h-full object-cover border-2 border-[#111827] shadow-[6px_6px_0px_#111827] group-hover:scale-[1.02] transition-all duration-500 relative z-10"
            />
            <div className="absolute -bottom-8 left-0 sm:-left-6 md:-left-12 z-20">
              <div className="scrapbook-box animate-float-surname text-3xl md:text-5xl lg:text-6xl text-[#111827] bg-[#fdfbf7] transition-all duration-300 hover:scale-105 hover:rotate-6 hover:shadow-[8px_8px_0px_#111827] cursor-pointer">
                AAMIR
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
