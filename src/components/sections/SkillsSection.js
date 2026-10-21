import React, { useRef, useState } from 'react';
import { SKILLS } from '../../data/skills';

// ── Infinite Marquee strip ──────────────────────────────────────────────────
// Duplicates content so the scroll loops seamlessly.
function Marquee({ items, reverse = false, speed = 35 }) {
  // Build flat pill list from all skills
  const pills = items.flatMap((cat) =>
    cat.items.map((skill) => ({ ...skill, category: cat.category }))
  );

  const style = {
    '--marquee-speed': `${speed}s`,
    '--marquee-dir': reverse ? 'reverse' : 'normal',
  };

  return (
    <div className="overflow-hidden w-full py-2" aria-hidden="true">
      <div
        className="flex gap-3 w-max animate-marquee"
        style={style}
      >
        {/* duplicate for seamless loop */}
        {[...pills, ...pills].map((skill, i) => (
          <span
            key={i}
            className="flex items-center gap-2 border-2 border-[#111827] bg-[#ffffff] px-4 py-2 font-mono text-sm font-bold whitespace-nowrap shadow-[2px_2px_0px_#111827] hover:bg-[#111827] hover:text-white transition-colors duration-200 cursor-default"
          >
            {skill.name}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Animated skill bar ──────────────────────────────────────────────────────
function SkillBar({ name, pct, bar, delay = 0 }) {
  const [animated, setAnimated] = useState(false);
  const ref = useRef(null);

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setAnimated(true), delay);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div ref={ref} className="space-y-1">
      <div className="flex items-center justify-between font-mono text-xs font-bold uppercase tracking-wider text-[#111827]">
        <span>{name}</span>
        <span>{pct}%</span>
      </div>
      <div className="h-3 border-2 border-[#111827] bg-[#fdfbf7] shadow-[2px_2px_0px_#111827] overflow-hidden">
        <div
          className="h-full transition-all duration-1000 ease-out"
          style={{
            width: animated ? `${pct}%` : '0%',
            background: bar,
          }}
        />
      </div>
    </div>
  );
}

// ── Category card ────────────────────────────────────────────────────────────
function CategoryCard({ category, icon, bg, bar, items }) {
  return (
    <div
      className="border-2 border-[#111827] p-6 shadow-[4px_4px_0px_#111827] hover:-translate-y-1 hover:shadow-[6px_6px_0px_#111827] transition-all duration-300"
      style={{ backgroundColor: bg }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-5 pb-3 border-b-2 border-[#111827]">
        <span className="p-2 border-2 border-[#111827] bg-[#fdfbf7] shadow-[2px_2px_0px_#111827]">
          {icon}
        </span>
        <h3 className="font-mono font-bold text-sm uppercase tracking-widest text-[#111827]">
          {category}
        </h3>
      </div>

      {/* Skill bars */}
      <div className="space-y-4">
        {items.map((skill, i) => (
          <SkillBar
            key={skill.name}
            name={skill.name}
            pct={skill.pct}
            bar={bar}
            delay={i * 120}
          />
        ))}
      </div>
    </div>
  );
}

// ── Main section ─────────────────────────────────────────────────────────────
export default function SkillsSection() {
  return (
    <section id="skills" className="py-20 border-t-2 border-[#111827] overflow-hidden">

      {/* ── Heading ── */}
      <div className="mb-12">
        <div className="border-2 border-[#111827] px-6 py-2 bg-[#fdfbf7] text-xl md:text-3xl font-mono font-bold tracking-widest inline-block shadow-[4px_4px_0px_#111827] mb-3 uppercase">
          SKILLS &amp; TOOLS
        </div>
        <p className="text-sm text-gray-700 font-mono">
          Technologies I work with daily
        </p>
      </div>

      {/* ── Marquee rows ── */}
      <div className="mb-12 -mx-4 sm:-mx-6 md:-mx-12 space-y-3">
        <Marquee items={SKILLS} speed={38} />
        <Marquee items={[...SKILLS].reverse()} reverse speed={32} />
      </div>

      {/* ── Skill bar cards grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {SKILLS.map((cat) => (
          <CategoryCard
            key={cat.category}
            category={cat.category}
            icon={cat.icon}
            bg={cat.bg}
            bar={cat.bar}
            items={cat.items}
          />
        ))}
      </div>
    </section>
  );
}
