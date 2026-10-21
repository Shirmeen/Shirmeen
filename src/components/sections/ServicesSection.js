import React, { useEffect, useRef, useState } from 'react';
import { Brain, Bot, Database, Globe, Workflow, Zap } from 'lucide-react';

const SERVICES = [
  {
    icon: Brain,
    title: 'Generative AI Engineering',
    desc: 'Designing production-ready LLM pipelines with LangChain, Claude API, structured prompt engineering and hallucination-free output parsers.',
    tag: 'LLMs · LangChain · Claude',
    accent: '#7209b7',
    bg: '#f3e8ff',
  },
  {
    icon: Bot,
    title: 'Agentic AI Systems',
    desc: 'Architecting autonomous multi-agent orchestration systems with tool use, function calling, memory, and self-correcting agentic loops.',
    tag: 'Multi-Agent · LangGraph · RAG',
    accent: '#f72585',
    bg: '#fce7f3',
  },
  {
    icon: Database,
    title: 'Data Science & Analytics',
    desc: 'End-to-end data pipelines for structuring, analysis, and visualization dashboards. Deep expertise in feature engineering and model evaluation.',
    tag: 'Python · Pandas · Visualization',
    accent: '#06d6a0',
    bg: '#d1fae5',
  },
  {
    icon: Workflow,
    title: 'AI Workflow Automation',
    desc: 'Building automated AI workflows that chain models, APIs, and tools into seamless pipelines — reducing manual effort by up to 80%.',
    tag: 'Automation · API · Pipelines',
    accent: '#118ab2',
    bg: '#cffafe',
  },
  {
    icon: Zap,
    title: 'Deep Learning & Research',
    desc: 'Designing and training custom neural networks — CNNs, GANs, VAEs, Bayesian GNNs — with uncertainty quantification and computer vision.',
    tag: 'PyTorch · TensorFlow · CV',
    accent: '#ef476f',
    bg: '#ffe4e6',
  },
  {
    icon: Globe,
    title: 'AI-Powered Web Apps',
    desc: 'Full-stack integration of AI models into modern web applications using React, Django and REST APIs for real-world deployments.',
    tag: 'React · Django · REST API',
    accent: '#f59e0b',
    bg: '#fef3c7',
  },
];

function ServiceCard({ icon: Icon, title, desc, tag, accent, bg, delay = 0 }) {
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

  return (
    <div
      ref={ref}
      className="service-card reveal"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(20px)',
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
      }}
    >
      <div
        className="service-card__icon w-12 h-12 flex items-center justify-center mb-4"
        style={{ background: bg, border: `2px solid ${accent}30` }}
      >
        <Icon size={24} style={{ color: accent }} />
      </div>

      <h3 className="font-mono font-bold text-sm uppercase tracking-widest mb-2 border-b-2 border-[#111827] pb-2 inline-block">
        {title}
      </h3>

      <p className="text-sm text-gray-700 leading-relaxed mt-2 mb-4">
        {desc}
      </p>

      <span
        className="font-mono text-xs font-bold px-2 py-1 border"
        style={{ color: accent, borderColor: `${accent}50`, background: bg }}
      >
        {tag}
      </span>
    </div>
  );
}

export default function ServicesSection() {
  return (
    <section id="services" className="py-20 border-t-2 border-[#111827]">
      <div className="mb-14 flex flex-col items-center text-center">
        <div className="border-2 border-[#111827] px-8 py-3 bg-[#fdfbf7] text-2xl md:text-4xl font-mono font-bold tracking-widest shadow-[4px_4px_0px_#111827]">
          SERVICES <span className="font-sans font-light">I OFFER</span>
        </div>
        <p className="text-sm text-gray-600 font-mono mt-4 max-w-md">
          From raw research to production deployment — I build AI systems that actually work.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {SERVICES.map((svc, i) => (
          <ServiceCard key={svc.title} {...svc} delay={i * 80} />
        ))}
      </div>
    </section>
  );
}
