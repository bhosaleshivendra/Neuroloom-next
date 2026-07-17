import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// ─── Reusable UI Components ──────────────────────────────────────────
const Section = ({ title, sub, children, delay = 0 }) => (
  <motion.div className="glass-card" style={{ padding: '24px', marginBottom: '20px' }}
    initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.35 }}>
    <div style={{ marginBottom: '20px', borderBottom: '1px solid var(--border)', paddingBottom: '16px' }}>
      <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text)' }}>{title}</div>
      {sub && <div style={{ fontSize: '12px', color: 'var(--text-2)', marginTop: '4px' }}>{sub}</div>}
    </div>
    {children}
  </motion.div>
);

const Field = ({ label, value, type = 'text', hint, onChange, placeholder }) => (
  <div style={{ marginBottom: '16px' }}>
    <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-1)', display: 'block', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</label>
    <input 
      className="input-dark" 
      type={type} 
      value={value} 
      onChange={onChange}
      placeholder={placeholder || hint} 
      style={{ borderRadius: '10px' }} 
    />
  </div>
);

const PROVIDERS = [
  { id: 'gemini', name: 'Google Gemini', color: '#10b981' },
  { id: 'openai', name: 'OpenAI', color: '#6366f1' },
  { id: 'claude', name: 'Anthropic Claude', color: '#f59e0b' },
  { id: 'grok', name: 'xAI Grok', color: '#a855f7' },
  { id: 'openrouter', name: 'OpenRouter', color: '#06b6d4' },
  { id: 'ollama', name: 'Ollama (Local)', color: '#ec4899' }
];

