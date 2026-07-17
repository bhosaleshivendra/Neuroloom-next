import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import neuroloomLogo from '../../../src/assets/neuroloom-logo.png';

/* ─────────────────── tiny SVG icon set ─────────────────── */
const Icons = {
  zap: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  cpu: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3"/></svg>,
  git: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><path d="M11 6H8a2 2 0 0 0-2 2v7"/><circle cx="6" cy="18" r="3"/></svg>,
  bar: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  lock: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  plug: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8H6a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2z"/></svg>,
  arrowRight: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
  play: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>,
  check: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
};

/* ─────────────────── Animated Orchestration Demo ─────────────────── */
const agentLogs = [
  { agent: 'Optimus', color: '#6366f1', action: 'Triggering CI/CD pipeline on branch main...', status: 'running' },
  { agent: 'Atlas',   color: '#a855f7', action: 'Optimizing PostgreSQL query — 47% speed gain', status: 'done' },
  { agent: 'Cipher',  color: '#f59e0b', action: 'Running E2E test suite across 12 environments', status: 'running' },
  { agent: 'Nexus',   color: '#10b981', action: 'Screening 24 applications — shortlisting top 6', status: 'done' },
  { agent: 'Optimus', color: '#6366f1', action: 'Docker build complete. Deploying to K8s cluster...', status: 'done' },
  { agent: 'Cipher',  color: '#f59e0b', action: 'All 847 tests passed. Zero regressions detected.', status: 'done' },
  { agent: 'Atlas',   color: '#a855f7', action: 'Microservice health check — all endpoints green', status: 'running' },
  { agent: 'Nexus',   color: '#10b981', action: 'Onboarding workflow triggered for 2 new hires', status: 'running' },
  { agent: 'Optimus', color: '#6366f1', action: 'Production release v2.4.1 — zero downtime ✓', status: 'done' },
];

function OrchestrationDemo() {
  const [visibleLogs, setVisibleLogs] = useState([]);
  const [cursor, setCursor] = useState(0);
  const logRef = useRef(null);

  useEffect(() => {
    if (cursor >= agentLogs.length) {
      const t = setTimeout(() => { setVisibleLogs([]); setCursor(0); }, 2000);
      return () => clearTimeout(t);
    }
    const delay = cursor === 0 ? 400 : 900 + Math.random() * 600;
    const t = setTimeout(() => {
      setVisibleLogs(prev => [...prev, { ...agentLogs[cursor], id: Date.now() }]);
      setCursor(c => c + 1);
    }, delay);
    return () => clearTimeout(t);
  }, [cursor]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [visibleLogs]);

  return (
    <div style={{
      background: 'rgba(9,9,18,0.9)',
      border: '1px solid rgba(99,102,241,0.25)',
      borderRadius: '16px',
      overflow: 'hidden',
      fontFamily: 'monospace',
      boxShadow: '0 0 80px rgba(99,102,241,0.12), 0 32px 64px rgba(0,0,0,0.6)',
    }}>
      {/* Terminal chrome bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ef4444', opacity: 0.8 }} />
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#f59e0b', opacity: 0.8 }} />
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#22c55e', opacity: 0.8 }} />
        <span style={{ marginLeft: 8, color: 'rgba(255,255,255,0.3)', fontSize: 12 }}>NeuroLoom Orchestration Engine — Live</span>
        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, color: '#22c55e', fontSize: 11 }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e', display: 'inline-block', boxShadow: '0 0 6px #22c55e' }} />
          RUNNING
        </span>
      </div>

      {/* Log stream */}
      <div ref={logRef} style={{ height: '300px', overflowY: 'auto', padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: '8px', scrollbarWidth: 'none' }}>
        <AnimatePresence>
          {visibleLogs.map((log, i) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '12px' }}
            >
              <span style={{ color: 'rgba(255,255,255,0.25)', flexShrink: 0, minWidth: 70 }}>
                {new Date().toLocaleTimeString('en-US', { hour12: false })}
              </span>
              <span style={{
                background: `${log.color}22`,
                color: log.color,
                border: `1px solid ${log.color}44`,
                borderRadius: 5, padding: '1px 7px', flexShrink: 0, fontWeight: 700, fontSize: 11,
              }}>
                {log.agent}
              </span>
              <span style={{ color: 'rgba(255,255,255,0.75)', lineHeight: 1.5 }}>{log.action}</span>
              <span style={{ marginLeft: 'auto', flexShrink: 0 }}>
                {log.status === 'done'
                  ? <span style={{ color: '#22c55e', fontSize: 11 }}>✓ done</span>
                  : <motion.span animate={{ opacity: [1, 0.3, 1] }} transition={{ repeat: Infinity, duration: 1.2 }} style={{ color: '#f59e0b', fontSize: 11 }}>● running</motion.span>
                }
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
        {cursor < agentLogs.length && (
          <motion.div animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.8 }} style={{ color: '#6366f1', fontSize: 14 }}>▌</motion.div>
        )}
      </div>

      {/* Status bar */}
      <div style={{ display: 'flex', gap: 24, padding: '10px 18px', borderTop: '1px solid rgba(255,255,255,0.05)', fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
        <span>4 Agents Active</span>
        <span>12 Tasks Running</span>
        <span>847 Tests Passing</span>
        <span style={{ marginLeft: 'auto', color: '#6366f1' }}>NeuroLoom v2.4.1</span>
      </div>
    </div>
  );
}

