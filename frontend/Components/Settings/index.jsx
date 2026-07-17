import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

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

const Field = ({ label, value, type = 'text', hint, onChange }) => (
  <div style={{ marginBottom: '16px' }}>
    <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-1)', display: 'block', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</label>
    <input 
      className="input-dark" 
      type={type} 
      value={value} 
      onChange={onChange}
      placeholder={hint} 
      style={{ borderRadius: '10px' }} 
    />
  </div>
);

const ApiKeyRow = ({ id, name, value, status, onRevoke }) => {
  const [revealed, setRevealed] = useState(false);
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px',
      padding: '14px 16px', background: 'var(--bg-1)',
      border: '1px solid var(--border)', borderRadius: '12px', marginBottom: '10px',
    }}>
      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--green)' }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)' }}>{name}</div>
        <div style={{ fontSize: '12px', color: 'var(--text-2)', fontFamily: 'monospace', marginTop: '4px', letterSpacing: '1px' }}>
          {revealed ? value : '••••••••••••••••••••' + value.slice(-4)}
        </div>
      </div>
      <span className="badge badge-green">{status}</span>
      <button className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: '11px', borderRadius: '8px' }} onClick={() => setRevealed(r => !r)}>
        {revealed ? 'Hide' : 'Reveal'}
      </button>
      <button onClick={() => onRevoke(id)} className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: '11px', borderRadius: '8px', color: 'var(--red)', borderColor: 'var(--red-dim)' }}>
        Revoke
      </button>
    </div>
  );
};

const ModelRow = ({ name, provider, active, color, onToggle }) => (
  <div style={{
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '14px 16px',
    background: active ? `${color}0A` : 'var(--bg-1)',
    border: `1px solid ${active ? color + '25' : 'var(--border)'}`,
    borderRadius: '12px', marginBottom: '10px',
  }}>
    <div style={{
      width: '36px', height: '36px', borderRadius: '10px',
      background: `${color}15`, border: `1px solid ${color}25`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '11px', fontWeight: 800, color, flexShrink: 0,
    }}>{name.slice(0,2).toUpperCase()}</div>
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)' }}>{name}</div>
      <div style={{ fontSize: '12px', color: 'var(--text-2)' }}>{provider}</div>
    </div>
    {active
      ? <button onClick={() => onToggle(name)} className="btn btn-ghost" style={{ padding: '6px 14px', fontSize: '11px', borderRadius: '8px', color: 'var(--text-2)' }}>Disconnect</button>
      : <button onClick={() => onToggle(name)} className="btn btn-outline" style={{ padding: '6px 14px', fontSize: '11px', borderRadius: '8px' }}>Connect</button>
    }
  </div>
);

const UsageBar = ({ label, value, display, color, delay }) => (
  <motion.div style={{ marginBottom: '18px' }}
    initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
      <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-1)' }}>{label}</span>
      <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text)' }}>{display}</span>
    </div>
    <div className="progress-track">
      <motion.div className="progress-fill" style={{ background: color, width: `${value}%` }} />
    </div>
  </motion.div>
);

