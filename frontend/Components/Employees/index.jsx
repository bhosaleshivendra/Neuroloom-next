import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { logos } from '../sharedLogos';
import { getAgentAvatar } from './avatarHelper';

const modelColors = {
  'GPT-4o':     { color: 'var(--green)', bg: 'rgba(16,185,129,0.08)',  border: 'rgba(16,185,129,0.15)' },
  'Claude 3.5': { color: '#d97706',      bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.15)' },
  'Gemini 1.5': { color: 'var(--blue)',  bg: 'rgba(79,70,229,0.08)',   border: 'rgba(79,70,229,0.15)' },
  'Llama 3':    { color: 'var(--purple)',bg: 'rgba(147,51,234,0.08)',  border: 'rgba(147,51,234,0.15)' },
  'Custom':     { color: '#06b6d4',      bg: 'rgba(6,182,212,0.08)',   border: 'rgba(6,182,212,0.15)' },
};

const pluginOptions = [
  { id: 'docs', name: 'Google Docs' },
  { id: 'drive', name: 'Google Drive' },
  { id: 'github', name: 'GitHub' },
  { id: 'sheets', name: 'Google Sheets' },
  { id: 'slides', name: 'Google Slides' },
  { id: 'linear', name: 'Linear' },
  { id: 'teams', name: 'Microsoft Teams' },
  { id: 'notion', name: 'Notion' },
  { id: 'slack', name: 'Slack' },
  { id: 'jira', name: 'Jira' },
  { id: 'analytics', name: 'Data Analytics' },
  { id: 'clickup', name: 'ClickUp' },
  { id: 'dropbox', name: 'Dropbox' },
  { id: 'asana', name: 'Asana' },
];

