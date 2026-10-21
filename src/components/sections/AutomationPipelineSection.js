import React, { useEffect, useRef, useState } from 'react';
import {
  Brain, Bot, Database, Zap, ArrowRight, GitBranch,
  MessageSquare, Cpu, Network, RefreshCw, CheckCircle2
} from 'lucide-react';

/* ── Animated Node ───────────────────────────────────────────────────────── */
function PipelineNode({ icon: Icon, label, sublabel, color, delay = 0, pulse = false }) {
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
      { threshold: 0.2 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      className={`pipeline-node ${visible ? 'pipeline-node--visible' : ''} ${pulse ? 'pipeline-node--pulse' : ''}`}
      style={{ '--node-color': color, '--delay': `${delay}ms` }}
    >
      <div className="pipeline-node__inner">
        <div className="pipeline-node__icon-wrap" style={{ borderColor: color, boxShadow: `0 0 12px ${color}40` }}>
          <Icon size={28} style={{ color }} />
          <span className="pipeline-node__dot" style={{ background: color }} />
        </div>
        <div className="pipeline-node__label">{label}</div>
        {sublabel && <div className="pipeline-node__sublabel">{sublabel}</div>}
      </div>
    </div>
  );
}

/* ── Animated connector line ─────────────────────────────────────────────── */
function Connector({ label, delay = 0 }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setVisible(true), delay);
        }
      },
      { threshold: 0.2 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div ref={ref} className={`connector connector--horizontal ${visible ? 'connector--visible' : ''}`}>
      <div className="connector__line" />
      <div className="connector__particle" />
      {label && <span className="connector__label">{label}</span>}
      <ArrowRight size={14} className="connector__arrow" />
    </div>
  );
}

/* ── Live log ticker ─────────────────────────────────────────────────────── */
const LOG_MESSAGES = [
  '> Initializing LangChain agent executor...',
  '> Loading Claude-3 model weights...',
  '> Vector store connected (FAISS index)',
  '> Prompt template compiled ✓',
  '> Running structured output parser...',
  '> Tool: web_search → query dispatched',
  '> Hallucination check passed ✓',
  '> Response generated in 1.2s',
  '> Memory context updated',
  '> Agentic loop iteration 3/5 complete',
  '> Function call: get_data() → success',
  '> Embedding model: text-ada-002 loaded',
  '> Streaming tokens to client...',
  '> Pipeline execution complete ✓',
];

function LiveLog() {
  const [logs, setLogs] = useState([LOG_MESSAGES[0]]);
  const [idx, setIdx] = useState(1);
  const scrollRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setLogs(prev => {
        const next = [...prev, LOG_MESSAGES[idx % LOG_MESSAGES.length]];
        return next.slice(-6);
      });
      setIdx(i => i + 1);
    }, 1600);
    return () => clearInterval(timer);
  }, [idx]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="live-log">
      <div className="live-log__header">
        <span className="live-log__dot live-log__dot--red" />
        <span className="live-log__dot live-log__dot--yellow" />
        <span className="live-log__dot live-log__dot--green" />
        <span className="live-log__title">AI Agent Terminal</span>
        <RefreshCw size={12} className="live-log__spinner" />
      </div>
      <div className="live-log__body" ref={scrollRef}>
        {logs.map((msg, i) => (
          <div key={i} className={`live-log__line ${i === logs.length - 1 ? 'live-log__line--new' : ''}`}>
            {msg}
          </div>
        ))}
        <div className="live-log__cursor">▌</div>
      </div>
    </div>
  );
}

