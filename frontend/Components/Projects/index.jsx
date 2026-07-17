import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const generateNodes = (prompt) => {
  const l = prompt.toLowerCase();
  if (l.includes('market') || l.includes('research') || l.includes('analysis')) return [
    { id: 'n1', label: 'Gather Sources',          agent: 'Aria',  status: 'Completed', time: '2m 14s', tokens: '1.2k', row: 0, col: 0 },
    { id: 'n2', label: 'Analyze Data',            agent: 'Aria',  status: 'Completed', time: '4m 01s', tokens: '3.1k', row: 1, col: 0 },
    { id: 'n3', label: 'Competitor Scan',         agent: 'Aria',  status: 'Running',   time: '~3 min', tokens: '2.0k', row: 2, col: 0 },
    { id: 'n4', label: 'Generate Report',         agent: 'Aria',  status: 'Pending',   time: '~6 min', tokens: '--',   row: 2, col: 1 },
    { id: 'n5', label: 'Export to PDF',           agent: 'Aria',  status: 'Pending',   time: '~1 min', tokens: '--',   row: 3, col: 0 },
  ];
  if (l.includes('hr') || l.includes('onboard') || l.includes('hire')) return [
    { id: 'n1', label: 'Screen Resumes',          agent: 'Alexa', status: 'Completed', time: '1m 30s', tokens: '800',  row: 0, col: 0 },
    { id: 'n2', label: 'Schedule Interviews',     agent: 'Alexa', status: 'Running',   time: '~4 min', tokens: '1.5k', row: 1, col: 0 },
    { id: 'n3', label: 'Prepare Offer Letter',    agent: 'Alexa', status: 'Pending',   time: '~2 min', tokens: '--',   row: 1, col: 1 },
    { id: 'n4', label: 'Onboarding Checklist',    agent: 'Alexa', status: 'Pending',   time: '~5 min', tokens: '--',   row: 2, col: 0 },
  ];
  if (l.includes('finance') || l.includes('budget') || l.includes('report')) return [
    { id: 'n1', label: 'Pull Financial Data',     agent: 'Leon',  status: 'Completed', time: '1m 10s', tokens: '900',  row: 0, col: 0 },
    { id: 'n2', label: 'Run Calculations',        agent: 'Leon',  status: 'Completed', time: '3m 22s', tokens: '2.8k', row: 1, col: 0 },
    { id: 'n3', label: 'Build Forecast',          agent: 'Leon',  status: 'Running',   time: '~5 min', tokens: '1.7k', row: 2, col: 0 },
    { id: 'n4', label: 'Generate Excel Sheet',    agent: 'Leon',  status: 'Pending',   time: '~2 min', tokens: '--',   row: 3, col: 0 },
    { id: 'n5', label: 'Executive Summary',       agent: 'Leon',  status: 'Pending',   time: '~4 min', tokens: '--',   row: 3, col: 1 },
  ];
  if (l.includes('campaign') || l.includes('marketing') || l.includes('content')) return [
    { id: 'n1', label: 'Audience Research',       agent: 'Nova',  status: 'Completed', time: '2m 45s', tokens: '1.4k', row: 0, col: 0 },
    { id: 'n2', label: 'Write Ad Copy',           agent: 'Nova',  status: 'Running',   time: '~4 min', tokens: '2.2k', row: 1, col: 0 },
    { id: 'n3', label: 'Design Brief',            agent: 'Nova',  status: 'Pending',   time: '~3 min', tokens: '--',   row: 1, col: 1 },
    { id: 'n4', label: 'Campaign Launch Plan',    agent: 'Nova',  status: 'Pending',   time: '~6 min', tokens: '--',   row: 2, col: 0 },
  ];
  return [
    { id: 'n1', label: 'Parse Request',           agent: 'Aria',  status: 'Completed', time: '0m 32s', tokens: '320',  row: 0, col: 0 },
    { id: 'n2', label: 'Research & Gather',       agent: 'Aria',  status: 'Running',   time: '~5 min', tokens: '2.1k', row: 1, col: 0 },
    { id: 'n3', label: 'Draft Content',           agent: 'Aria',  status: 'Pending',   time: '~4 min', tokens: '--',   row: 1, col: 1 },
    { id: 'n4', label: 'Review & Finalize',       agent: 'Aria',  status: 'Pending',   time: '~2 min', tokens: '--',   row: 2, col: 0 },
    { id: 'n5', label: 'Export Document',         agent: 'Aria',  status: 'Pending',   time: '~1 min', tokens: '--',   row: 3, col: 0 },
  ];
};