/* ─────────────────── Features Data ─────────────────── */
const features = [
  { icon: Icons.cpu, color: '#6366f1', title: 'AI Workforce', desc: 'Deploy custom AI agents as real employees — each with a role, memory, and autonomy.' },
  { icon: Icons.git, color: '#a855f7', title: 'Multi-Agent Orchestration', desc: 'Chain agents together into complex pipelines. They collaborate, delegate and self-correct.' },
  { icon: Icons.zap, color: '#f59e0b', title: 'Smart Automation', desc: 'Connect 50+ tools via workflow plugins. Automate end-to-end processes with zero code.' },
  { icon: Icons.bar, color: '#10b981', title: 'Real-time Analytics', desc: 'Live dashboards tracking every agent action, task completion, and pipeline status.' },
  { icon: Icons.lock, color: '#ef4444', title: 'Enterprise Security', desc: 'Private model deployment, SSO, audit logs and role-based access controls built in.' },
  { icon: Icons.plug, color: '#06b6d4', title: 'Plugin Ecosystem', desc: 'GitHub, Jira, Slack, Drive, Teams and more — plug in your existing stack instantly.' },
];

/* ─────────────────── Steps Data ─────────────────── */
const steps = [
  { num: '01', title: 'Define Your Team', desc: 'Set up your AI workforce — assign roles, models, and capabilities to each agent. They come to life immediately.' },
  { num: '02', title: 'Build Workflows', desc: 'Design orchestration pipelines visually. Chain agents, set triggers, and define logic — no engineering required.' },
  { num: '03', title: 'Watch It Run', desc: 'Sit back as your AI team operates 24/7. Monitor every action in real-time and let orchestration handle the rest.' },
];