export default function Settings() {
  const navigate = useNavigate();
  
  const [config, setConfig] = useState({
    activeProvider: 'gemini',
    selectedModel: '',
    fallbackOrder: ['gemini', 'openrouter', 'ollama', 'openai'],
    systemConfig: {
      maxWorkflowDepth: 5,
      maxWorkerAgents: 10,
      retryCount: 3,
      executionTimeout: 300,
      parallelExecution: true,
      loggingLevel: 'verbose'
    }
  });

  const [providerStatuses, setProviderStatuses] = useState({});
  const [apiKeys, setApiKeys] = useState({
    gemini: '', openai: '', claude: '', grok: '', openrouter: '', ollama: 'http://localhost:11434'
  });
  const [loading, setLoading] = useState(true);

  // Load config on mount
  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/settings/providers');
      setConfig(prev => ({
        ...prev,
        activeProvider: res.data.activeProvider || 'gemini',
        selectedModel: res.data.selectedModel || '',
        fallbackOrder: res.data.fallbackOrder || prev.fallbackOrder,
        systemConfig: { ...prev.systemConfig, ...(res.data.systemConfig || {}) }
      }));
      setProviderStatuses(res.data.providerStatuses || {});
    } catch (e) {
      console.error("Failed to load config", e);
    } finally {
      setLoading(false);
    }
  };

  const saveConfig = async (updates) => {
    try {
      await axios.post('http://localhost:3000/api/settings/provider', updates);
      fetchConfig();
    } catch (e) {
      alert("Failed to save config: " + e.message);
    }
  };

  const saveApiKey = async (provider) => {
    try {
      const key = apiKeys[provider];
      if (!key) return alert("Please enter a key/URL");
      const res = await axios.post('http://localhost:3000/api/settings/apikey', { provider, apiKey: key });
      alert(`Saved! Status: ${res.data.status}. Models found: ${res.data.modelCount}`);
      setApiKeys(prev => ({ ...prev, [provider]: '' })); // Clear input for security
      fetchConfig();
    } catch (e) {
      alert("Validation failed: " + (e.response?.data?.error || e.message));
    }
  };

  const refreshModels = async (provider) => {
    try {
      await axios.get(`http://localhost:3000/api/settings/models/${provider}`);
      alert("Models refreshed!");
      fetchConfig();
    } catch (e) {
      alert("Failed to refresh models: " + e.message);
    }
  };

  if (loading) return <div style={{ padding: 40, color: '#fff' }}>Loading configuration...</div>;

  const currentProviderStatus = providerStatuses[config.activeProvider];
  const availableModels = currentProviderStatus?.availableModels || [];

  return (
    <div style={{ padding: '32px 40px', maxWidth: '900px', margin: '0 auto', paddingBottom: '100px' }}>
      
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, margin: 0, color: 'var(--text)' }}>System Settings</h1>
          <p style={{ color: 'var(--text-2)', marginTop: '6px', fontSize: '14px' }}>Configure AI Providers, API Keys, and execution constraints.</p>
        </div>
      </div>

      {/* SECTION 1: AI Providers */}
      <Section title="1. AI Provider Selection" sub="Choose your primary active model provider." delay={0.1}>
        <div style={{ marginBottom: '20px' }}>
          <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-1)', display: 'block', marginBottom: '8px' }}>ACTIVE PROVIDER</label>
          <select 
            className="input-dark"
            value={config.activeProvider}
            onChange={(e) => saveConfig({ activeProvider: e.target.value })}
            style={{ borderRadius: '10px' }}
          >
            {PROVIDERS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>

        <div>
          <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-1)', display: 'block', marginBottom: '8px' }}>MODEL SELECTION</label>
          <select 
            className="input-dark"
            value={config.selectedModel}
            onChange={(e) => saveConfig({ selectedModel: e.target.value })}
            style={{ borderRadius: '10px' }}
          >
            <option value="">-- Select a model --</option>
            {availableModels.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          {availableModels.length === 0 && <div style={{ fontSize: 12, color: 'var(--red)', marginTop: 8 }}>No models available. Validate an API key first.</div>}
        </div>
      </Section>

      {/* SECTION 2: API Keys */}
      <Section title="2. API Keys" sub="Keys are encrypted at rest and never exposed to the frontend." delay={0.2}>
        {PROVIDERS.map(p => {
          const status = providerStatuses[p.id]?.status || "Unconfigured";
          return (
            <div key={p.id} style={{
              padding: '16px', background: 'var(--bg-1)', border: '1px solid var(--border)', 
              borderRadius: '12px', marginBottom: '12px', display: 'flex', gap: '16px', alignItems: 'center'
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>{p.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-2)', marginTop: '4px' }}>
                  Status: <span style={{ color: status === 'Connected' ? 'var(--green)' : 'var(--red)' }}>{status}</span>
                </div>
              </div>
              
              <input
                type={p.id === 'ollama' ? 'text' : 'password'}
                placeholder={p.id === 'ollama' ? 'http://localhost:11434' : 'Enter new API Key...'}
                value={apiKeys[p.id] || ''}
                onChange={e => setApiKeys({ ...apiKeys, [p.id]: e.target.value })}
                className="input-dark"
                style={{ width: '250px', borderRadius: '8px', fontSize: '13px' }}
              />
              
              <button className="btn btn-primary" style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '12px' }} 
                onClick={() => saveApiKey(p.id)}>
                Validate & Save
              </button>
              <button className="btn btn-outline" style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '12px' }} 
                onClick={() => refreshModels(p.id)}>
                Refresh Models
              </button>
            </div>
          );
        })}
      </Section>

      {/* SECTION 3: System Configuration */}
      <Section title="3. System Configuration" sub="Configure execution limits and fallback behaviors." delay={0.3}>
        
        <div style={{ marginBottom: '16px' }}>
          <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-1)', display: 'block', marginBottom: '8px' }}>FALLBACK PRIORITY (Comma separated)</label>
          <input 
            className="input-dark" 
            value={config.fallbackOrder.join(', ')} 
            onChange={e => {
              const order = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
              setConfig({ ...config, fallbackOrder: order });
            }}
            onBlur={() => saveConfig({ fallbackOrder: config.fallbackOrder })}
            style={{ borderRadius: '10px' }} 
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <Field label="Max Workflow Depth" type="number" value={config.systemConfig.maxWorkflowDepth} 
            onChange={e => {
              const val = parseInt(e.target.value);
              setConfig(prev => ({ ...prev, systemConfig: { ...prev.systemConfig, maxWorkflowDepth: val } }));
              saveConfig({ systemConfig: { maxWorkflowDepth: val } });
            }} 
          />
          <Field label="Max Worker Agents" type="number" value={config.systemConfig.maxWorkerAgents} 
            onChange={e => {
              const val = parseInt(e.target.value);
              setConfig(prev => ({ ...prev, systemConfig: { ...prev.systemConfig, maxWorkerAgents: val } }));
              saveConfig({ systemConfig: { maxWorkerAgents: val } });
            }} 
          />
          <Field label="Retry Count" type="number" value={config.systemConfig.retryCount} 
            onChange={e => {
              const val = parseInt(e.target.value);
              setConfig(prev => ({ ...prev, systemConfig: { ...prev.systemConfig, retryCount: val } }));
              saveConfig({ systemConfig: { retryCount: val } });
            }} 
          />
          <Field label="Execution Timeout (s)" type="number" value={config.systemConfig.executionTimeout} 
            onChange={e => {
              const val = parseInt(e.target.value);
              setConfig(prev => ({ ...prev, systemConfig: { ...prev.systemConfig, executionTimeout: val } }));
              saveConfig({ systemConfig: { executionTimeout: val } });
            }} 
          />
        </div>
      </Section>
    </div>
  );
}