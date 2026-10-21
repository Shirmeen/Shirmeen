import React, { useEffect, useRef, useState } from 'react';
import { GraduationCap, Briefcase, Calendar } from 'lucide-react';
import { EXPERIENCE, EDUCATION } from '../../data/experience';

function useReveal(delay = 0) {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setVisible(true), delay);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay]);
  return [ref, visible];
}

function ExperienceCard({ exp, delay }) {
  const [ref, visible] = useReveal(delay);

  return (
    <div
      ref={ref}
      className="exp-card border-2 border-[#111827] bg-[#ffffff] p-8 relative shadow-[4px_4px_0px_rgba(17,24,39,0.12)]"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
        transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
        borderLeft: `4px solid ${exp.accent}`,
      }}
    >
      {/* Top badges row */}
      <div className="flex flex-wrap gap-2 mb-5">
        <span
          className="font-mono text-xs font-bold px-3 py-1 border-2"
          style={{ color: exp.badgeColor, borderColor: exp.badgeColor, background: exp.badgeBg }}
        >
          {exp.badgeText}
        </span>
        {exp.isCurrent && (
          <span className="flex items-center gap-1 font-mono text-xs font-bold px-3 py-1 border-2 border-green-500 text-green-600 bg-green-50">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
            CURRENT
          </span>
        )}
      </div>

      {/* Role & Company */}
      <div className="flex items-start gap-3 mb-1">
        <div className="p-2 border-2 border-[#111827] bg-[#fdfbf7] mt-0.5 flex-shrink-0">
          <Briefcase size={16} />
        </div>
        <div>
          <h3 className="font-bold text-xl font-mono leading-tight">{exp.role}</h3>
          <h4 className="text-sm font-semibold text-gray-600 mt-0.5">{exp.company}</h4>
        </div>
      </div>

      {/* Duration */}
      <div className="flex items-center gap-1.5 mt-3 mb-4 font-mono text-xs text-gray-500">
        <Calendar size={12} />
        <span>{exp.duration}</span>
      </div>

      {/* Divider */}
      <div className="border-t-2 border-[#111827] mb-4" />

      <p className="text-sm text-gray-600 mb-4 leading-relaxed">{exp.description}</p>

      <ul className="text-sm space-y-2">
        {exp.bullets.map((bullet, i) => (
          <li key={i} className="flex gap-2 items-start">
            <span
              className="font-bold text-lg leading-none mt-0.5 flex-shrink-0"
              style={{ color: exp.accent }}
            >
              ▸
            </span>
            <span className="text-gray-700 leading-relaxed">{bullet}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function EducationCard({ edu, idx, delay }) {
  const [ref, visible] = useReveal(delay);

  return (
    <div
      ref={ref}
      className="border-2 border-[#111827] bg-[#ffffff] p-6 relative shadow-[4px_4px_0px_#111827] flex flex-col justify-between card-hover"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
        transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
      }}
    >
      <div>
        <div className="flex justify-between items-start mb-4">
          <span className="p-2 border-2 border-[#111827] bg-[#cffafe] shadow-[2px_2px_0px_#111827] inline-block">
            <GraduationCap size={24} className="text-[#111827]" />
          </span>
          {edu.duration && (
            <span className="border-2 border-[#111827] px-3 py-1 font-mono text-xs font-bold bg-[#fdfbf7] shadow-[2px_2px_0px_#111827]">
              {edu.duration}
            </span>
          )}
        </div>

        <h3 className="font-bold text-lg md:text-xl text-[#111827] font-mono tracking-tight mb-2 uppercase leading-snug">
          {edu.institution}
        </h3>

        <div className="border-t-2 border-[#111827] pt-3 mt-3">
          <h4 className="text-sm md:text-base font-semibold text-gray-800 font-sans leading-snug">
            {edu.degree}
          </h4>
        </div>
      </div>

      {edu.description && (
        <p className="text-xs text-gray-600 mt-4 leading-relaxed">{edu.description}</p>
      )}
    </div>
  );
}

export default function ExperienceSection() {
  return (
    <>
      {/* ── EXPERIENCE ── */}
      <section id="experience" className="py-20 border-t-2 border-[#111827]">
        <div className="mb-16 text-center">
          <div className="border-2 border-[#111827] px-8 py-3 bg-[#fdfbf7] text-2xl md:text-4xl font-mono font-bold tracking-widest inline-block shadow-[4px_4px_0px_#111827]">
            EXPERIENCE
          </div>
          <p className="text-sm text-gray-600 font-mono mt-3">Where I've built and shipped real AI systems</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {EXPERIENCE.map((exp, idx) => (
            <ExperienceCard key={idx} exp={exp} delay={idx * 150} />
          ))}
        </div>
      </section>

      {/* ── EDUCATION ── */}
      <section id="education" className="py-20 border-t-2 border-[#111827]">
        <div className="mb-16 text-center">
          <div className="border-2 border-[#111827] px-8 py-3 bg-[#fdfbf7] text-2xl md:text-4xl font-mono font-bold tracking-widest inline-block shadow-[4px_4px_0px_#111827]">
            EDUCATION
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {EDUCATION.map((edu, idx) => (
            <EducationCard key={idx} edu={edu} idx={idx} delay={idx * 120} />
          ))}
        </div>
      </section>
    </>
  );
}