/* ── Metric card ─────────────────────────────────────────────────────────── */
function MetricCard({ label, value, unit, icon: Icon, color, delay = 0 }) {
  const [count, setCount] = useState(0);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);
  const target = parseFloat(value);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setVisible(true), delay);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay]);

  useEffect(() => {
    if (!visible) return;
    let start = 0;
    const step = target / 40;
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(parseFloat(start.toFixed(1)));
    }, 40);
    return () => clearInterval(timer);
  }, [visible, target]);

  return (
    <div ref={ref} className={`metric-card ${visible ? 'metric-card--visible' : ''}`} style={{ '--metric-color': color }}>
      <div className="metric-card__icon" style={{ color, borderColor: `${color}40` }}>
        <Icon size={20} />
      </div>
      <div className="metric-card__value" style={{ color }}>
        {count}{unit}
      </div>
      <div className="metric-card__label">{label}</div>
    </div>
  );
}

/* ── Main Section ────────────────────────────────────────────────────────── */
export default function AutomationPipelineSection() {
  return (
    <section id="automation" className="automation-section py-24 border-t-2 border-[#111827] overflow-hidden">

      {/* ── Heading ── */}
      <div className="mb-14">
        <div className="border-2 border-[#111827] px-6 py-2 bg-[#fdfbf7] text-xl md:text-3xl font-mono font-bold tracking-widest inline-block shadow-[4px_4px_0px_#111827] mb-3 uppercase">
          AI Automation Pipeline
        </div>
        <p className="text-sm text-gray-700 font-mono max-w-lg">
          How I architect end-to-end generative AI systems — from raw input to autonomous action.
        </p>
      </div>

      {/* ── Pipeline Flow Row 1 ── */}
      <div className="pipeline-flow mb-10">
        <PipelineNode icon={MessageSquare} label="User Input" sublabel="Natural Language" color="#00b4d8" delay={0} pulse />
        <Connector label="tokenize" delay={200} />
        <PipelineNode icon={Brain} label="LLM Engine" sublabel="Claude / GPT" color="#7209b7" delay={300} pulse />
        <Connector label="reason" delay={500} />
        <PipelineNode icon={GitBranch} label="Agent Router" sublabel="LangChain" color="#f72585" delay={600} />
        <Connector label="dispatch" delay={800} />
        <PipelineNode icon={Database} label="Vector Store" sublabel="FAISS / RAG" color="#06d6a0" delay={900} />
        <Connector label="retrieve" delay={1100} />
        <PipelineNode icon={Bot} label="AI Response" sublabel="Structured Output" color="#ffd166" delay={1200} pulse />
      </div>

      {/* ── Pipeline Flow Row 2 ── */}
      <div className="pipeline-flow pipeline-flow--secondary mb-14">
        <PipelineNode icon={Cpu} label="Prompt Engine" sublabel="Template Compiler" color="#ef476f" delay={200} />
        <Connector label="inject" delay={400} />
        <PipelineNode icon={Network} label="Multi-Agent" sublabel="Orchestration" color="#118ab2" delay={500} pulse />
        <Connector label="validate" delay={700} />
        <PipelineNode icon={CheckCircle2} label="Output Parser" sublabel="Hallucination Check" color="#06d6a0" delay={800} />
        <Connector label="execute" delay={1000} />
        <PipelineNode icon={Zap} label="Action Layer" sublabel="API / Tool Calls" color="#ffd166" delay={1100} />
      </div>

      {/* ── Bottom: Live terminal + Metrics ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">

        {/* Live Log */}
        <LiveLog />

        {/* Metrics */}
        <div className="metrics-grid">
          <MetricCard label="Projects Automated" value="12" unit="+" icon={Bot} color="#7209b7" delay={0} />
          <MetricCard label="LLM Integrations" value="5" unit="+" icon={Brain} color="#f72585" delay={150} />
          <MetricCard label="Prompt Accuracy" value="97" unit="%" icon={CheckCircle2} color="#06d6a0" delay={300} />
          <MetricCard label="Avg Response" value="1.4" unit="s" icon={Zap} color="#ffd166" delay={450} />
          <MetricCard label="Pipelines Built" value="8" unit="+" icon={GitBranch} color="#118ab2" delay={600} />
          <MetricCard label="Agents Deployed" value="3" unit="+" icon={Network} color="#ef476f" delay={750} />
        </div>
      </div>

    </section>
  );
}