const AgentCard = ({ agent, onEdit, index }) => {
  const color = agent.color || 'var(--blue)';
  const mc    = modelColors[agent.model] || modelColors['GPT-4o'];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="glass-card" 
      style={{ 
        padding: '24px',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex', flexDirection: 'column', gap: '20px'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {/* Avatar */}
        <div style={{
          width: '60px', height: '60px', borderRadius: '16px',
          background: `linear-gradient(135deg, ${color}15, ${color}05)`,
          border: `1px solid ${color}25`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
          boxShadow: `0 4px 12px ${color}15`,
          overflow: 'hidden'
        }}>
          <img 
            src={getAgentAvatar(agent.name)} 
            alt={agent.name} 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
          />
        </div>

        {/* Core Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', fontFamily: 'monospace', fontWeight: 600, color: 'var(--text-3)', letterSpacing: '1px' }}>
              #AG-{agent.id.padStart(3, '0')}
            </span>
            <span style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.3px' }}>{agent.name}</span>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0,
              background: agent.status === 'online' ? 'var(--green)' : 'var(--text-3)',
              animation: agent.status === 'online' ? 'pulseDot 2.5s infinite' : 'none',
              marginLeft: '4px'
            }} />
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-1)', marginBottom: '12px', fontWeight: 500 }}>
            {agent.role}
            {agent.project && (
              <span style={{ color: 'var(--text-3)', marginLeft: '8px', fontWeight: 400 }}>
                • working on <span style={{ color: 'var(--blue)', fontWeight: 600 }}>{agent.project}</span>
              </span>
            )}
          </div>
          
          {/* Badges */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{
              fontSize: '11px', fontWeight: 600, padding: '4px 10px', borderRadius: '99px',
              background: mc.bg, color: mc.color, border: `1px solid ${mc.border}`,
            }}>⚡ {agent.model}</span>
            <span className="badge badge-gray">{agent.tasksCompleted} tasks done</span>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '8px', flexShrink: 0, alignItems: 'center' }}>
          <button className="btn btn-outline" style={{ padding: '8px 20px', fontSize: '13px', borderRadius: '10px' }} onClick={() => onEdit(agent)}>
            Configure
          </button>
        </div>
      </div>

      {/* Expanded Details visible on load */}
      <div style={{ display: 'flex', gap: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-2)' }}>
        
        {/* Sub Agents */}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>Sub-Agents Directed</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {agent.subAgents && agent.subAgents.length > 0 ? agent.subAgents.map((sub, i) => (
              <div key={i} style={{ 
                fontSize: '12px', fontWeight: 500, color: 'var(--text-2)', background: 'var(--bg-2)', 
                border: '1px solid var(--border)', padding: '4px 10px', borderRadius: '6px',
                display: 'flex', alignItems: 'center', gap: '6px'
              }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
                {sub}
              </div>
            )) : <span style={{ fontSize: '13px', color: 'var(--text-3)' }}>No sub-agents</span>}
          </div>
        </div>

        {/* Installed Plugins */}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>Active Plugins</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {agent.plugins && agent.plugins.length > 0 ? agent.plugins.map((slug, i) => {
              const pluginLogo = logos[slug];
              if (!pluginLogo) return null;
              return (
                <div key={i} title={slug} style={{
                  width: '28px', height: '28px', borderRadius: '6px', background: '#fff',
                  border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: 'var(--shadow-sm)'
                }}>
                  {pluginLogo}
                </div>
              );
            }) : <span style={{ fontSize: '13px', color: 'var(--text-3)' }}>No plugins installed</span>}
          </div>
        </div>

        {/* Memory & Context */}
        <div style={{ flex: 1.5 }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>Memory & Context</div>
          <div style={{ fontSize: '12px', color: 'var(--text-2)', background: 'var(--bg-2)', border: '1px solid var(--border)', padding: '10px 14px', borderRadius: '8px', lineHeight: 1.5, maxHeight: '60px', overflowY: 'auto' }}>
            {agent.memory || "Context: Loaded company guidelines and Q3 historical data. Retains memory of last 5 workflow executions."}
          </div>
        </div>

      </div>

    </motion.div>
  );
};

// Agent Configuration Full Page View
const AgentConfiguration = ({ agent, onSave, onCancel }) => {
  const [formData, setFormData] = useState(agent || {
    name: '', role: '', goal: '', backstory: '', model: 'GPT-4o', project: '', subAgents: [], plugins: []
  });

  const togglePlugin = (slug) => {
    setFormData(prev => {
      const plugins = prev.plugins || [];
      if (plugins.includes(slug)) {
        return { ...prev, plugins: plugins.filter(p => p !== slug) };
      } else {
        return { ...prev, plugins: [...plugins, slug] };
      }
    });
  };

  return (
    <div style={{ 
      background: '#ffffff', 
      minHeight: '100%', 
      borderRadius: '16px', 
      border: '1px solid var(--border-2)',
      boxShadow: '0 10px 40px rgba(0,0,0,0.03)',
      fontFamily: 'Inter, sans-serif'
    }}>
      {/* Top Bar */}
      <div style={{ 
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
        padding: '20px 32px', borderBottom: '1px solid var(--border-2)' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ 
            width: '32px', height: '32px', background: '#1e1e1e', borderRadius: '8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center' 
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          </div>
          <span style={{ fontSize: '16px', fontWeight: 700, color: '#1e1e1e' }}>Agent Configuration</span>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={onCancel} style={{ background: 'none', border: '1px solid var(--border-2)', padding: '8px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 600, color: 'var(--text-2)', cursor: 'pointer' }}>
            ← Cancel
          </button>
          <button onClick={() => onSave(formData)} style={{ background: '#1e1e1e', color: '#fff', border: 'none', padding: '8px 20px', borderRadius: '6px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
            {agent ? 'Save Agent' : 'Create Agent'}
          </button>
        </div>
      </div>

      <div style={{ padding: '32px', display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '40px' }}>
        
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>ROLE</label>
            <input 
              type="text" 
              value={formData.role}
              onChange={e => setFormData({...formData, role: e.target.value})}
              placeholder="e.g. Market Research Analyst"
              style={{ width: '100%', padding: '12px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>PROJECT (Optional)</label>
            <input 
              type="text" 
              value={formData.project}
              onChange={e => setFormData({...formData, project: e.target.value})}
              placeholder="e.g. Core API Revamp"
              style={{ width: '100%', padding: '12px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>GOAL</label>
            <textarea 
              value={formData.goal}
              onChange={e => setFormData({...formData, goal: e.target.value})}
              placeholder="Gather and synthesize insightful data from trusted sources..."
              style={{ width: '100%', padding: '12px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', minHeight: '100px', resize: 'vertical' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>BACKSTORY</label>
            <textarea 
              value={formData.backstory}
              onChange={e => setFormData({...formData, backstory: e.target.value})}
              placeholder="You are a seasoned analyst with a deep understanding of industry trends..."
              style={{ width: '100%', padding: '12px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', minHeight: '100px', resize: 'vertical' }}
            />
          </div>

        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <label style={{ fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>CAPABILITIES</label>
              <span style={{ fontSize: '11px', color: '#3b82f6', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                Docs
              </span>
            </div>
            <div style={{ border: '1px solid #f3f4f6', borderRadius: '8px', overflow: 'hidden' }}>
              <div style={{ padding: '16px', display: 'flex', alignItems: 'center', borderBottom: '1px solid #f3f4f6', gap: '12px' }}>
                <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px', accentColor: '#1e1e1e' }} />
                <span style={{ fontSize: '14px', color: '#1e1e1e' }}>Reasoning</span>
                <span style={{ fontSize: '12px', color: '#9ca3af', marginLeft: 'auto' }}>Max attempts</span>
                <input type="text" defaultValue="∞" style={{ width: '40px', padding: '4px', textAlign: 'center', border: '1px solid #d1d5db', borderRadius: '4px', fontSize: '14px' }} />
              </div>
              <div style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px', accentColor: '#1e1e1e' }} />
                <span style={{ fontSize: '14px', color: '#1e1e1e' }}>Memory</span>
                <span style={{ fontSize: '12px', color: '#9ca3af', marginLeft: 'auto' }}>Retains context from previous interactions</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Plugins Section */}
      <div style={{ padding: '0 32px 32px 32px' }}>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>PLUGINS</label>
        <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '16px' }}>Select the external integrations this agent can access.</div>
        
        <div style={{ position: 'relative', marginBottom: '24px' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" style={{ position: 'absolute', left: '12px', top: '12px' }}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Filter packages..." style={{ width: '300px', padding: '10px 12px 10px 32px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '13px', outline: 'none' }} />
        </div>

        <div style={{ border: '1px solid #f3f4f6', borderRadius: '8px', overflow: 'hidden' }}>
          <div style={{ padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '14px', fontWeight: 600, color: '#1e1e1e' }}>integration-tools</span>
              <span style={{ fontSize: '12px', color: '#9ca3af' }}>— Connect your agent to external platforms</span>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1e1e1e" strokeWidth="2"><polyline points="18 15 12 9 6 15"/></svg>
          </div>
          <div style={{ padding: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
            {pluginOptions.map(plugin => {
              const isSelected = (formData.plugins || []).includes(plugin.id);
              return (
                <label key={plugin.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', background: isSelected ? 'rgba(79,70,229,0.04)' : 'transparent', padding: '8px', borderRadius: '8px', border: isSelected ? '1px solid rgba(79,70,229,0.2)' : '1px solid transparent', transition: 'all 0.2s' }}>
                  <input 
                    type="checkbox" 
                    checked={isSelected}
                    onChange={() => togglePlugin(plugin.id)}
                    style={{ width: '16px', height: '16px', accentColor: '#4f46e5' }} 
                  />
                  <div style={{ width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {logos[plugin.id]}
                  </div>
                  <span style={{ fontSize: '14px', color: '#374151', fontWeight: 500 }}>{plugin.name}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
};

const Employees = ({ agents, setAgents }) => {
  const [configuringAgent, setConfiguringAgent] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  const handleSave = (agentData) => {
    if (isCreating) {
      setAgents([...agents, {
        id: (agents.length + 1).toString(),
        name: agentData.name || 'New Agent',
        role: agentData.role,
        status: 'idle',
        model: 'GPT-4o',
        avatar: agentData.name ? agentData.name.slice(0,2).toUpperCase() : 'NA',
        color: '#6366f1',
        tasksCompleted: 0,
        project: agentData.project,
        subAgents: agentData.subAgents,
        plugins: agentData.plugins
      }]);
    } else {
      setAgents(agents.map(a => a.id === agentData.id ? { 
        ...a, 
        role: agentData.role,
        project: agentData.project,
        plugins: agentData.plugins
      } : a));
    }
    setConfiguringAgent(null);
    setIsCreating(false);
  };

  if (configuringAgent || isCreating) {
    return (
      <div style={{ padding: '40px', maxWidth: '1100px', margin: '0 auto', height: '100%', animation: 'fadeIn 0.3s ease' }}>
        <AgentConfiguration 
          agent={configuringAgent} 
          onSave={handleSave} 
          onCancel={() => { setConfiguringAgent(null); setIsCreating(false); }} 
        />
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 48px', fontFamily: 'Inter, sans-serif', animation: 'fadeIn 0.4s ease', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.5px' }}>AI Workforce</h1>
          <p style={{ fontSize: '14px', color: 'var(--text-2)', marginTop: '6px' }}>Manage your autonomous tech department.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsCreating(true)} style={{ padding: '10px 20px', borderRadius: '10px', fontSize: '13px' }}>
          + Create Agent
        </button>
      </div>

      {/* Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {agents.map((agent, i) => (
          <AgentCard key={agent.id} agent={agent} index={i} onEdit={(a) => setConfiguringAgent(a)} />
        ))}
      </div>

    </div>
  );
};

export default Employees;