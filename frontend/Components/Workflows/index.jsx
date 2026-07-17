import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { getAgentAvatar } from '../Employees/avatarHelper';
import {
  ReactFlow,
  useNodesState,
  useEdgesState,
  addEdge,
  Controls,
  Background,
  Handle,
  Position,
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  MarkerType,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

/* ─────────────────────────────────────────
   PALETTE
───────────────────────────────────────── */
const C = {
  canvas:   '#f8fafc',
  node:     '#ffffff',
  bdr:      'rgba(0,0,0,0.08)',
  text:     '#0f172a',
  textDim:  '#475569',
  textFaint:'#94a3b8',
  dot:      '#e2e8f0',
  indigo:   '#6366f1',
  purple:   '#a855f7',
  green:    '#22c55e',
  orange:   '#f97316',
  amber:    '#f59e0b',
};

/* ─────────────────────────────────────────
   MODEL METADATA PER AGENT MODEL STRING
───────────────────────────────────────── */
const MODEL_META = {
  'GPT-4o':     { color: '#10a37f', label: 'OpenAI GPT-4o',      icon: 'openai'    },
  'Claude 3.5': { color: '#c9a96e', label: 'Anthropic Claude',    icon: 'anthropic' },
  'Gemini 1.5': { color: '#4285f4', label: 'Google Gemini',       icon: 'google'    },
  'Gemini':     { color: '#4285f4', label: 'Google Gemini',       icon: 'google'    },
  default:      { color: '#6366f1', label: 'AI Chat Model',       icon: 'robot'     },
};
const modelMeta = (m) => MODEL_META[m] || MODEL_META.default;

/* ─────────────────────────────────────────
   INLINE SERVICE LOGO COMPONENTS
───────────────────────────────────────── */
const OpenAILogo = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M22.28 9.21A6.16 6.16 0 0 0 14.45 1c-2.3 0-4.28 1.27-5.35 3.14A6.2 6.2 0 0 0 1.72 9.79a6.17 6.17 0 0 0 .9 11.46A6.15 6.15 0 0 0 8 23c2.3 0 4.28-1.27 5.35-3.14a6.2 6.2 0 0 0 7.38-5.65 6.16 6.16 0 0 0 1.55-5z" fill="#10a37f"/>
  </svg>
);
const GoogleLogo = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57C23.36 18.45 22.56 15.56 22.56 12.25z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);
const AnthropicLogo = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <rect width="24" height="24" rx="5" fill="#c9a96e"/>
    <text x="12" y="17" textAnchor="middle" fontSize="14" fontWeight="900" fill="#fff">A</text>
  </svg>
);
const RobotLogo = ({ size = 20, color = '#6366f1' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <rect x="3" y="11" width="18" height="10" rx="2"/>
    <path d="M12 11V7"/><circle cx="12" cy="5" r="2"/>
    <line x1="8" y1="15" x2="8" y2="17"/><line x1="16" y1="15" x2="16" y2="17"/>
  </svg>
);

const SERVICE_ICONS = {
  openai:    <OpenAILogo />,
  google:    <GoogleLogo />,
  anthropic: <AnthropicLogo />,
  robot:     <RobotLogo color="#fff" />,
};

/* ─────────────────────────────────────────
   CUSTOM EDGE
───────────────────────────────────────── */
const N8NEdge = ({ id, sourceX, sourceY, targetX, targetY, data, markerEnd, style }) => {
  const [path, lx, ly] = getBezierPath({ sourceX, sourceY, targetX, targetY });
  return (
    <>
      <BaseEdge id={id} path={path} markerEnd={markerEnd} style={style} />
      <EdgeLabelRenderer>
        {data?.label && (
          <div style={{
            position: 'absolute',
            transform: `translate(-50%,-50%) translate(${lx}px,${ly - 12}px)`,
            pointerEvents: 'none',
            background: C.canvas,
            color: C.textFaint,
            fontSize: '10px', fontWeight: 600,
            padding: '1px 6px', borderRadius: '4px',
            border: `1px solid ${C.bdr}`,
            fontFamily: 'Inter, sans-serif',
          }} className="nodrag nopan">{data.label}</div>
        )}
      </EdgeLabelRenderer>
    </>
  );
};

/* ─────────────────────────────────────────
   EDGE BUILDERS
───────────────────────────────────────── */
const mkEdge = (color = '#94a3b8', animated = false, label = '') => ({
  type: 'n8n',
  data: { label },
  animated,
  style: { stroke: color, strokeWidth: 2 },
  markerEnd: { type: MarkerType.ArrowClosed, color, width: 9, height: 9 },
});
const mkDash = (color = '#cbd5e1', label = '') => ({
  type: 'n8n',
  data: { label },
  animated: false,
  style: { stroke: color, strokeWidth: 1.5, strokeDasharray: '6 4' },
});

/* ─────────────────────────────────────────
   SHARED HANDLE
───────────────────────────────────────── */
const Dot = ({ type, position, id, style = {} }) => (
  <Handle type={type} position={position} id={id}
    style={{ width: '10px', height: '10px', background: '#fff', border: `2px solid ${C.bdr}`, borderRadius: '50%', ...style }}
  />
);

/* ─────────────────────────────────────────
   NODE: TRIGGER
───────────────────────────────────────── */
const TriggerNode = ({ data, id, selected }) => {
  const [hov, setHov] = useState(false);
  const isRunning   = data.status === 'running';
  const isCompleted = data.status === 'completed';
  const color = C.orange;

  return (
    <motion.div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', position: 'relative' }}
    >
      {/* Lightning accent */}
      <div style={{ position: 'absolute', top: 6, left: -18, fontSize: '14px' }}>⚡</div>

      <motion.div
        animate={isRunning ? { boxShadow: [`0 0 0 3px ${color}25`, `0 0 0 12px ${color}45, 0 0 40px ${color}30`, `0 0 0 3px ${color}25`] } : isCompleted ? { boxShadow: `0 0 0 4px ${C.green}30` } : {}}
        transition={isRunning ? { duration: 1, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.35 }}
        style={{
          width: '56px', height: '56px', borderRadius: '13px', background: C.node,
          border: `2px solid ${isCompleted ? C.green : isRunning ? color : (selected ? color : (hov ? color + '66' : C.bdr))}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'border-color 0.3s', position: 'relative',
        }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={isCompleted ? C.green : color} strokeWidth="2.2" strokeLinecap="round">
          <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10h8M8 14h5"/>
        </svg>
        <Dot type="source" position={Position.Right} id="right" />
      </motion.div>

      <div style={{ fontSize: '11px', fontWeight: 700, color: isCompleted ? C.green : C.text, textAlign: 'center', maxWidth: '90px', lineHeight: 1.35 }}>
        {data.label || 'Trigger'}
      </div>
      {data.sub && <div style={{ fontSize: '10px', color: C.textFaint, textAlign: 'center' }}>{data.sub}</div>}
    </motion.div>
  );
};

/* ─────────────────────────────────────────
   NODE: AI CEO (large master node)
───────────────────────────────────────── */
const CEONode = ({ data, id, selected }) => {
  const [hov, setHov] = useState(false);
  const isRunning   = data.status === 'running';
  const isCompleted = data.status === 'completed';
  const color = C.indigo;
  const agents = data.agents || [];

  return (
    <motion.div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
    >
      <motion.div
        animate={isRunning
          ? { boxShadow: [`0 0 0 4px ${color}20, 0 6px 24px rgba(0,0,0,0.08)`, `0 0 0 14px ${color}40, 0 0 48px ${color}30`, `0 0 0 4px ${color}20, 0 6px 24px rgba(0,0,0,0.08)`] }
          : isCompleted
          ? { boxShadow: `0 0 0 5px ${C.green}30, 0 8px 32px rgba(34,197,94,0.15)` }
          : { boxShadow: '0 6px 28px rgba(0,0,0,0.08)' }}
        transition={isRunning ? { duration: 1.2, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.4 }}
        style={{
          background: isRunning
            ? 'linear-gradient(135deg, rgba(99,102,241,0.04), rgba(168,85,247,0.04))'
            : isCompleted
            ? 'linear-gradient(135deg, rgba(34,197,94,0.05), rgba(34,197,94,0.02))'
            : C.node,
          border: `2px solid ${isCompleted ? C.green : isRunning ? color : (selected ? color : (hov ? color + '55' : C.bdr))}`,
          borderRadius: '18px', width: '300px',
          transition: 'border-color 0.3s, background 0.4s',
          overflow: 'visible', position: 'relative',
        }}
      >
        <Dot type="target" position={Position.Left} id="left" />
        <Dot type="source" position={Position.Bottom} id="bottom" />

        {/* Header */}
        <div style={{ padding: '16px 18px 14px', borderBottom: `1px solid ${C.bdr}`, display: 'flex', gap: '13px', alignItems: 'center' }}>
          <motion.div
            animate={isRunning ? { rotate: [0, 8, -8, 0] } : {}}
            transition={{ duration: 0.6, repeat: Infinity }}
            style={{ width: '46px', height: '46px', borderRadius: '12px', background: `linear-gradient(135deg, ${color}, ${C.purple})`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
              <path d="M17 4l2 2-2 2"/><path d="M7 4L5 6l2 2"/>
            </svg>
          </motion.div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '14px', fontWeight: 800, color: isCompleted ? C.green : C.text, transition: 'color 0.3s' }}>
              AI CEO Agent
            </div>
            <div style={{ fontSize: '11px', color: isRunning ? color : (isCompleted ? C.green : C.indigo), fontWeight: 600, marginTop: '1px', transition: 'color 0.3s' }}>
              {isRunning ? '🔄 Orchestrating...' : isCompleted ? '✓ Delegation complete' : 'Master Orchestrator'}
            </div>
          </div>
        </div>

        {/* Sub-agent list */}
        <div style={{ padding: '12px 16px 14px' }}>
          <div style={{ fontSize: '10px', fontWeight: 700, color: C.textFaint, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px' }}>
            Sub-Agents Managed ({agents.length})
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {agents.map((ag) => (
              <div key={ag.id} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 8px', background: `${ag.color || color}12`, border: `1px solid ${ag.color || color}25`, borderRadius: '99px' }}>
                <div style={{ width: '18px', height: '18px', borderRadius: '5px', overflow: 'hidden', flexShrink: 0, border: `1.5px solid ${ag.color || color}` }}>
                  <img src={getAgentAvatar(ag.name)} alt={ag.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <span style={{ fontSize: '10px', fontWeight: 700, color: ag.color || color }}>{ag.name}</span>
              </div>
            ))}
            {agents.length === 0 && (
              <div style={{ fontSize: '11px', color: C.textFaint, fontStyle: 'italic' }}>Add agents in the Agents tab</div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ─────────────────────────────────────────
   NODE: AGENT CARD (individual sub-agent)
───────────────────────────────────────── */
const AgentCardNode = ({ data, id, selected }) => {
  const [hov, setHov] = useState(false);
  const isRunning   = data.status === 'running';
  const isCompleted = data.status === 'completed';
  const color = data.color || C.indigo;

  return (
    <motion.div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
    >
      <motion.div
        animate={isRunning
          ? { boxShadow: [`0 0 0 3px ${color}20`, `0 0 0 12px ${color}45, 0 0 36px ${color}25`, `0 0 0 3px ${color}20`] }
          : isCompleted
          ? { boxShadow: `0 0 0 4px ${C.green}30` }
          : { boxShadow: '0 4px 16px rgba(0,0,0,0.07)' }}
        transition={isRunning ? { duration: 1, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.35 }}
        style={{
          background: isCompleted ? 'linear-gradient(135deg, rgba(34,197,94,0.04), #fff)' : C.node,
          border: `2px solid ${isCompleted ? C.green : isRunning ? color : (selected ? color : (hov ? color + '66' : C.bdr))}`,
          borderRadius: '14px', width: '178px',
          transition: 'border-color 0.3s, background 0.4s',
          overflow: 'visible', position: 'relative',
        }}
      >
        <Dot type="target" position={Position.Top}    id="top"    />
        <Dot type="source" position={Position.Bottom} id="bottom" />

        <div style={{ padding: '12px 13px' }}>
          <div style={{ display: 'flex', gap: '9px', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', overflow: 'hidden', flexShrink: 0, border: `2.5px solid ${isCompleted ? C.green : color}`, transition: 'border-color 0.3s' }}>
              <img src={getAgentAvatar(data.agentName || data.label)} alt={data.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '12px', fontWeight: 800, color: isCompleted ? C.green : C.text, transition: 'color 0.3s' }}>{data.label}</div>
              <div style={{ fontSize: '10px', color, fontWeight: 600, marginTop: '1px' }}>{data.role}</div>
            </div>
          </div>

          {/* Status row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: data.agentStatus === 'online' ? C.green : C.amber }} />
              <span style={{ fontSize: '10px', color: C.textFaint, fontWeight: 600 }}>{data.model}</span>
            </div>
            <AnimatePresence mode="wait">
              {isRunning && (
                <motion.div key="spin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
                    style={{ width: '11px', height: '11px', borderRadius: '50%', border: `2px solid ${color}30`, borderTopColor: color }} />
                </motion.div>
              )}
              {isCompleted && (
                <motion.div key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={C.green} strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ─────────────────────────────────────────
   NODE: MODEL CIRCLE
───────────────────────────────────────── */
const ModelNode = ({ data, id, selected }) => {
  const [hov, setHov] = useState(false);
  const isRunning   = data.status === 'running';
  const isCompleted = data.status === 'completed';
  const color = data.color || C.indigo;

  return (
    <motion.div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}
    >
      <motion.div
        animate={isRunning
          ? { boxShadow: [`0 0 0 3px ${color}20`, `0 0 0 10px ${color}45, 0 0 28px ${color}35`, `0 0 0 3px ${color}20`] }
          : isCompleted
          ? { boxShadow: `0 0 0 4px ${C.green}30` }
          : { boxShadow: '0 4px 14px rgba(0,0,0,0.08)' }}
        transition={isRunning ? { duration: 0.9, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.35 }}
        style={{
          width: '56px', height: '56px', borderRadius: '50%', background: C.node,
          border: `2.5px solid ${isCompleted ? C.green : isRunning ? color : (selected ? color : (hov ? color + '88' : C.bdr))}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'border-color 0.3s', position: 'relative', overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', inset: 0, background: isRunning ? `${color}08` : isCompleted ? `${C.green}08` : color + '05', borderRadius: '50%', transition: 'background 0.3s' }} />
        <Dot type="target" position={Position.Top}    id="top"    />
        <Dot type="source" position={Position.Bottom} id="bottom" />
        {SERVICE_ICONS[data.icon] ?? SERVICE_ICONS.robot}
      </motion.div>

      <div style={{ fontSize: '10px', fontWeight: 700, color: isCompleted ? C.green : C.text, textAlign: 'center', maxWidth: '85px', lineHeight: 1.3, transition: 'color 0.3s' }}>{data.label}</div>
      {data.sub && <div style={{ fontSize: '9px', color: C.textFaint, textAlign: 'center' }}>{data.sub}</div>}
    </motion.div>
  );
};

/* ─────────────────────────────────────────
   NODE: PDF RESULT (final output)
───────────────────────────────────────── */
const ResultNode = ({ data }) => {
  const isRunning   = data.status === 'running';
  const isCompleted = data.status === 'completed';

  return (
    <motion.div
      initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
    >
      <motion.div
        animate={isRunning
          ? { boxShadow: [`0 0 0 4px ${C.green}20`, `0 0 0 16px ${C.green}45, 0 0 50px ${C.green}30`, `0 0 0 4px ${C.green}20`] }
          : isCompleted
          ? { boxShadow: `0 0 0 6px ${C.green}30, 0 12px 40px rgba(34,197,94,0.25)`, scale: [1, 1.03, 1] }
          : { boxShadow: '0 6px 24px rgba(0,0,0,0.08)' }}
        transition={isRunning ? { duration: 1, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.5 }}
        style={{
          background: isCompleted
            ? 'linear-gradient(135deg, #f0fdf4, #dcfce7, #f0fdf4)'
            : isRunning ? 'linear-gradient(135deg, #f0fdf4 0%, #fff 100%)'
            : C.node,
          border: `2.5px solid ${isCompleted ? C.green : isRunning ? C.green : C.bdr}`,
          borderRadius: '18px', width: '220px',
          transition: 'border-color 0.3s, background 0.5s',
          overflow: 'hidden', position: 'relative',
        }}
      >
        <Handle type="target" position={Position.Top} id="top"
          style={{ width: '10px', height: '10px', background: '#fff', border: `2px solid ${C.bdr}`, borderRadius: '50%' }}
        />

        <div style={{ padding: '22px 18px', textAlign: 'center' }}>
          {/* Animated icon */}
          <motion.div
            animate={isRunning ? { rotate: [0, -6, 6, 0], scale: [1, 1.1, 1] } : isCompleted ? { scale: [1, 1.18, 1], y: [0, -4, 0] } : {}}
            transition={{ duration: isRunning ? 0.7 : 0.5, repeat: isRunning ? Infinity : (isCompleted ? 2 : 0) }}
            style={{ fontSize: '44px', display: 'block', lineHeight: 1, marginBottom: '10px' }}
          >
            {isCompleted ? '📋' : isRunning ? '⚙️' : '📄'}
          </motion.div>

          <AnimatePresence mode="wait">
            {isCompleted ? (
              <motion.div key="done" initial={{ opacity: 0, y: 10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#16a34a', marginBottom: '5px' }}>✓ Report Generated!</div>
                <div style={{ fontSize: '12px', color: '#22c55e', fontWeight: 700, marginBottom: '4px' }}>AI_Workflow_Report.pdf</div>
                <div style={{ fontSize: '10px', color: '#4ade80', fontWeight: 600 }}>Compiled by {(data.agentCount || 0)} agents · Ready to download</div>
                {/* Sparkles */}
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }} transition={{ delay: 0.3, duration: 1.5, repeat: 2 }}
                  style={{ marginTop: '8px', fontSize: '16px' }}
                >
                  ✨🎉✨
                </motion.div>
              </motion.div>
            ) : isRunning ? (
              <motion.div key="running" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#16a34a', marginBottom: '8px' }}>Compiling report...</div>
                <div style={{ height: '5px', background: '#dcfce7', borderRadius: '99px', overflow: 'hidden' }}>
                  <motion.div animate={{ width: ['0%', '92%'] }} transition={{ duration: 1.8, ease: 'easeOut' }}
                    style={{ height: '100%', background: `linear-gradient(90deg, ${C.green}, #4ade80)`, borderRadius: '99px' }} />
                </div>
                <div style={{ fontSize: '10px', color: '#86efac', fontWeight: 600, marginTop: '5px' }}>Aggregating agent outputs...</div>
              </motion.div>
            ) : (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: C.text, marginBottom: '4px' }}>PDF Report Output</div>
                <div style={{ fontSize: '11px', color: C.textFaint }}>Compiled from all sub-agents</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ─────────────────────────────────────────
   NODE TYPE MAP
───────────────────────────────────────── */
const nodeTypes = {
  wf_trigger: TriggerNode,
  wf_ceo:     CEONode,
  wf_agent:   AgentCardNode,
  wf_model:   ModelNode,
  wf_result:  ResultNode,
};
const edgeTypes = { n8n: N8NEdge };

/* ─────────────────────────────────────────
   GRAPH BUILDER
───────────────────────────────────────── */
const buildGraph = (agents) => {
  const N = Math.max(agents.length, 1);

  // CEO center
  const CEO_CX   = 460;     // CEO card is 300px wide → left edge = 310
  const CEO_X    = CEO_CX - 150;
  const CEO_Y    = 90;

  // Trigger left of CEO
  const TRIG_X   = CEO_X - 160;
  const TRIG_Y   = CEO_Y + 60;

  // Agents row
  const SPACING  = 210;
  const AG_W     = 178;     // agent card width
  const AG_Y     = 330;
  const totalW   = (N - 1) * SPACING;
  const agStartX = CEO_CX - totalW / 2 - AG_W / 2;

  // Models row
  const MO_Y = AG_Y + 200;

  // PDF result
  const PDF_X = CEO_CX - 110;
  const PDF_Y = MO_Y + 200;

  const nodes = [
    /* Trigger */
    {
      id: 'trigger',
      type: 'wf_trigger',
      position: { x: TRIG_X, y: TRIG_Y },
      data: { label: "Form Submitted", sub: 'Workflow Start' },
    },
    /* AI CEO */
    {
      id: 'ceo',
      type: 'wf_ceo',
      position: { x: CEO_X, y: CEO_Y },
      data: { label: 'AI CEO Agent', agents },
    },
    /* Agent cards */
    ...agents.map((ag, i) => ({
      id: `agent-${ag.id}`,
      type: 'wf_agent',
      position: { x: agStartX + i * SPACING, y: AG_Y },
      data: {
        label: ag.name, agentName: ag.name,
        role: ag.role, model: ag.model,
        color: ag.color, agentStatus: ag.status,
        tasksCompleted: ag.tasksCompleted,
      },
    })),
    /* Model circles */
    ...agents.map((ag, i) => {
      const meta = modelMeta(ag.model);
      return {
        id: `model-${ag.id}`,
        type: 'wf_model',
        position: { x: agStartX + i * SPACING + AG_W / 2 - 28, y: MO_Y },
        data: { label: meta.label, sub: 'AI Engine', icon: meta.icon, color: meta.color },
      };
    }),
    /* PDF result */
    {
      id: 'pdf',
      type: 'wf_result',
      position: { x: PDF_X, y: PDF_Y },
      data: { label: 'PDF Report', agentCount: agents.length },
    },
  ];

  const edges = [
    /* Trigger → CEO */
    { id: 'e-tr-ceo', source: 'trigger', sourceHandle: 'right', target: 'ceo', targetHandle: 'left', ...mkEdge('#94a3b8') },
    /* CEO → each agent */
    ...agents.map((ag) => ({
      id: `e-ceo-${ag.id}`,
      source: 'ceo', sourceHandle: 'bottom',
      target: `agent-${ag.id}`, targetHandle: 'top',
      ...mkEdge(ag.color || C.indigo),
    })),
    /* Agent → model */
    ...agents.map((ag) => ({
      id: `e-ag-mo-${ag.id}`,
      source: `agent-${ag.id}`, sourceHandle: 'bottom',
      target: `model-${ag.id}`, targetHandle: 'top',
      ...mkDash(ag.color || C.indigo, 'AI Model'),
    })),
    /* Model → PDF */
    ...agents.map((ag) => ({
      id: `e-mo-pdf-${ag.id}`,
      source: `model-${ag.id}`, sourceHandle: 'bottom',
      target: 'pdf', targetHandle: 'top',
      ...mkDash(modelMeta(ag.model).color, 'Output'),
    })),
  ];

  return { nodes, edges };
};

/* ─────────────────────────────────────────
   EXECUTION BATCHES
───────────────────────────────────────── */
const makeBatches = (agents) => [
  ['trigger'],
  ['ceo'],
  agents.map((ag) => `agent-${ag.id}`),
  agents.map((ag) => `model-${ag.id}`),
  ['pdf'],
];

/* ─────────────────────────────────────────
   PENDING WORKFLOWS
───────────────────────────────────────── */
const PENDING = [
  { name: 'Daily Invoice Processing',  time: 'In 10 mins', type: 'Finance' },
  { name: 'Weekly Metric Aggregation', time: 'In 2 hrs',   type: 'Data'    },
  { name: 'Employee Onboarding Sync',  time: 'In 5 hrs',   type: 'HR'      },
];
const STUDIO_CHAT = [
  { type: 'log',     text: "Loading agents from Agents tab..." },
  { type: 'log',     text: "Building hierarchy: AI CEO → Sub-Agents" },
  { type: 'thought', text: "Each agent is paired with its native AI engine. All outputs converge into a single PDF report." },
  { type: 'log',     text: "Workflow ready. Press Run Workflow to execute." },
];

/* ─────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────── */
const Workflows = ({ agents = [], setAgents }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [leftTab,         setLeftTab]         = useState('chat');
  const [isLeftOpen,      setIsLeftOpen]      = useState(false);
  const [isRightOpen,     setIsRightOpen]     = useState(true);
  const [processType,     setProcessType]     = useState('Hierarchy');
  const [showDrop,        setShowDrop]        = useState(false);
  const [executionStep,   setExecutionStep]   = useState(-1);
  const [execDone,        setExecDone]        = useState(false);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  /* Build / rebuild graph whenever agents change (not during run) */
  useEffect(() => {
    if (executionStep !== -1) return;
    const { nodes: n, edges: e } = buildGraph(agents);
    setNodes(n);
    setEdges(e);
    setExecDone(false);
  }, [agents]);

  /* Auto-run from dashboard */
  useEffect(() => {
    if (location.state?.autoRun) setTimeout(() => handleRun(), 600);
  }, [location.state]);

  /* ── EXECUTION ANIMATION ── */
  const batches = useMemo(() => makeBatches(agents), [agents]);

  useEffect(() => {
    if (executionStep === -1) return;

    const prevCompleted = batches.slice(0, executionStep).flat();
    const currRunning   = batches[executionStep];

    if (!currRunning) {
      // All done
      setExecDone(true);
      setTimeout(() => setExecutionStep(-1), 3500);
      return;
    }

    /* Update node statuses */
    setNodes((ns) => ns.map((n) => {
      if (prevCompleted.includes(n.id)) return { ...n, data: { ...n.data, status: 'completed' } };
      if (currRunning.includes(n.id))   return { ...n, data: { ...n.data, status: 'running'   } };
      return n;
    }));

    /* Update edge colors: completed source → green + animated */
    setEdges((es) => es.map((e) => {
      if (prevCompleted.includes(e.source)) {
        return { ...e, animated: true, style: { ...e.style, stroke: C.green }, markerEnd: { ...e.markerEnd, color: C.green } };
      }
      if (currRunning.includes(e.source)) {
        return { ...e, animated: true };
      }
      return e;
    }));

    const delay = executionStep === batches.length - 1 ? 2200 : 1700;
    const t = setTimeout(() => setExecutionStep((p) => p + 1), delay);
    return () => clearTimeout(t);
  }, [executionStep, batches, setNodes, setEdges]);

  const handleRun = () => {
    setExecDone(false);
    // Reset all statuses first
    const { nodes: n, edges: e } = buildGraph(agents);
    setNodes(n);
    setEdges(e);
    setTimeout(() => setExecutionStep(0), 80);
    setIsRightOpen(true);
  };

  const onConnect = useCallback((params) => {
    setEdges((es) => addEdge({ ...params, ...mkEdge('#94a3b8'), id: `e-${Date.now()}` }, es));
  }, [setEdges]);

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify({ nodes, edges }, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'neuroloom_workflow.json'; a.click();
    URL.revokeObjectURL(url);
  };

  /* Helpers */
  const completedCount = batches.slice(0, executionStep).flat().length;
  const totalNodes     = batches.flat().length;
  const progress       = totalNodes > 0 ? Math.round((completedCount / totalNodes) * 100) : 0;

  /* ─── RENDER ─── */
  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 62px)', width: '100%', overflow: 'hidden', fontFamily: 'Inter, sans-serif', background: C.canvas }}>

      {/* ══ LEFT SIDEBAR ══ */}
      <AnimatePresence>
        {isLeftOpen && (
          <motion.div initial={{ width: 0, opacity: 0 }} animate={{ width: 340, opacity: 1 }} exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            style={{ background: '#fff', borderRight: `1px solid ${C.bdr}`, display: 'flex', flexDirection: 'column', zIndex: 10, overflow: 'hidden', flexShrink: 0, boxShadow: '4px 0 16px rgba(0,0,0,0.04)' }}>
            <div style={{ width: 340, height: '100%', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', borderBottom: `1px solid ${C.bdr}` }}>
                {['chat', 'pending'].map((t) => (
                  <button key={t} onClick={() => setLeftTab(t)} style={{ flex: 1, padding: '13px', fontSize: '12px', fontWeight: 600, border: 'none', background: 'none', color: leftTab === t ? C.indigo : C.textFaint, borderBottom: leftTab === t ? `2px solid ${C.indigo}` : '2px solid transparent', cursor: 'pointer' }}>
                    {t === 'chat' ? 'Studio Chat' : 'Pending'}
                  </button>
                ))}
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
                {leftTab === 'chat' && STUDIO_CHAT.map((m, i) => (
                  <div key={i} style={{ marginBottom: '12px' }}>
                    {m.type === 'log'
                      ? <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={C.green} strokeWidth="3" style={{ flexShrink: 0, marginTop: '2px' }}><polyline points="20 6 9 17 4 12"/></svg>
                          <span style={{ fontSize: '12px', color: C.textDim }}>{m.text}</span>
                        </div>
                      : <div style={{ background: 'rgba(99,102,241,0.05)', border: `1px solid rgba(99,102,241,0.15)`, padding: '10px 14px', borderRadius: '10px' }}>
                          <div style={{ fontSize: '10px', fontWeight: 700, color: C.indigo, marginBottom: '4px' }}>AI Thought</div>
                          <div style={{ fontSize: '12px', color: C.textDim, lineHeight: 1.5 }}>{m.text}</div>
                        </div>
                    }
                  </div>
                ))}
                {leftTab === 'pending' && PENDING.map((wf, i) => (
                  <div key={i} style={{ padding: '12px 14px', marginBottom: '10px', background: '#f8fafc', border: `1px solid ${C.bdr}`, borderRadius: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: C.text }}>{wf.name}</span>
                      <span style={{ fontSize: '10px', padding: '2px 7px', borderRadius: '99px', background: 'rgba(99,102,241,0.08)', color: C.indigo, fontWeight: 700 }}>{wf.type}</span>
                    </div>
                    <span style={{ fontSize: '11px', color: C.indigo }}>{wf.time}</span>
                  </div>
                ))}
              </div>
              <div style={{ padding: '14px 16px', borderTop: `1px solid ${C.bdr}` }}>
                <div style={{ background: '#f8fafc', border: `1px solid ${C.bdr}`, borderRadius: '10px', padding: '9px 12px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <textarea placeholder="Ask, build, or direct the AI..." rows={1}
                    style={{ flex: 1, border: 'none', fontSize: '13px', outline: 'none', resize: 'none', background: 'transparent', color: C.text, fontFamily: 'Inter, sans-serif' }} />
                  <button style={{ background: C.indigo, color: '#fff', border: 'none', padding: '5px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>↑</button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══ CENTER CANVAS ══ */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>

        {/* Toggles */}
        <button onClick={() => setIsLeftOpen(!isLeftOpen)}
          style={{ position: 'absolute', top: '50%', left: 0, zIndex: 20, transform: 'translateY(-50%)', background: '#fff', border: `1px solid ${C.bdr}`, borderLeft: 'none', padding: '14px 4px', borderRadius: '0 8px 8px 0', cursor: 'pointer', boxShadow: '3px 0 8px rgba(0,0,0,0.05)' }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={C.textFaint} strokeWidth="2" style={{ transform: isLeftOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}><polyline points="9 18 15 12 9 6"/></svg>
        </button>
        <button onClick={() => setIsRightOpen(!isRightOpen)}
          style={{ position: 'absolute', top: '50%', right: 0, zIndex: 20, transform: 'translateY(-50%)', background: '#fff', border: `1px solid ${C.bdr}`, borderRight: 'none', padding: '14px 4px', borderRadius: '8px 0 0 8px', cursor: 'pointer', boxShadow: '-3px 0 8px rgba(0,0,0,0.05)' }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={C.textFaint} strokeWidth="2" style={{ transform: isRightOpen ? 'none' : 'rotate(180deg)', transition: 'transform 0.2s' }}><polyline points="9 18 15 12 9 6"/></svg>
        </button>

        {/* ── TOP TOOLBAR ── */}
        <div style={{ position: 'absolute', top: '12px', left: '28px', right: '28px', display: 'flex', justifyContent: 'space-between', zIndex: 10, pointerEvents: 'none' }}>
          <div style={{ display: 'flex', gap: '8px', pointerEvents: 'auto' }}>
            <div style={{ background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(12px)', border: `1px solid ${C.bdr}`, borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
              <button style={{ padding: '7px 18px', fontSize: '12px', fontWeight: 700, color: C.indigo, border: 'none', background: 'transparent', cursor: 'pointer' }}>Canvas</button>
            </div>
            {/* Orchestration */}
            <div style={{ position: 'relative' }}>
              <button onClick={() => setShowDrop(!showDrop)}
                style={{ background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(12px)', border: `1px solid ${C.bdr}`, borderRadius: '10px', padding: '7px 14px', fontSize: '12px', fontWeight: 600, color: C.text, display: 'flex', gap: '6px', alignItems: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                Orchestration: {processType}
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={C.textFaint} strokeWidth="2.5" style={{ transform: showDrop ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              <AnimatePresence>
                {showDrop && (
                  <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                    style={{ position: 'absolute', top: 'calc(100% + 6px)', left: 0, background: '#fff', border: `1px solid ${C.bdr}`, borderRadius: '10px', boxShadow: '0 12px 32px rgba(0,0,0,0.1)', overflow: 'hidden', width: '200px', zIndex: 100 }}>
                    {['Hierarchy', 'Chaining', 'Parallel', 'Routing', 'Looping'].map((opt, i) => (
                      <button key={opt} onClick={() => { setProcessType(opt); setShowDrop(false); }}
                        style={{ width: '100%', padding: '10px 14px', textAlign: 'left', border: 'none', borderTop: i > 0 ? `1px solid ${C.bdr}` : 'none', background: processType === opt ? 'rgba(99,102,241,0.06)' : 'transparent', cursor: 'pointer', fontSize: '12px', fontWeight: 600, color: processType === opt ? C.indigo : C.text }}>
                        {opt}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', pointerEvents: 'auto', alignItems: 'center' }}>
            {/* Progress bar during execution */}
            <AnimatePresence>
              {executionStep !== -1 && (
                <motion.div initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 160 }} exit={{ opacity: 0, width: 0 }}
                  style={{ background: 'rgba(255,255,255,0.92)', border: `1px solid ${C.bdr}`, borderRadius: '10px', padding: '6px 14px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: C.indigo, marginBottom: '4px' }}>
                    Running {progress}%
                  </div>
                  <div style={{ height: '4px', background: '#e2e8f0', borderRadius: '99px', overflow: 'hidden' }}>
                    <motion.div animate={{ width: `${progress}%` }} transition={{ duration: 0.4 }}
                      style={{ height: '100%', background: `linear-gradient(90deg, ${C.indigo}, ${C.green})`, borderRadius: '99px' }} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {[
              { label: 'API Keys',  onClick: () => navigate('/settings') },
              { label: 'Download',  onClick: handleDownload },
            ].map((btn) => (
              <button key={btn.label} onClick={btn.onClick}
                style={{ background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(12px)', border: `1px solid ${C.bdr}`, borderRadius: '10px', padding: '7px 14px', fontSize: '12px', fontWeight: 600, color: C.textDim, display: 'flex', gap: '6px', alignItems: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                {btn.label}
              </button>
            ))}

            <button onClick={handleRun} disabled={executionStep !== -1}
              style={{ background: executionStep !== -1 ? 'linear-gradient(135deg, #22c55e, #16a34a)' : `linear-gradient(135deg, ${C.indigo}, ${C.purple})`, border: 'none', borderRadius: '10px', padding: '7px 20px', fontSize: '12px', fontWeight: 700, color: '#fff', display: 'flex', gap: '6px', alignItems: 'center', cursor: executionStep !== -1 ? 'not-allowed' : 'pointer', boxShadow: `0 4px 14px ${executionStep !== -1 ? 'rgba(34,197,94,0.4)' : 'rgba(99,102,241,0.35)'}`, transition: 'all 0.3s' }}>
              {executionStep !== -1 ? (
                <>
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                    style={{ width: '12px', height: '12px', borderRadius: '50%', border: '2.5px solid rgba(255,255,255,0.3)', borderTopColor: '#fff' }} />
                  Executing...
                </>
              ) : (
                <>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                  Run Workflow
                </>
              )}
            </button>
          </div>
        </div>

        {/* ── REACT FLOW ── */}
        <ReactFlow
          nodes={nodes} edges={edges}
          onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect}
          nodeTypes={nodeTypes} edgeTypes={edgeTypes}
          fitView fitViewOptions={{ padding: 0.2 }}
          minZoom={0.15} maxZoom={2}
          attributionPosition="bottom-right"
          style={{ background: C.canvas }}
        >
          <Background color={C.dot} gap={26} size={1.5} variant={BackgroundVariant.Dots} />
          <Controls style={{ left: 20, bottom: 20 }} showInteractive={false} />
        </ReactFlow>

        {/* Success confetti overlay */}
        <AnimatePresence>
          {execDone && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'none', display: 'flex', justifyContent: 'center', paddingTop: '70px', zIndex: 20 }}
            >
              <motion.div
                initial={{ opacity: 0, y: -20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                style={{ background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', border: `2px solid ${C.green}`, borderRadius: '16px', padding: '14px 24px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 8px 32px rgba(34,197,94,0.25)' }}
              >
                <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 0.5, delay: 0.2 }} style={{ fontSize: '24px' }}>🎉</motion.div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#16a34a' }}>Workflow Complete!</div>
                  <div style={{ fontSize: '12px', color: '#22c55e' }}>PDF report generated by {agents.length} AI agents</div>
                </div>
                <motion.div animate={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 0.5, delay: 0.4 }} style={{ fontSize: '24px' }}>✨</motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ══ RIGHT SIDEBAR: Agent Roster ══ */}
      <AnimatePresence>
        {isRightOpen && (
          <motion.div initial={{ width: 0, opacity: 0 }} animate={{ width: 300, opacity: 1 }} exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            style={{ background: '#fff', borderLeft: `1px solid ${C.bdr}`, display: 'flex', flexDirection: 'column', zIndex: 10, overflow: 'hidden', flexShrink: 0, boxShadow: '-4px 0 16px rgba(0,0,0,0.04)' }}>
            <div style={{ width: 300, height: '100%', display: 'flex', flexDirection: 'column' }}>

              {/* Header */}
              <div style={{ padding: '15px 18px', borderBottom: `1px solid ${C.bdr}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: C.text }}>Agent Roster</div>
                  <div style={{ fontSize: '10px', color: C.textFaint, marginTop: '1px' }}>Live from Agents tab</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', padding: '3px 8px', borderRadius: '99px' }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: C.green }} />
                  <span style={{ fontSize: '9px', color: C.green, fontWeight: 700 }}>LIVE</span>
                </div>
              </div>

              {/* CEO summary */}
              <div style={{ margin: '12px 14px 0', padding: '12px 14px', background: 'linear-gradient(135deg, rgba(99,102,241,0.06), rgba(168,85,247,0.05))', border: `1.5px solid rgba(99,102,241,0.18)`, borderRadius: '12px' }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '6px' }}>
                  <div style={{ width: '34px', height: '34px', borderRadius: '9px', background: `linear-gradient(135deg, ${C.indigo}, ${C.purple})`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '16px' }}>👑</div>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: C.text }}>AI CEO</div>
                    <div style={{ fontSize: '10px', color: C.indigo, fontWeight: 600 }}>Master Orchestrator</div>
                  </div>
                </div>
                <div style={{ fontSize: '11px', color: C.textDim, lineHeight: 1.5 }}>
                  Manages {agents.length} agent{agents.length !== 1 ? 's' : ''} · Hierarchy pattern
                </div>
                {/* Execution progress */}
                {executionStep !== -1 && (
                  <div style={{ marginTop: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontSize: '10px', color: C.indigo, fontWeight: 700 }}>Running...</span>
                      <span style={{ fontSize: '10px', color: C.indigo, fontWeight: 700 }}>{progress}%</span>
                    </div>
                    <div style={{ height: '3px', background: 'rgba(99,102,241,0.12)', borderRadius: '99px', overflow: 'hidden' }}>
                      <motion.div animate={{ width: `${progress}%` }} transition={{ duration: 0.4 }}
                        style={{ height: '100%', background: `linear-gradient(90deg, ${C.indigo}, ${C.green})`, borderRadius: '99px' }} />
                    </div>
                  </div>
                )}
                {execDone && (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                    style={{ marginTop: '8px', fontSize: '11px', color: C.green, fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={C.green} strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                    All agents completed!
                  </motion.div>
                )}
              </div>

              {/* Agent list */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '10px 14px 14px' }}>
                <div style={{ fontSize: '9px', fontWeight: 700, color: C.textFaint, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px' }}>
                  Sub-Agents
                </div>

                {agents.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '20px 12px' }}>
                    <div style={{ fontSize: '26px', marginBottom: '8px' }}>🤖</div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: C.text, marginBottom: '4px' }}>No agents yet</div>
                    <div style={{ fontSize: '11px', color: C.textFaint, marginBottom: '12px' }}>Add agents in the Agents tab</div>
                    <button onClick={() => navigate('/agents')}
                      style={{ background: C.indigo, color: '#fff', border: 'none', padding: '7px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                      Go to Agents →
                    </button>
                  </div>
                )}

                {agents.map((ag, i) => {
                  const batchIdx  = 2; // agents are batch index 2
                  const isActive  = executionStep === batchIdx;
                  const isDone    = executionStep > batchIdx || execDone;
                  const meta      = modelMeta(ag.model);

                  return (
                    <motion.div key={ag.id}
                      initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                      style={{ background: isActive ? `${ag.color}08` : '#fff', border: `1.5px solid ${isDone ? C.green : isActive ? ag.color : C.bdr}`, borderRadius: '12px', padding: '11px 13px', marginBottom: '8px', transition: 'all 0.3s', boxShadow: isActive ? `0 0 0 3px ${ag.color}15` : '0 2px 8px rgba(0,0,0,0.04)' }}>
                      <div style={{ display: 'flex', gap: '9px', alignItems: 'center', marginBottom: '7px' }}>
                        <div style={{ width: '34px', height: '34px', borderRadius: '9px', overflow: 'hidden', flexShrink: 0, border: `2px solid ${isDone ? C.green : ag.color}`, transition: 'border-color 0.3s' }}>
                          <img src={getAgentAvatar(ag.name)} alt={ag.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '12px', fontWeight: 800, color: isDone ? C.green : C.text, transition: 'color 0.3s' }}>{ag.name}</div>
                          <div style={{ fontSize: '10px', color: ag.color, fontWeight: 600, marginTop: '1px' }}>{ag.role}</div>
                        </div>
                        <div style={{ flexShrink: 0 }}>
                          {isActive && <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }} style={{ width: '13px', height: '13px', borderRadius: '50%', border: `2px solid ${ag.color}30`, borderTopColor: ag.color }} />}
                          {isDone && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400 }}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={C.green} strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg></motion.div>}
                          {!isActive && !isDone && <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: ag.status === 'online' ? C.green : C.amber }} />}
                        </div>
                      </div>

                      {/* Stats */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px', marginBottom: '6px' }}>
                        {[
                          { label: 'MODEL', val: ag.model },
                          { label: 'TASKS', val: ag.tasksCompleted ?? 0 },
                        ].map((s) => (
                          <div key={s.label} style={{ background: '#f8fafc', borderRadius: '6px', padding: '5px 8px' }}>
                            <div style={{ fontSize: '9px', color: C.textFaint, fontWeight: 700 }}>{s.label}</div>
                            <div style={{ fontSize: '11px', fontWeight: 700, color: C.text, marginTop: '1px' }}>{s.val}</div>
                          </div>
                        ))}
                      </div>

                      {/* AI Engine */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 8px', background: `${meta.color}10`, borderRadius: '7px' }}>
                        <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: meta.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
                          {SERVICE_ICONS[meta.icon]}
                        </div>
                        <span style={{ fontSize: '10px', fontWeight: 600, color: meta.color }}>{meta.label}</span>
                        {isDone && <span style={{ fontSize: '10px', color: C.green, fontWeight: 700, marginLeft: 'auto' }}>✓ Done</span>}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Manage link */}
              <div style={{ padding: '10px 14px', borderTop: `1px solid ${C.bdr}` }}>
                <button onClick={() => navigate('/agents')}
                  style={{ width: '100%', background: '#f8fafc', border: `1px solid ${C.bdr}`, borderRadius: '10px', padding: '9px', fontSize: '12px', fontWeight: 600, color: C.indigo, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                  Manage Agents
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Workflows;
