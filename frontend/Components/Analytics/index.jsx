import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const months     = ['Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun','Jul'];

const barData = [
  { label: 'Aria',  value: 4.2, color: '#4f46e5' },
  { label: 'Alexa', value: 2.1, color: '#9333ea' },
  { label: 'Nova',  value: 6.8, color: '#f59e0b' },
  { label: 'Leon',  value: 3.4, color: '#10b981' },
];
const maxBar = Math.max(...barData.map(b => b.value));

/* ── Pie segments ── */
const buildPie = (data, total) => {
  let cum = 0;
  return data.map(d => {
    const s = (cum / total) * 2 * Math.PI - Math.PI / 2;
    cum += d.value;
    const e = (cum / total) * 2 * Math.PI - Math.PI / 2;
    const r = 72; const cx = 92; const cy = 92;
    const x1 = cx + r * Math.cos(s); const y1 = cy + r * Math.sin(s);
    const x2 = cx + r * Math.cos(e); const y2 = cy + r * Math.sin(e);
    return { ...d, path: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${d.value/total > 0.5 ? 1 : 0} 1 ${x2} ${y2} Z` };
  });
};

/* ── Line path ── */
const buildLine = (pts, W = 480, H = 160, pad = 28) => {
  if (!pts || pts.length === 0) return { line: '', area: '', pts: [] };
  const mn = Math.min(...pts) - 4; const mx = Math.max(...pts) + 4;
  const sx = i  => pad + (i / (pts.length - 1)) * (W - pad * 2);
  const sy = v  => H - pad - ((v - mn) / (mx - mn)) * (H - pad * 2);
  const coords = pts.map((v, i) => `${sx(i)},${sy(v)}`);
  const area   = [...coords, `${sx(pts.length-1)},${H-pad}`, `${sx(0)},${H-pad}`].join(' ');
  return { line: 'M ' + coords.join(' L '), area: 'M ' + area + ' Z', pts: pts.map((v,i) => ({ x: sx(i), y: sy(v) })) };
};

const Stat = ({ label, value, sub, color, delay }) => (
  <motion.div className="glass-card" style={{ padding: '18px' }}
    initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
    <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.8px' }}>{value}</div>
    <div style={{ fontSize: '12px', color: 'var(--text-1)', marginTop: '4px', fontWeight: 500 }}>{label}</div>
    <div style={{
      fontSize: '11px', fontWeight: 700, marginTop: '8px',
      color, display: 'flex', alignItems: 'center', gap: '4px',
    }}>{sub}</div>
  </motion.div>
);

const Analytics = () => {
  const [data, setData] = useState({
    totalTokens: 0,
    totalCost: '$0.00',
    totalTasks: 0,
    linePoints: [0,0,0,0,0,0,0,0,0,0,0,0],
    pieData: [
      { label: 'Workflows', value: 1, color: '#4f46e5' },
      { label: 'Agents',    value: 1, color: '#9333ea' },
      { label: 'Documents', value: 1, color: '#10b981' },
      { label: 'Tasks',     value: 1, color: '#f59e0b' },
    ]
  });

  useEffect(() => {
    fetch('http://localhost:3000/api/analytics')
      .then(r => r.json())
      .then(d => {
        if (!d.error) setData(d);
      })
      .catch(console.error);
  }, []);

  const totalPie = data.pieData.reduce((s, d) => s + d.value, 0);
  const pie = buildPie(data.pieData, totalPie);
  const LW  = 480; const LH = 164;
  const { line, area, pts } = buildLine(data.linePoints, LW, LH);

  return (
    <div style={{ padding: '28px 32px', fontFamily: 'Inter, sans-serif', animation: 'fadeIn 0.4s ease', maxWidth: '1000px', margin: '0 auto' }}>

      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.5px' }}>System Analytics</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-2)', marginTop: '4px' }}>Enterprise metrics for your AI Orchestration Platform</p>
      </div>

      {/* Stat row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px', marginBottom: '20px' }}>
        <Stat delay={0}    label="Total Tokens Used"     value={data.totalTokens >= 1000000 ? (data.totalTokens/1000000).toFixed(1)+'M' : data.totalTokens >= 1000 ? (data.totalTokens/1000).toFixed(1)+'k' : data.totalTokens}   sub="Live Network Usage"   color="var(--blue)" />
        <Stat delay={0.06} label="Total Tasks"          value={data.totalTasks}  sub="Tasks Completed"       color="var(--purple)" />
        <Stat delay={0.12} label="Est. Compute Cost"     value={data.totalCost}   sub="Based on models used"   color="var(--green)" />
        <Stat delay={0.18} label="Avg Execution Time"    value="3.2s"   sub="Per Agent Task"   color="#f59e0b" />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '14px', marginBottom: '14px' }}>

        {/* Line chart */}
        <motion.div className="glass-card" style={{ padding: '24px' }}
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', marginBottom: '4px' }}>Workflow Success Rate</div>
          <div style={{ fontSize: '12px', color: 'var(--text-2)', marginBottom: '18px' }}>Monthly performance trend</div>

          <svg viewBox={`0 0 ${LW} ${LH}`} style={{ width: '100%', height: '140px', overflow: 'visible' }}>
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.15"/>
                <stop offset="100%" stopColor="#4f46e5" stopOpacity="0"/>
              </linearGradient>
            </defs>

            {[0,1,2,3].map(i => (
              <line key={i} x1={28} y1={28 + i*(LH-56)/3} x2={LW-28} y2={28 + i*(LH-56)/3}
                stroke="var(--border)" strokeWidth="1"/>
            ))}
            <motion.polygon
              points={area.replace('M ','').replace(' Z','').replace(/ L /g,',')}
              fill="url(#areaGrad)"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4, duration: 0.6 }}
            />
            <motion.path
              d={line} fill="none" stroke="var(--blue)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.45, duration: 1.2, ease: 'easeInOut' }}
            />
            {pts.map((p, i) => (
              <motion.circle key={i} cx={p.x} cy={p.y} r="3.5" fill="#fff" stroke="var(--blue)" strokeWidth="2"
                initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.55 + i * 0.05 }}
              />
            ))}
            {months.map((m, i) => (
              <text key={m} x={28 + (i/(months.length-1))*(LW-56)} y={LH-4}
                textAnchor="middle" fontSize="9" fill="var(--text-3)" fontFamily="Inter, sans-serif">{m}</text>
            ))}
          </svg>
        </motion.div>

        {/* Pie chart */}
        <motion.div className="glass-card" style={{ padding: '24px' }}
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.26 }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', marginBottom: '4px' }}>API Usage</div>
          <div style={{ fontSize: '12px', color: 'var(--text-2)', marginBottom: '16px' }}>By category</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <svg viewBox="0 0 184 184" style={{ width: '120px', height: '120px', flexShrink: 0 }}>
              {pie.map((seg, i) => (
                <motion.path key={i} d={seg.path} fill={seg.color}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                />
              ))}
              <circle cx="92" cy="92" r="40" fill="var(--surface-1)"/>
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {pie.map(seg => (
                <div key={seg.label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: seg.color, flexShrink: 0 }} />
                  <span style={{ fontSize: '12px', color: 'var(--text-1)', flex: 1 }}>{seg.label}</span>
                  <span style={{ fontSize: '12px', color: 'var(--text)', fontWeight: 600 }}>{seg.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

    </div>
  );
};

export default Analytics;
