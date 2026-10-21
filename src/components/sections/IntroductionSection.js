import React, { useEffect, useRef, useState } from 'react';
import { HERO_DATA } from '../../data/heroData';
import { Cpu, Lightbulb, MapPin, FolderOpen, Rocket } from 'lucide-react';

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

function PillarCard({ icon: Icon, title, desc, delay, accentBg }) {
  const [ref, visible] = useReveal(delay);
  return (
    <div
      ref={ref}
      className="border-2 border-[#111827] bg-[#ffffff] p-4 shadow-[3px_3px_0px_#111827] card-hover"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(16px)',
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
      }}
    >
      <div className={`w-8 h-8 flex items-center justify-center mb-2 ${accentBg}`}>
        <Icon size={16} className="text-[#111827]" />
      </div>
      <div className="font-mono font-bold text-xs uppercase tracking-wider mb-1">
        {title}
      </div>
      <p className="text-xs text-gray-700 leading-relaxed">
        {desc}
      </p>
    </div>
  );
}

export default function IntroductionSection() {
  const [textRef, textVisible] = useReveal(100);
  const [badgeRef, badgeVisible] = useReveal(400);

  return (
    <section id="introduction" className="py-20 border-t-2 border-[#111827]">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">

        {/* Content */}
        <div className="md:col-span-7 pl-0 md:pl-8 space-y-6">
          <div>
            <div className="scrapbook-box tilt-left text-2xl md:text-4xl text-[#111827] mb-6 inline-block">
              INTRODUCTION
            </div>
          </div>

          <div
            ref={textRef}
            style={{
              opacity: textVisible ? 1 : 0,
              transform: textVisible ? 'translateX(0)' : 'translateX(-16px)',
              transition: 'opacity 0.6s ease 100ms, transform 0.6s ease 100ms',
            }}
          >
            <p className="text-lg md:text-xl font-medium max-w-xl leading-relaxed text-[#111827]">
              {HERO_DATA.description}
            </p>

            <p className="text-sm md:text-base text-gray-800 leading-relaxed font-sans mt-4">
              Driven by curiosity at the intersection of machine intelligence and practical software
              engineering. I specialize in architecting autonomous multi-agent systems, training
              probabilistic deep learning models with uncertainty quantification, and building
              end-to-end applications that bridge complex AI research with reliable production
              environments.
            </p>
          </div>

          {/* Focus Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <PillarCard
              icon={Cpu}
              title="Production GenAI"
              desc="LangChain architectures, agentic pipelines, structured prompt engineering, and LLM integrations."
              delay={200}
              accentBg="bg-[#cffafe]"
            />
            <PillarCard
              icon={Lightbulb}
              title="Deep Learning & Research"
              desc="Bayesian Graph Neural Networks, GANs, VAEs, and computer vision with uncertainty estimation."
              delay={300}
              accentBg="bg-[#f3e8ff]"
            />
          </div>

          {/* Quick Info Badges */}
          <div
            ref={badgeRef}
            className="flex flex-wrap gap-2 pt-2"
            style={{
              opacity: badgeVisible ? 1 : 0,
              transform: badgeVisible ? 'translateY(0)' : 'translateY(12px)',
              transition: 'opacity 0.5s ease 400ms, transform 0.5s ease 400ms',
            }}
          >
            <span className="flex items-center gap-1.5 text-xs font-mono font-bold border-2 border-[#111827] bg-[#fdfbf7] px-3 py-1 shadow-[2px_2px_0px_#111827]">
              <MapPin size={11} /> Lahore, Pakistan
            </span>
            <span className="flex items-center gap-1.5 text-xs font-mono font-bold border-2 border-[#111827] bg-[#fdfbf7] px-3 py-1 shadow-[2px_2px_0px_#111827]">
              <FolderOpen size={11} /> 18+ Projects Completed
            </span>
            <span className="flex items-center gap-1.5 text-xs font-mono font-bold border-2 border-[#111827] bg-[#fdfbf7] px-3 py-1 shadow-[2px_2px_0px_#111827]">
              <Rocket size={11} /> Open for Opportunities
            </span>
          </div>
        </div>

      </div>
    </section>
  );
}