const nodeStyle = {
  Completed: { bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.28)', text: '#10b981',  dot: '#10b981' },
  Running:   { bg: 'rgba(99,102,241,0.12)', border: 'rgba(99,102,241,0.3)',  text: '#818cf8',  dot: '#6366f1' },
  Pending:   { bg: 'rgba(255,255,255,0.03)',border: 'rgba(255,255,255,0.07)',text: '#52525b',  dot: '#374151' },
};

const CARD_W = 188; const CARD_H = 90;
const COL_GAP = 220; const ROW_GAP = 116;

const WorkflowNode = ({ node, index }) => {
  const st = nodeStyle[node.status];
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.86, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: index * 0.1 + 0.25, duration: 0.35, ease: 'backOut' }}
      style={{
        width: CARD_W, minHeight: CARD_H,
        background: st.bg, border: `1px solid ${st.border}`,
        borderRadius: '14px', padding: '12px 14px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: st.dot, flexShrink: 0,
          animation: node.status === 'Running' ? 'pulseDot 2s infinite' : 'none',
        }} />
        <span style={{ fontSize: '10px', fontWeight: 700, color: st.text }}>{node.status}</span>
        {node.status === 'Running' && (
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={st.text} strokeWidth="2" style={{ animation: 'spin 1.4s linear infinite', marginLeft: '2px' }}>
            <circle cx="12" cy="12" r="9" strokeDasharray="28 56"/>
          </svg>
        )}
      </div>
      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text)', lineHeight: 1.35, marginBottom: '8px' }}>{node.label}</div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <span style={{ fontSize: '10px', color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: '3px' }}>
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          {node.time}
        </span>
        <span style={{ fontSize: '10px', color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: '3px' }}>
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
          {node.tokens}
        </span>
      </div>
    </motion.div>
  );
};

const suggestions = [
  'Prepare Q3 market analysis report',
  'Onboard a new team member',
  'Generate monthly finance summary',
  'Launch a marketing campaign',
  'Analyze competitor landscape',
];

