import { Briefcase, Laptop, BrainCircuit, Sparkles } from 'lucide-react';


export const SKILLS = [
  {
    category: 'Programming & Databases',
    icon: <Laptop size={24} />,
    bg: '#ffffff',
    bar: 'linear-gradient(90deg,#bd00ff,#00f0ff)',
    items: [
      { name: 'Python',     pct: 90 },
      { name: 'C/C++',      pct: 75 },
      { name: 'SQL',        pct: 85 },
      { name: 'PostgreSQL', pct: 80 },
    ],
  },
  {
    category: 'Frameworks & Tools',
    icon: <Briefcase size={24} />,
    bg: '#ffffff',
    bar: 'linear-gradient(90deg,#00abff,#00f0ff)',
    items: [
      { name: 'LangChain', pct: 85 },
      { name: 'Power BI',  pct: 80 },
      { name: 'Docker',    pct: 75 },
      { name: 'Django',    pct: 70 },
    ],
  },
  {
    category: 'ML & Deep Learning',
    icon: <BrainCircuit size={20} />,
    bg: '#ffffff',
    bar: 'linear-gradient(90deg,#ff007f,#bd00ff)',
    items: [
      { name: 'TensorFlow',   pct: 85 },
      { name: 'PyTorch',      pct: 80 },
      { name: 'Scikit-Learn', pct: 90 },
      { name: 'OpenCV',       pct: 85 },
    ],
  },
  {
    category: 'Generative AI',
    icon: <Sparkles size={20} />,
    bg: '#ffffff',
    bar: 'linear-gradient(90deg,#ff9900,#ffff00)',
    items: [
      { name: 'GANs',             pct: 85 },
      { name: 'VAEs',             pct: 80 },
      { name: 'Stable Diffusion', pct: 75 },
      { name: 'CLIP',             pct: 80 },
    ],
  },
];