const Settings = ({ user, setUser }) => {
  const navigate = useNavigate();

  // Initialize draft state with global user, or empty defaults if logged out.
  const [draftUser, setDraftUser] = useState({
    name: user?.name ?? "Guest User",
    role: user?.role ?? "Workspace Admin",
    email: user?.email ?? "guest@neuroloom.ai",
    company: user?.company ?? "NeuroLoom Inc.",
    workspace: user?.workspace ?? "neuroloom-workspace",
    github: user?.github ?? "github.com/guest"
  });

  // Keep draft in sync if global user changes externally
  useEffect(() => {
    if (user) {
      setDraftUser({
        name: user.name ?? "",
        role: user.role ?? "",
        email: user.email ?? "",
        company: user.company ?? "",
        workspace: user.workspace ?? "",
        github: user.github ?? ""
      });
    }
  }, [user]);

  const handleChange = (field, value) => {
    setDraftUser(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    setUser({ ...user, ...draftUser });
  };

  const handlePhotoUpload = () => {
    window.alert('Backend required: Photo uploading functionality is mocked.');
  };

  const handleManageBilling = () => {
    window.alert('Redirecting to Stripe Billing Portal...');
  };

  const toggleModel = (modelName) => {
    if (!user) return;
    const currentModels = user.models || [];
    const isConnected = currentModels.includes(modelName);
    const newModels = isConnected 
      ? currentModels.filter(m => m !== modelName)
      : [...currentModels, modelName];
    setUser({ ...user, models: newModels });
  };

  const revokeKey = (id) => {
    if (!user) return;
    setUser({ ...user, apiKeys: user.apiKeys.filter(k => k.id !== id) });
  };

  const addKey = () => {
    if (!user) return;
    const name = window.prompt("Enter API Key Name (e.g., HuggingFace API):");
    if (name) {
      const newKey = { id: Date.now(), name, value: 'sk-mock-1234567890abcdef', status: 'Active' };
      setUser({ ...user, apiKeys: [...(user.apiKeys || []), newKey] });
    }
  };

  const userInitials = (draftUser.name || "G").slice(0, 2).toUpperCase();

  return (
    <div style={{ padding: '28px 32px', fontFamily: 'Inter, sans-serif', animation: 'fadeIn 0.4s ease', maxWidth: '760px', margin: '0 auto' }}>

      <div style={{ marginBottom: '28px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.5px' }}>Settings</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-2)', marginTop: '4px' }}>Manage workspace preferences</p>
      </div>

      {/* Profile */}
      <Section title="Profile & Workspace" sub="Your personal and company details" delay={0}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '16px',
            background: 'var(--grad)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '22px', fontWeight: 800, color: '#fff',
          }}>{userInitials}</div>
          <div>
            <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)' }}>{draftUser.name || "Unnamed User"}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-2)', marginTop: '2px' }}>{draftUser.role || "No Role"}</div>
          </div>
          <button onClick={handlePhotoUpload} className="btn btn-ghost" style={{ marginLeft: 'auto', borderRadius: '10px' }}>Change Photo</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
          <Field 
            label="Full Name"     
            value={draftUser.name} 
            onChange={(e) => handleChange('name', e.target.value)} 
          />
          <Field 
            label="Role"          
            value={draftUser.role} 
            onChange={(e) => handleChange('role', e.target.value)} 
          />
          <Field 
            label="Email"         
            value={draftUser.email} 
            type="email" 
            onChange={(e) => handleChange('email', e.target.value)} 
          />
          <Field 
            label="Company Name"  
            value={draftUser.company} 
            onChange={(e) => handleChange('company', e.target.value)} 
          />
          <Field 
            label="Workspace"     
            value={draftUser.workspace} 
            onChange={(e) => handleChange('workspace', e.target.value)} 
          />
          <Field 
            label="GitHub Profile" 
            value={draftUser.github} 
            onChange={(e) => handleChange('github', e.target.value)} 
          />
        </div>
        <button className="btn btn-primary" onClick={handleSave} style={{ borderRadius: '10px', marginTop: '8px' }}>Save Changes</button>
      </Section>

      {/* Connected Models */}
      <Section title="Connected AI Models" sub="Configure your intelligence providers" delay={0.08}>
        <ModelRow name="GPT-4o"     provider="OpenAI"              active={user?.models?.includes('GPT-4o')} color="var(--green)" onToggle={toggleModel} />
        <ModelRow name="Claude 3.5" provider="Anthropic"           active={user?.models?.includes('Claude 3.5')} color="#f59e0b" onToggle={toggleModel} />
        <ModelRow name="Gemini 1.5" provider="Google AI"           active={user?.models?.includes('Gemini 1.5')} color="var(--blue)" onToggle={toggleModel} />
      </Section>

      {/* API Keys */}
      <Section title="API Keys" sub="Manage your API keys securely" delay={0.16}>
        {user?.apiKeys?.map(k => (
          <ApiKeyRow key={k.id} id={k.id} name={k.name} value={k.value} status={k.status} onRevoke={revokeKey} />
        ))}
        {(!user?.apiKeys || user.apiKeys.length === 0) && (
          <div style={{ fontSize: '13px', color: 'var(--text-3)', padding: '16px', textAlign: 'center', background: 'var(--bg-1)', borderRadius: '12px', border: '1px dashed var(--border-2)', marginBottom: '10px' }}>No API keys configured.</div>
        )}
        <button onClick={addKey} className="btn btn-ghost" style={{ marginTop: '4px', borderRadius: '10px' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add New Key
        </button>
      </Section>

      {/* Usage Summary */}
      <Section title="Usage & Billing" sub="Current billing period" delay={0.24}>
        <UsageBar delay={0.28} label="Tokens Used"    value={70} display="2.1M / 3M"    color="var(--blue)" />
        <UsageBar delay={0.32} label="API Requests"   value={77} display="38.4k / 50k"  color="var(--purple)" />
        <UsageBar delay={0.36} label="Estimated Cost" value={62} display="$124 / $200"  color="var(--green)" />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px', marginTop: '24px', marginBottom: '24px' }}>
          <div style={{ background: 'var(--bg-2)', borderRadius: '12px', padding: '16px', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--blue)', letterSpacing: '-0.5px' }}>3 / 4</div>
            <div style={{ fontSize: '11px', color: 'var(--text-2)', marginTop: '4px', fontWeight: 600 }}>Models Connected</div>
          </div>
          <div style={{ background: 'var(--bg-2)', borderRadius: '12px', padding: '16px', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--green)', letterSpacing: '-0.5px' }}>$76.00</div>
            <div style={{ fontSize: '11px', color: 'var(--text-2)', marginTop: '4px', fontWeight: 600 }}>Credits Remaining</div>
          </div>
          <div style={{ background: 'var(--bg-2)', borderRadius: '12px', padding: '16px', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-1)', letterSpacing: '-0.5px' }}>15 days</div>
            <div style={{ fontSize: '11px', color: 'var(--text-2)', marginTop: '4px', fontWeight: 600 }}>Resets In</div>
          </div>
        </div>

        <button onClick={handleManageBilling} className="btn btn-outline" style={{ borderRadius: '10px' }}>Manage Billing</button>
      </Section>

      {/* Sign Out */}
      <button
        className="btn btn-danger"
        style={{ width: '100%', justifyContent: 'center', padding: '14px', borderRadius: '14px', fontSize: '14px' }}
        onClick={() => navigate('/sign-in')}
      >
        Sign Out
      </button>

    </div>
  );
};

export default Settings;