const Workflows = () => {
  const [prompt, setPrompt]     = useState('');
  const [nodes, setNodes]       = useState([]);
  const [title, setTitle]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [submitted, setSubmit]  = useState(false);
  const inputRef = useRef(null);

  const generate = () => {
    if (!prompt.trim() || loading) return;
    setLoading(true); setTitle(prompt);
    setTimeout(() => { setNodes(generateNodes(prompt)); setSubmit(true); setLoading(false); }, 1100);
  };

  const reset = () => { setSubmit(false); setNodes([]); setPrompt(''); };

  /* layout */
  const rows = {};
  nodes.forEach(n => { if (!rows[n.row]) rows[n.row] = []; rows[n.row].push(n); });
  const numRows = Object.keys(rows).length;
  const maxCols = Math.max(...Object.values(rows).map(r => r.length), 1);
  const totalW  = maxCols * COL_GAP + CARD_W;
  const totalH  = numRows * ROW_GAP + CARD_H + 32;

  const pos = {};
  Object.entries(rows).forEach(([row, rNodes]) => {
    const r = Number(row);
    const totalRowW = (rNodes.length - 1) * COL_GAP;
    rNodes.forEach((n, i) => {
      pos[n.id] = {
        x: (totalW / 2) - (totalRowW / 2) + i * COL_GAP,
        y: 16 + r * ROW_GAP,
      };
    });
  });

  const edges = [];
  Object.entries(rows).forEach(([row, rNodes]) => {
    const next = rows[Number(row) + 1];
    if (!next) return;
    const target = next[0];
    rNodes.forEach(n => {
      if (pos[n.id] && pos[target.id]) edges.push({ from: pos[n.id], to: pos[target.id] });
    });
  });

  return (
    <div style={{ padding: '28px 32px', fontFamily: 'Inter, sans-serif', animation: 'fadeIn 0.4s ease', height: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Prompt input */}
      <motion.div className="glass-card" style={{ padding: '18px', flexShrink: 0 }}
        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-2)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--blue-1)" strokeWidth="2" strokeLinecap="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
          Describe your workflow goal
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
          <textarea
            ref={inputRef}
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); generate(); }}}
            placeholder="e.g. Prepare a Q3 market analysis for the exec team..."
            rows={1}
            style={{
              flex: 1, background: 'var(--surface-1)', border: '1px solid var(--border)',
              borderRadius: '10px', color: 'var(--text)', fontFamily: 'Inter, sans-serif',
              fontSize: '14px', padding: '10px 14px', outline: 'none', resize: 'none',
              lineHeight: 1.5, maxHeight: '120px', transition: 'border-color 0.15s',
            }}
            onFocus={e => { e.target.style.borderColor = 'rgba(99,102,241,0.5)'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)'; }}
            onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
            onInput={e => { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; }}
          />
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            {submitted && <button className="btn btn-ghost" onClick={reset} style={{ borderRadius: '10px' }}>Reset</button>}
            <button className="btn btn-primary" onClick={generate}
              disabled={!prompt.trim() || loading}
              style={{ borderRadius: '10px', opacity: (!prompt.trim() || loading) ? 0.55 : 1 }}>
              {loading ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                  <circle cx="12" cy="12" r="9" strokeDasharray="28 56"/>
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              )}
              {loading ? 'Building…' : 'Generate'}
            </button>
          </div>
        </div>

        {/* Suggestion chips */}
        {!submitted && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '12px' }}>
            {suggestions.map(s => (
              <button key={s}
                onClick={() => { setPrompt(s); inputRef.current?.focus(); }}
                style={{
                  padding: '4px 12px', borderRadius: '99px',
                  background: 'var(--surface-1)', border: '1px solid var(--border)',
                  color: 'var(--text-2)', fontSize: '11px', cursor: 'pointer',
                  fontFamily: 'Inter, sans-serif', transition: 'all 0.12s',
                }}
                onMouseEnter={e => { e.currentTarget.style.color = 'var(--blue-2)'; e.currentTarget.style.borderColor = 'rgba(99,102,241,0.3)'; e.currentTarget.style.background = 'rgba(99,102,241,0.07)'; }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-2)'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface-1)'; }}
              >{s}</button>
            ))}
          </div>
        )}
      </motion.div>

      {/* Tree */}
      <AnimatePresence>
        {submitted && nodes.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ flex: 1, overflowY: 'auto' }}>

            {/* Title bar */}
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--blue)', animation: 'pulseDot 2s infinite' }} />
              <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)' }}>{title}</span>
              <span style={{
                fontSize: '10px', fontWeight: 700, padding: '2px 10px', borderRadius: '99px',
                background: 'var(--grad)', color: '#fff',
                boxShadow: '0 2px 8px rgba(99,102,241,0.4)',
              }}>Running</span>
            </motion.div>

            {/* Canvas */}
            <div style={{ overflowX: 'auto', position: 'relative' }}>
              <div style={{ position: 'relative', minWidth: totalW + CARD_W, height: totalH }}>

                {/* SVG edges */}
                <svg style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
                  width={totalW + CARD_W} height={totalH}>
                  <defs>
                    <linearGradient id="edgeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity="0.5"/>
                      <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.15"/>
                    </linearGradient>
                  </defs>
                  {edges.map((e, i) => {
                    const x1 = e.from.x + CARD_W / 2; const y1 = e.from.y + CARD_H;
                    const x2 = e.to.x + CARD_W / 2;   const y2 = e.to.y;
                    const my = (y1 + y2) / 2;
                    return (
                      <motion.path key={i}
                        d={`M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`}
                        fill="none" stroke="url(#edgeGrad)" strokeWidth="1.5" strokeDasharray="6 3"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ delay: 0.5 + i * 0.12, duration: 0.5 }}
                      />
                    );
                  })}
                </svg>

                {/* Nodes */}
                {nodes.map((node, i) => {
                  const p = pos[node.id];
                  return p ? (
                    <div key={node.id} style={{ position: 'absolute', left: p.x, top: p.y }}>
                      <WorkflowNode node={node} index={i} />
                    </div>
                  ) : null;
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {!submitted && !loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '16px',
            background: 'var(--grad-subtle)', border: '1px solid rgba(99,102,241,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--blue-1)',
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <circle cx="18" cy="5" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="19" r="2"/>
              <line x1="8.5" y1="10.8" x2="15.5" y2="6.2"/><line x1="8.5" y1="13.2" x2="15.5" y2="17.8"/>
            </svg>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text)' }}>One Prompt Away</div>
            <div style={{ fontSize: '12px', color: 'var(--text-2)', marginTop: '4px' }}>Enter a goal above to generate your AI workflow</div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Workflows;
