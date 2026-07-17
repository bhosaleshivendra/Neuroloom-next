import { motion } from 'framer-motion';
import { getAgentAvatar } from './avatarHelper';

const prebuiltAgents = [
  { id: 'aria',  name: 'Aria',  avatar: 'AR', role: 'Research Analyst',    department: 'Research',   model: 'GPT-4o',     color: '#6366f1', status: 'online', tasksCompleted: 142, skills: ['Research', 'Analysis', 'Reporting'],       description: 'Conducts deep research and generates reports.' },
  { id: 'alexa', name: 'Alexa', avatar: 'AL', role: 'HR Assistant',         department: 'HR',         model: 'Claude 3.5', color: '#a78bfa', status: 'online', tasksCompleted: 89,  skills: ['Recruiting', 'Onboarding', 'Compliance'],  description: 'Manages HR workflows and onboarding.' },
  { id: 'nova',  name: 'Nova',  avatar: 'NV', role: 'Marketing Strategist', department: 'Marketing',  model: 'GPT-4o',     color: '#f59e0b', status: 'idle',   tasksCompleted: 217, skills: ['Copywriting', 'Strategy', 'SEO'],          description: 'Creates campaigns and tracks KPIs.' },
  { id: 'leon',  name: 'Leon',  avatar: 'LN', role: 'Financial Analyst',    department: 'Finance',    model: 'Gemini 1.5', color: '#10b981', status: 'online', tasksCompleted: 63,  skills: ['Finance', 'Forecasting', 'Data'],          description: 'Analyzes data and prepares financial reports.' },
  { id: 'rex',   name: 'Rex',   avatar: 'RX', role: 'Legal Advisor',        department: 'Legal',      model: 'Claude 3.5', color: '#ef4444', status: 'idle',   tasksCompleted: 31,  skills: ['Contracts', 'Compliance', 'Risk'],         description: 'Reviews contracts and ensures compliance.' },
  { id: 'sage',  name: 'Sage',  avatar: 'SG', role: 'Customer Support',     department: 'Support',    model: 'GPT-4o',     color: '#06b6d4', status: 'online', tasksCompleted: 504, skills: ['Support', 'CRM', 'Ticketing'],             description: 'Handles customer queries and ticket resolution.' },
];

const HireModal = ({ agents, onHire, onClose }) => {
  const available = prebuiltAgents.filter(p => !agents.find(a => a.id === p.id || a.name === p.name));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.7)',
        backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '24px',
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        style={{
          background: '#0f0f12',
          border: '1px solid var(--border)',
          borderRadius: '18px',
          padding: '28px',
          width: '100%',
          maxWidth: '560px',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <div>
            <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)' }}>Hire an Agent</div>
            <div style={{ fontSize: '12px', color: 'var(--text-2)', marginTop: '2px' }}>Add an AI agent to your workforce</div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-1)', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        {/* Agent list */}
        {available.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-2)' }}>All available agents are already hired.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '400px', overflowY: 'auto' }}>
            {available.map(agent => (
              <div
                key={agent.id}
                style={{
                  display: 'flex', alignItems: 'center', gap: '14px',
                  padding: '14px',
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = `${agent.color}40`; e.currentTarget.style.background = 'var(--surface-1)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface)'; }}
              >
                <div style={{
                  width: '42px', height: '42px', borderRadius: '11px',
                  background: `${agent.color}20`, border: `1px solid ${agent.color}35`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                  overflow: 'hidden'
                }}>
                  <img 
                    src={getAgentAvatar(agent.name)} 
                    alt={agent.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>{agent.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-2)' }}>{agent.role} · {agent.model}</div>
                </div>
                <button
                  className="btn btn-primary"
                  style={{ padding: '6px 16px', fontSize: '12px', flexShrink: 0 }}
                  onClick={() => onHire({ ...agent, id: Date.now() })}
                >
                  Hire
                </button>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default HireModal;
