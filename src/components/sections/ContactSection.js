import React, { useEffect, useRef, useState } from 'react';
import { Mail, Github, Linkedin, ArrowUpRight } from 'lucide-react';

function useReveal(delay = 0) {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setTimeout(() => setVisible(true), delay); observer.disconnect(); } },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay]);
  return [ref, visible];
}

const LINKS = [
  {
    icon: Mail,
    label: 'Email',
    handle: 'shirmeenaamir112@gmail.com',
    href: 'mailto:shirmeenaamir112@gmail.com',
    accent: '#f72585',
    bg: '#fce7f3',
  },
  {
    icon: Github,
    label: 'GitHub',
    handle: '@Shirmeen',
    href: 'https://github.com/Shirmeen',
    accent: '#111827',
    bg: '#f3f4f6',
  },
  {
    icon: Linkedin,
    label: 'LinkedIn',
    handle: '@shirmeen-amir',
    href: 'https://linkedin.com/in/shirmeen-amir-35ab81264',
    accent: '#0284c7',
    bg: '#e0f2fe',
  },
];

function ContactLink({ icon: Icon, label, handle, href, accent, bg, delay }) {
  const [ref, visible] = useReveal(delay);
  return (
    <a
      ref={ref}
      href={href}
      target={href.startsWith('mailto') ? '_self' : '_blank'}
      rel="noopener noreferrer"
      className="flex items-center gap-4 border-2 border-[#111827] bg-[#ffffff] p-5 shadow-[4px_4px_0px_#111827] group card-hover no-underline"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(20px)',
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
      }}
    >
      <div
        className="w-12 h-12 flex items-center justify-center border-2 flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
        style={{ background: bg, borderColor: `${accent}40`, color: accent }}
      >
        <Icon size={22} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-mono text-xs font-bold uppercase tracking-widest text-gray-500 mb-0.5">{label}</div>
        <div className="font-mono font-bold text-sm text-[#111827] truncate">{handle}</div>
      </div>
      <ArrowUpRight size={18} className="text-gray-400 group-hover:text-[#111827] transition-colors flex-shrink-0" />
    </a>
  );
}

export default function ContactSection() {
  const [titleRef, titleVisible] = useReveal(0);

  return (
    <>
      {/* Contact Section */}
      <section id="contact" className="py-20 border-t-2 border-[#111827] bg-[#fdfbf7] overflow-hidden">
        <div className="max-w-6xl mx-auto px-8">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

            {/* Left: Sticker + subtitle */}
            <div>
              <div
                ref={titleRef}
                className="border-2 border-[#111827] rotate-[-3deg] text-3xl md:text-5xl text-[#111827] bg-[#fdfbf7] px-8 py-6 font-mono font-bold whitespace-nowrap shadow-[8px_8px_0px_0px_rgba(17,24,39,1)] inline-block mb-8"
                style={{
                  opacity: titleVisible ? 1 : 0,
                  transform: titleVisible ? 'rotate(-3deg) translateY(0)' : 'rotate(-3deg) translateY(20px)',
                  transition: 'opacity 0.6s ease, transform 0.6s ease',
                }}
              >
                CONNECT WITH ME
              </div>
              <p className="text-sm text-gray-600 font-mono leading-relaxed max-w-sm">
                Whether you have a project in mind, want to collaborate on AI research, or just want to chat — I'm always open.
              </p>
            </div>

            {/* Right: Links */}
            <div className="flex flex-col gap-4">
              {LINKS.map((link, i) => (
                <ContactLink key={link.label} {...link} delay={i * 120} />
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 bg-[#111827] text-[#fdfbf7] text-center">
        <p className="text-xs font-mono font-bold tracking-widest uppercase">
          © 2026 SHIRMEEN AAMIR. ALL RIGHTS RESERVED.
        </p>
      </footer>
    </>
  );
}