/* ─────────────────── Floating Particle Background ─────────────────── */
function ParticleBg() {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: 1 + Math.random() * 2,
    dur: 4 + Math.random() * 8,
    delay: Math.random() * 5,
  }));
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {particles.map(p => (
        <motion.div
          key={p.id}
          style={{
            position: 'absolute', left: `${p.x}%`, top: `${p.y}%`,
            width: p.size, height: p.size, borderRadius: '50%',
            background: 'rgba(99,102,241,0.6)',
          }}
          animate={{ y: [0, -30, 0], opacity: [0, 0.8, 0] }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

/* ─────────────────── Main Landing Component ─────────────────── */
export default function Landing({ setUser }) {
  const navigate = useNavigate();
  const demoRef = useRef(null);
  const featRef = useRef(null);

  const scrollToDemo = () => demoRef.current?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div style={{ height: '100vh', overflowY: 'auto', overflowX: 'hidden', scrollBehavior: 'smooth', background: '#05050a', color: '#f4f4f5', fontFamily: 'Inter, sans-serif' }}>

      {/* ── NAV BAR ── */}
      {/* ── NAV BAR (Liquid Glass) ── */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
          display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center',
          padding: '16px 48px',
          background: 'rgba(5, 5, 10, 0.4)',
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
        }}
      >
        {/* Left: CTA */}
        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: '0 8px 25px rgba(99,102,241,0.5)' }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              const guestUser = {
                name: 'Guest User',
                role: 'Workspace Admin',
                email: 'guest@neuroloom.ai'
              };
              if (setUser) setUser(guestUser);
              navigate('/');
            }}
            style={{
              background: 'linear-gradient(135deg,#6366f1,#a855f7)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#fff',
              padding: '9px 24px', borderRadius: '12px',
              fontWeight: 700, fontSize: 14, fontFamily: 'Inter, sans-serif',
              cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(99,102,241,0.35)',
              transition: 'box-shadow 0.2s',
            }}
          >
            Sign In
          </motion.button>
        </div>

        {/* Center: Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'center' }}>
          {/* Logo blended with site using screen + invert trick to remove white background */}
          <div style={{ mixBlendMode: 'screen', display: 'flex', alignItems: 'center' }}>
            <img 
              src={neuroloomLogo} 
              alt="NeuroLoom Logo" 
              style={{ 
                width: 36, 
                height: 36, 
                objectFit: 'contain', 
                filter: 'invert(1) hue-rotate(180deg) brightness(1.3)' 
              }} 
            />
          </div>
          <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.5px' }}>
            Neuro<span style={{ background: 'linear-gradient(90deg,#818cf8,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Loom</span>
          </span>
        </div>

        {/* Right: Nav links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 32, justifyContent: 'flex-end' }}>
          {['Features', 'Demo', 'How It Works'].map(label => (
            <button
              key={label}
              onClick={() => label === 'Demo' ? scrollToDemo() : featRef.current?.scrollIntoView({ behavior: 'smooth' })}
              style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.65)', fontSize: 14, cursor: 'pointer', fontFamily: 'Inter, sans-serif', transition: 'color 0.2s', fontWeight: 500 }}
              onMouseEnter={e => e.currentTarget.style.color = '#fff'}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.65)'}
            >
              {label}
            </button>
          ))}
        </div>
      </motion.nav>

      {/* ── HERO SECTION ── */}
      <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', padding: '120px 48px 80px' }}>
        <ParticleBg />

        {/* Glow blobs */}
        <div style={{ position: 'absolute', top: '15%', left: '10%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '5%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />

        {/* Watermark logo */}
        <img src={neuroloomLogo} alt="" style={{ position: 'absolute', width: '60%', maxWidth: 700, opacity: 0.025, pointerEvents: 'none', top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />

        <div style={{ textAlign: 'center', maxWidth: 820, position: 'relative', zIndex: 2 }}>
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              background: 'rgba(99,102,241,0.12)',
              border: '1px solid rgba(99,102,241,0.3)',
              borderRadius: 100, padding: '6px 16px', marginBottom: 28,
              fontSize: 12, fontWeight: 600, color: '#818cf8',
              letterSpacing: '0.5px',
            }}
          >
            <motion.span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} animate={{ opacity: [1, 0.3, 1] }} transition={{ repeat: Infinity, duration: 1.5 }} />
            AI Orchestration Platform — Now Live
          </motion.div>

          {/* Main headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            style={{ fontSize: 'clamp(42px, 7vw, 80px)', fontWeight: 900, lineHeight: 1.05, letterSpacing: '-2px', margin: '0 0 24px' }}
          >
            <span style={{ background: 'linear-gradient(135deg, #f4f4f5 30%, rgba(244,244,245,0.6))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Orchestrate.<br />
            </span>
            <span style={{ background: 'linear-gradient(90deg, #818cf8, #a78bfa, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Automate.{' '}
            </span>
            <span style={{ background: 'linear-gradient(90deg, #c084fc, #67e8f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Elevate.
            </span>
          </motion.h1>

          {/* Sub-headline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.6 }}
            style={{ fontSize: 18, color: 'rgba(255,255,255,0.5)', lineHeight: 1.7, maxWidth: 620, margin: '0 auto 48px' }}
          >
            NeuroLoom is the next-generation AI orchestration platform — deploy intelligent agents, build multi-step workflows, and automate your entire enterprise on autopilot.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <motion.button
              whileHover={{ scale: 1.04, boxShadow: '0 8px 40px rgba(99,102,241,0.5)' }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/login')}
              style={{
                background: 'linear-gradient(135deg,#6366f1,#a855f7)',
                border: 'none', color: '#fff',
                padding: '14px 32px', borderRadius: 12,
                fontWeight: 700, fontSize: 15, fontFamily: 'Inter, sans-serif',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
                boxShadow: '0 4px 24px rgba(99,102,241,0.35)',
              }}
            >
              Get Started Free {Icons.arrowRight}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.04, background: 'rgba(255,255,255,0.08)' }}
              whileTap={{ scale: 0.97 }}
              onClick={scrollToDemo}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#f4f4f5',
                padding: '14px 32px', borderRadius: 12,
                fontWeight: 600, fontSize: 15, fontFamily: 'Inter, sans-serif',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10,
                backdropFilter: 'blur(8px)',
                transition: 'all 0.2s',
              }}
            >
              {Icons.play} Watch Demo
            </motion.button>
          </motion.div>

          {/* Social proof bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            style={{ marginTop: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 32, flexWrap: 'wrap' }}
          >
            {[['4 AI Agents', 'Deployed by default'], ['50+ Plugins', 'Ecosystem integrations'], ['24/7 Runtime', 'Always-on orchestration']].map(([val, label]) => (
              <div key={val} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 800, background: 'linear-gradient(90deg,#818cf8,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{val}</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── DEMO SECTION ── */}
      <section ref={demoRef} style={{ padding: '100px 48px', position: 'relative' }}>
        <div style={{ position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)', width: 700, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)', filter: 'blur(40px)', pointerEvents: 'none' }} />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          style={{ textAlign: 'center', marginBottom: 56, position: 'relative', zIndex: 2 }}
        >
          <div style={{ display: 'inline-block', background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.3)', borderRadius: 100, padding: '5px 16px', marginBottom: 16, fontSize: 12, fontWeight: 600, color: '#c084fc', letterSpacing: '0.5px' }}>
            LIVE ORCHESTRATION
          </div>
          <h2 style={{ fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 800, letterSpacing: '-1px', margin: '0 0 16px', color: '#ffffff' }}>
            Watch your AI team{' '}
            <span style={{ background: 'linear-gradient(90deg,#818cf8,#c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              work in real-time
            </span>
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16, maxWidth: 540, margin: '0 auto' }}>
            Multiple specialized agents collaborate autonomously — deploying code, screening candidates, running tests, and analyzing data simultaneously.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
          style={{ maxWidth: 860, margin: '0 auto', position: 'relative', zIndex: 2 }}
        >
          <OrchestrationDemo />
        </motion.div>
      </section>

      {/* ── FEATURES SECTION ── */}
      <section ref={featRef} style={{ padding: '100px 48px' }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 60 }}
        >
          <div style={{ display: 'inline-block', background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.3)', borderRadius: 100, padding: '5px 16px', marginBottom: 16, fontSize: 12, fontWeight: 600, color: '#67e8f9', letterSpacing: '0.5px' }}>
            CAPABILITIES
          </div>
          <h2 style={{ fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 900, letterSpacing: '-1px', margin: '0 0 16px', color: '#ffffff', textShadow: '0 0 20px rgba(255,255,255,0.15)' }}>
            Everything your enterprise needs
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16, maxWidth: 500, margin: '0 auto' }}>
            One platform to deploy, orchestrate, monitor, and scale your entire AI workforce.
          </p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, maxWidth: 1000, margin: '0 auto' }}>
          {features.map((feat, i) => (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07, duration: 0.5 }}
              whileHover={{ y: -4, boxShadow: `0 20px 60px ${feat.color}18` }}
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 16, padding: '28px',
                cursor: 'default',
                transition: 'box-shadow 0.3s ease',
              }}
            >
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: `${feat.color}18`,
                border: `1px solid ${feat.color}30`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: feat.color, marginBottom: 16,
              }}>
                {feat.icon}
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 8px', color: '#f4f4f5' }}>{feat.title}</h3>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', lineHeight: 1.6, margin: 0 }}>{feat.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding: '100px 48px', position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 0%, rgba(99,102,241,0.04) 50%, transparent 100%)', pointerEvents: 'none' }} />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 70, position: 'relative', zIndex: 2 }}
        >
          <div style={{ display: 'inline-block', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 100, padding: '5px 16px', marginBottom: 16, fontSize: 12, fontWeight: 600, color: '#34d399', letterSpacing: '0.5px' }}>
            HOW IT WORKS
          </div>
          <h2 style={{ fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 800, letterSpacing: '-1px', margin: 0 }}>
            Up and running in{' '}
            <span style={{ background: 'linear-gradient(90deg,#34d399,#67e8f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              3 steps
            </span>
          </h2>
        </motion.div>

        <div style={{ display: 'flex', gap: 24, maxWidth: 1000, margin: '0 auto', flexWrap: 'wrap', position: 'relative', zIndex: 2 }}>
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.5 }}
              style={{ flex: '1 1 280px', position: 'relative' }}
            >
              {/* Connector line */}
              {i < steps.length - 1 && (
                <div style={{ position: 'absolute', top: 28, left: '100%', width: '100%', height: 1, background: 'linear-gradient(90deg, rgba(99,102,241,0.4), transparent)', zIndex: 0, display: 'flex', alignItems: 'center' }} />
              )}
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '32px 28px', position: 'relative' }}>
                <div style={{
                  fontSize: 42, fontWeight: 900, letterSpacing: '-2px',
                  background: 'linear-gradient(135deg, rgba(99,102,241,0.6), rgba(168,85,247,0.3))',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  lineHeight: 1, marginBottom: 16,
                }}>
                  {step.num}
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 10px', color: '#f4f4f5' }}>{step.title}</h3>
                <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', lineHeight: 1.7, margin: 0 }}>{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FOOTER CTA ── */}
      <section style={{ padding: '100px 48px 80px', textAlign: 'center', position: 'relative' }}>
        <div style={{ position: 'absolute', top: '30%', left: '50%', transform: 'translateX(-50%)', width: 600, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)', filter: 'blur(40px)', pointerEvents: 'none' }} />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ maxWidth: 620, margin: '0 auto', position: 'relative', zIndex: 2 }}
        >
          <img src={neuroloomLogo} alt="NeuroLoom" style={{ width: 72, height: 72, objectFit: 'contain', marginBottom: 24, filter: 'drop-shadow(0 0 20px rgba(99,102,241,0.5))' }} />
          <h2 style={{ fontSize: 'clamp(36px, 5vw, 60px)', fontWeight: 900, letterSpacing: '-1.5px', margin: '0 0 20px', lineHeight: 1.1 }}>
            Ready to orchestrate<br />
            <span style={{ background: 'linear-gradient(90deg,#818cf8,#c084fc,#67e8f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              your future?
            </span>
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 16, lineHeight: 1.7, marginBottom: 40 }}>
            Join teams already running on NeuroLoom. Deploy your first AI agent in under 2 minutes.
          </p>
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: '0 12px 50px rgba(99,102,241,0.5)' }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/login')}
            style={{
              background: 'linear-gradient(135deg,#6366f1,#a855f7)',
              border: 'none', color: '#fff',
              padding: '16px 40px', borderRadius: 14,
              fontWeight: 700, fontSize: 16, fontFamily: 'Inter, sans-serif',
              cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 10,
              boxShadow: '0 4px 30px rgba(99,102,241,0.35)',
            }}
          >
            Start Orchestrating Today {Icons.arrowRight}
          </motion.button>
        </motion.div>

        {/* Bottom gradient fade */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 120, background: 'linear-gradient(transparent, rgba(5,5,10,0.8))', pointerEvents: 'none' }} />

        {/* Footer links */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          style={{ marginTop: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 32, color: 'rgba(255,255,255,0.2)', fontSize: 13, position: 'relative', zIndex: 2, flexWrap: 'wrap' }}
        >
          <span>© 2025 NeuroLoom</span>
          <span>|</span>
          <span>AI Orchestration Platform</span>
          <span>|</span>
          <button onClick={() => navigate('/login')} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: 13 }}>
            Sign In →
          </button>
        </motion.div>
      </section>
    </div>
  );
}
