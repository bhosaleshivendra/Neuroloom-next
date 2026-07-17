import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import neuroloomLogo from '../../src/assets/neuroloom-logo.png';

const defaultDomains = [
  { id: 'hr', name: 'HR & People Ops', icon: '👥', color: '#10b981' },
  { id: 'finance', name: 'Finance & Accounts', icon: '💰', color: '#3b82f6' },
  { id: 'marketing', name: 'Marketing & SEO', icon: '📈', color: '#f59e0b' },
  { id: 'healthcare', name: 'Healthcare', icon: '🏥', color: '#ef4444' },
  { id: 'legal', name: 'Legal & Compliance', icon: '⚖️', color: '#6366f1' },
  { id: 'retail', name: 'Retail & E-commerce', icon: '🛍️', color: '#8b5cf6' },
  { id: 'qa', name: 'QA & Test Engineering', icon: '🧪', color: '#a855f7' },
  { id: 'devops', name: 'DevOps & Infra Cloud', icon: '☁️', color: '#06b6d4' },
  { id: 'support', name: 'Customer Support Desk', icon: '🎧', color: '#ec4899' },
  { id: 'sales', name: 'Sales & Outreach', icon: '🚀', color: '#f97316' },
  { id: 'pm', name: 'Product Management', icon: '🗺️', color: '#14b8a6' },
  { id: 'engineering', name: 'R&D / Engineering', icon: '⚙️', color: '#6b7280' },
];

const needs = [
  { 
    id: 'large_workflow', 
    name: 'Large Workflow', 
    icon: '🔄', 
    desc: 'Orchestrate complex pipelines across multiple departments. Includes loops, conditionals, and error handling.',
    badge: 'Enterprise'
  },
  { 
    id: 'small_workflow', 
    name: 'Small Workflow', 
    icon: '⚡', 
    desc: 'Automate simple, linear daily tasks. E.g. Slack alerts, automated PR validation, or database health checks.',
    badge: 'Utility'
  },
  { 
    id: 'agents', 
    name: 'AI Agents Group', 
    icon: '🤖', 
    desc: 'Deploy a collaborative team of specialized autonomous agents that share file assets and solve issues.',
    badge: 'Collaborative'
  },
  { 
    id: 'product', 
    name: 'Product-based AI Group', 
    icon: '📦', 
    desc: 'Create secure user-facing AI products. Includes custom knowledge bases and dedicated private API endpoints.',
    badge: 'Integration'
  },
];

const ChatBubble = ({ isBot, text }) => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
    style={{ display: 'flex', gap: '16px', marginBottom: '24px', alignItems: 'flex-start' }}
  >
    <div style={{
      width: '36px', height: '36px', borderRadius: '12px', flexShrink: 0,
      background: isBot ? 'var(--grad)' : 'var(--bg-2)',
      border: isBot ? 'none' : '1px solid var(--border)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: isBot ? '#fff' : 'var(--text-2)',
      boxShadow: isBot ? '0 4px 12px rgba(79, 70, 229, 0.25)' : 'none'
    }}>
      {isBot ? (
        <img src={neuroloomLogo} alt="N" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
      )}
    </div>
    <div style={{ flex: 1, padding: '12px 18px', background: isBot ? 'transparent' : 'rgba(255,255,255,0.7)', borderRadius: '16px', border: isBot ? 'none' : '1px solid var(--border)', fontSize: '15px', color: 'var(--text)', lineHeight: 1.6 }}>
      {text}
    </div>
  </motion.div>
);

const Home = ({ user, setUser }) => {
  const navigate = useNavigate();
  // step 0: Profile, step 1: domain, step 2: need, step 3: describe, step 4: confirm, step 5: launch
  const [step, setStep] = useState(0); 
  const [domains, setDomains] = useState(defaultDomains);
  const [domain, setDomain] = useState(null);
  const [need, setNeed] = useState(null);
  const [goal, setGoal] = useState('');
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);

  // Custom role state
  const [showCustomRoleInput, setShowCustomRoleInput] = useState(false);
  const [customRoleName, setCustomRoleName] = useState('');
  const [customRoleIcon, setCustomRoleIcon] = useState('⚙️');

  // Step 0 profile state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    role: user?.role || '',
    email: user?.email || '',
    company: user?.company || '',
    workspace: user?.workspace || '',
    github: user?.github || ''
  });

  // Sync profile form state if global user state is updated externally
  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        role: user.role || '',
        email: user.email || '',
        company: user.company || '',
        workspace: user.workspace || '',
        github: user.github || ''
      });
    }
  }, [user]);

  const endRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  // Set default profile if skipped/submitted
  const handleProfileSubmit = (e) => {
    e.preventDefault();
    const updatedUser = {
      ...user,
      name: profileForm.name || 'Guest User',
      role: profileForm.role || 'Workspace Admin',
      email: profileForm.email || 'guest@neuroloom.ai',
      company: profileForm.company || 'NeuroLoom Inc.',
      workspace: profileForm.workspace || 'neuroloom-workspace',
      github: profileForm.github || 'github.com/guest',
      apiKeys: user?.apiKeys || [
        { id: 1, name: 'OpenAI API Key', value: 'sk-proj-AbCdEfGhIjKlMnOpQrStUvWxYz1234', status: 'Active' },
        { id: 2, name: 'Anthropic API Key', value: 'sk-ant-api03-AbCdEfGhIjKlMnOpQrSt', status: 'Active' }
      ],
      models: user?.models || ['GPT-4o', 'Claude 3.5', 'Gemini 1.5']
    };
    setUser(updatedUser);
    setStep(1);
  };

  const handleDomainSelect = (d) => {
    setDomain(d);
    setStep(2);
  };

  const handleAddCustomRole = () => {
    if (!customRoleName.trim()) return;
    const newDomain = {
      id: `custom_${Date.now()}`,
      name: customRoleName,
      icon: customRoleIcon || '⚙️',
      color: 'var(--blue)'
    };
    setDomains(prev => [...prev, newDomain]);
    setDomain(newDomain);
    setCustomRoleName('');
    setShowCustomRoleInput(false);
    setStep(2);
  };

  const handleNeedSelect = (n) => {
    setNeed(n);
    setStep(3);
    setMessages([
      { sender: 'bot', text: `You selected ${n.name} for the ${domain.name} sector. Please describe what you want to achieve.` }
    ]);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadedFile(file.name);
    }
    e.target.value = null;
  };

  const handleDescribeSubmit = () => {
    if (!inputValue.trim() && !uploadedFile) return;
    setGoal(inputValue);
    const userText = uploadedFile ? `[Attached: ${uploadedFile}] ${inputValue}` : inputValue;
    const userMsg = { sender: 'user', text: userText };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setStep(4);
    setIsThinking(true);

    setTimeout(() => {
      setIsThinking(false);
      setMessages(prev => [...prev, {
        sender: 'bot',
        text: uploadedFile 
          ? `I have successfully read and analyzed the attached document (${uploadedFile}). I understand your requirements. Should we create the workflow now?`
          : `I understand your requirements. Should we create the workflow now?`
      }]);
      setUploadedFile(null);
    }, 1500);
  };

  const handleConfirmSubmit = () => {
    if (!inputValue.trim()) return;
    const userMsg = { sender: 'user', text: inputValue };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    
    if (userMsg.text.toLowerCase().includes('yes') || userMsg.text.toLowerCase().includes('yep') || userMsg.text.toLowerCase().includes('sure')) {
      setIsThinking(true);
      setTimeout(() => {
        setIsThinking(false);
        setStep(5);
        setMessages(prev => [...prev, {
          sender: 'bot',
          text: 'Workflow assembled. You are ready to launch.'
        }]);
      }, 1500);
    } else {
      setIsThinking(true);
      setTimeout(() => {
        setIsThinking(false);
        setMessages(prev => [...prev, {
          sender: 'bot',
          text: 'Okay, please provide any additional details or let me know when you want to proceed.'
        }]);
        setStep(3);
      }, 1000);
    }
  };

  const onEnter = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (step === 3 && !isThinking) handleDescribeSubmit();
      if (step === 4 && !isThinking) handleConfirmSubmit();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%', padding: '32px 48px', fontFamily: 'Inter, sans-serif', maxWidth: '1000px', margin: '0 auto', animation: 'fadeIn 0.4s ease' }}>
      
      {/* Header */}
      <div style={{ marginBottom: '32px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <motion.h1 
          initial={{ opacity: 0, y: -10 }} 
          animate={{ opacity: 1, y: 0 }} 
          style={{ 
            fontSize: '44px', 
            fontWeight: 900, 
            letterSpacing: '-1.5px', 
            marginBottom: '4px',
            fontFamily: 'Inter, sans-serif',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <span style={{ color: '#090d26' }}>Neuro</span>
          <span style={{ 
            background: 'linear-gradient(90deg, #3b82f6 0%, #a855f7 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>Loom</span>
        </motion.h1>
        
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          transition={{ delay: 0.1 }}
          style={{ 
            fontSize: '11px', 
            fontWeight: 800, 
            letterSpacing: '3px', 
            textTransform: 'uppercase',
            background: 'linear-gradient(90deg, #a855f7 0%, #3b82f6 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '10px'
          }}
        >
          Orchestrate. Automate. Elevate.
        </motion.div>

        {/* Decorative Divider */}
        <motion.div 
          initial={{ scaleX: 0 }} 
          animate={{ scaleX: 1 }} 
          transition={{ delay: 0.15, duration: 0.5 }}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            width: '200px', 
            height: '2px', 
            position: 'relative',
            marginBottom: '12px'
          }}
        >
          <div style={{ flex: 1, height: '1.5px', background: 'linear-gradient(90deg, transparent, #a855f7)' }} />
          <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#3b82f6', margin: '0 8px', boxShadow: '0 0 6px #3b82f6' }} />
          <div style={{ flex: 1, height: '1.5px', background: 'linear-gradient(90deg, #3b82f6, transparent)' }} />
        </motion.div>

        <motion.p 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          transition={{ delay: 0.2 }} 
          style={{ fontSize: '13px', color: '#3f3f46', fontWeight: 600, letterSpacing: '-0.2px' }}
        >
          AI Orchestration Platform for Smarter Workflows
        </motion.p>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(20px)', borderRadius: '24px', border: '1px solid var(--border)', boxShadow: '0 12px 40px rgba(0,0,0,0.02)', overflow: 'hidden', position: 'relative' }}>
        {/* Watermark Logo */}
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none', zIndex: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <img
            src={neuroloomLogo}
            alt=""
            style={{ width: '320px', height: '320px', objectFit: 'contain', opacity: 0.04, filter: 'grayscale(20%) blur(1px)' }}
          />
        </div>
        
        {/* Wizard Scrollable Area */}
        <div style={{ flex: 1, padding: '40px', position: 'relative', zIndex: 1 }}>
          
          <AnimatePresence mode="wait">
            
            {/* Step 0: Workspace Profile Configuration */}
            {step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} style={{ maxWidth: '640px', margin: '0 auto' }}>
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(79, 70, 229, 0.08)', marginBottom: '16px' }}>
                    <img src={neuroloomLogo} alt="Logo" style={{ width: '36px', height: '36px', objectFit: 'contain' }} />
                  </div>
                  <h3 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.5px' }}>Initialize Workspace Identity</h3>
                  <p style={{ fontSize: '13px', color: 'var(--text-2)', marginTop: '6px' }}>Set up your operator details before configuring automation. You can edit these anytime in Settings.</p>
                </div>

                <form onSubmit={handleProfileSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div>
                    <label style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-1)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '8px' }}>Operator Full Name</label>
                    <input 
                      type="text" 
                      required
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      placeholder="e.g. Guest User"
                      style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid rgba(79, 70, 229, 0.2)', background: 'rgba(255,255,255,0.7)', fontSize: '13px', color: 'var(--text)', outline: 'none', transition: 'border-color 0.2s' }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--blue)'}
                      onBlur={(e) => e.target.style.borderColor = 'rgba(79, 70, 229, 0.2)'}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-1)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '8px' }}>Workspace Role</label>
                    <input 
                      type="text" 
                      required
                      value={profileForm.role}
                      onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
                      placeholder="e.g. Workspace Admin"
                      style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid rgba(79, 70, 229, 0.2)', background: 'rgba(255,255,255,0.7)', fontSize: '13px', color: 'var(--text)', outline: 'none', transition: 'border-color 0.2s' }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--blue)'}
                      onBlur={(e) => e.target.style.borderColor = 'rgba(79, 70, 229, 0.2)'}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-1)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '8px' }}>Work Email Address</label>
                    <input 
                      type="email" 
                      required
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      placeholder="e.g. guest@neuroloom.ai"
                      style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid rgba(79, 70, 229, 0.2)', background: 'rgba(255,255,255,0.7)', fontSize: '13px', color: 'var(--text)', outline: 'none', transition: 'border-color 0.2s' }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--blue)'}
                      onBlur={(e) => e.target.style.borderColor = 'rgba(79, 70, 229, 0.2)'}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-1)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '8px' }}>Company / Organization</label>
                    <input 
                      type="text" 
                      required
                      value={profileForm.company}
                      onChange={(e) => setProfileForm({ ...profileForm, company: e.target.value })}
                      placeholder="e.g. NeuroLoom Inc."
                      style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid rgba(79, 70, 229, 0.2)', background: 'rgba(255,255,255,0.7)', fontSize: '13px', color: 'var(--text)', outline: 'none', transition: 'border-color 0.2s' }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--blue)'}
                      onBlur={(e) => e.target.style.borderColor = 'rgba(79, 70, 229, 0.2)'}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-1)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '8px' }}>Workspace Slug</label>
                    <input 
                      type="text" 
                      required
                      value={profileForm.workspace}
                      onChange={(e) => setProfileForm({ ...profileForm, workspace: e.target.value })}
                      placeholder="e.g. neuroloom-workspace"
                      style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid rgba(79, 70, 229, 0.2)', background: 'rgba(255,255,255,0.7)', fontSize: '13px', color: 'var(--text)', outline: 'none', transition: 'border-color 0.2s' }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--blue)'}
                      onBlur={(e) => e.target.style.borderColor = 'rgba(79, 70, 229, 0.2)'}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-1)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '8px' }}>GitHub Profile Url</label>
                    <input 
                      type="text" 
                      required
                      value={profileForm.github}
                      onChange={(e) => setProfileForm({ ...profileForm, github: e.target.value })}
                      placeholder="e.g. github.com/guest"
                      style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid rgba(79, 70, 229, 0.2)', background: 'rgba(255,255,255,0.7)', fontSize: '13px', color: 'var(--text)', outline: 'none', transition: 'border-color 0.2s' }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--blue)'}
                      onBlur={(e) => e.target.style.borderColor = 'rgba(79, 70, 229, 0.2)'}
                    />
                  </div>

                  <div style={{ gridColumn: 'span 2', display: 'flex', gap: '12px', marginTop: '12px' }}>
                    <button 
                      type="submit" 
                      className="btn btn-primary" 
                      style={{ flex: 1, padding: '14px', borderRadius: '12px', fontSize: '14px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                      Initialize Workspace Profile
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* Step 1: Select Business Domain */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '24px', textAlign: 'center' }}>Step 1: Select Business Domain & Role</div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '32px' }}>
                  {domains.map((d) => (
                    <motion.button
                      key={d.id} whileHover={{ y: -4, boxShadow: '0 12px 24px rgba(0,0,0,0.05)' }} onClick={() => handleDomainSelect(d)}
                      style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', cursor: 'pointer', transition: 'border 0.2s' }}
                    >
                      <div style={{ fontSize: '28px' }}>{d.icon}</div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', textAlign: 'center' }}>{d.name}</div>
                    </motion.button>
                  ))}
                  
                  {/* Option to create a custom domain/role */}
                  {!showCustomRoleInput ? (
                    <motion.button
                      whileHover={{ y: -4, boxShadow: '0 12px 24px rgba(0,0,0,0.05)' }}
                      onClick={() => setShowCustomRoleInput(true)}
                      style={{ background: 'var(--bg-2)', border: '1px dashed var(--border-2)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
                    >
                      <div style={{ fontSize: '28px', color: 'var(--blue)' }}>➕</div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--blue)' }}>Add Custom Role</div>
                    </motion.button>
                  ) : (
                    <motion.div
                      style={{ background: '#fff', border: '1px solid var(--border-active)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px', gridColumn: 'span 2' }}
                    >
                      <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)' }}>Create New Custom Role</div>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <select 
                          value={customRoleIcon} 
                          onChange={(e) => setCustomRoleIcon(e.target.value)}
                          style={{ padding: '8px', borderRadius: '8px', border: '1px solid var(--border-2)', background: 'var(--bg-1)', cursor: 'pointer' }}
                        >
                          <option value="⚙️">⚙️ Service</option>
                          <option value="💻">💻 Code</option>
                          <option value="🧪">🧪 Test</option>
                          <option value="📈">📈 Data</option>
                          <option value="🔬">🔬 Research</option>
                          <option value="💡">💡 Design</option>
                        </select>
                        <input 
                          type="text" 
                          placeholder="e.g. Data Science"
                          value={customRoleName}
                          onChange={(e) => setCustomRoleName(e.target.value)}
                          style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-2)', fontSize: '13px', outline: 'none' }}
                        />
                      </div>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: '12px', borderRadius: '6px' }} onClick={() => setShowCustomRoleInput(false)}>Cancel</button>
                        <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '12px', borderRadius: '6px' }} onClick={handleAddCustomRole}>Save & Continue</button>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Step 2: Select Orchestration Needs */}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '24px', textAlign: 'center' }}>Step 2: Choose Automation Layout</div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '32px' }}>
                  {needs.map((n) => (
                    <motion.button
                      key={n.id} 
                      whileHover={{ y: -4, boxShadow: '0 12px 24px rgba(0,0,0,0.05)' }} 
                      onClick={() => handleNeedSelect(n)}
                      style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left', gap: '12px', cursor: 'pointer', transition: 'border 0.2s', position: 'relative' }}
                    >
                      <span style={{ position: 'absolute', top: '16px', right: '16px', fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '20px', background: 'var(--bg-2)', color: 'var(--text-2)' }}>{n.badge}</span>
                      <div style={{ fontSize: '32px' }}>{n.icon}</div>
                      <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text)' }}>{n.name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-2)', lineHeight: 1.4 }}>{n.desc}</div>
                    </motion.button>
                  ))}
                </div>

                {/* Orchestration Capabilities Info Board */}
                <div style={{ padding: '20px', borderRadius: '14px', background: 'var(--grad-subtle)', border: '1px solid rgba(79,70,229,0.12)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '16px' }}>🧬</span>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--blue)' }}>Neuroloom Orchestration Engine Capabilities</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12px', color: 'var(--text-2)', lineHeight: 1.4 }}>
                    <div>
                      <strong>• Multi-Agent Coordination:</strong> Seamless handoffs between Developers, QA, and DevOps specialists.
                    </div>
                    <div>
                      <strong>• Cross-System Sync:</strong> Instantly map workflows with Github, Jira, Slack, Notion and Drive.
                    </div>
                    <div>
                      <strong>• Multi-Model Routing:</strong> Deploy tasks with specialized GPT-4o, Claude 3.5, and Gemini 1.5.
                    </div>
                    <div>
                      <strong>• Secure Execution Sandboxes:</strong> Run scripts, evaluate tests, and parse data in isolated contexts.
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {step >= 3 && (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ alignSelf: 'center', background: 'var(--bg-2)', padding: '6px 16px', borderRadius: '99px', fontSize: '12px', fontWeight: 700, color: 'var(--text-1)', marginBottom: '32px', display: 'flex', gap: '8px' }}>
                <span>Domain: <span style={{ color: domain.color }}>{domain.name}</span></span>
                <span>•</span>
                <span>Goal: <span style={{ color: 'var(--blue)' }}>{need.name}</span></span>
              </div>
              
              {messages.map((m, i) => <ChatBubble key={i} isBot={m.sender === 'bot'} text={m.text} />)}
              
              {isThinking && (
                <ChatBubble isBot={true} text={
                  <div style={{ display: 'flex', gap: '6px', height: '24px', alignItems: 'center' }}>
                    <span style={{ width: '6px', height: '6px', background: 'var(--blue)', borderRadius: '50%', animation: 'bounce 1.4s infinite both' }} />
                    <span style={{ width: '6px', height: '6px', background: 'var(--blue)', borderRadius: '50%', animation: 'bounce 1.4s infinite 0.16s both' }} />
                    <span style={{ width: '6px', height: '6px', background: 'var(--blue)', borderRadius: '50%', animation: 'bounce 1.4s infinite 0.32s both' }} />
                  </div>
                } />
              )}
              <div ref={endRef} />
            </div>
          )}

          {step === 5 && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
              <button 
                onClick={() => navigate('/workflows', { state: { prompt: goal, autoRun: true } })}
                className="btn btn-primary" 
                style={{ padding: '16px 40px', fontSize: '16px', borderRadius: '16px', boxShadow: '0 8px 24px rgba(79, 70, 229, 0.3)' }}
              >
                Launch Workflow Engine
              </button>
            </motion.div>
          )}

        </div>

        {/* Input Area (Only visible in step 3 and 4) */}
        {(step === 3 || step === 4) && !isThinking && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ padding: '24px', borderTop: '1px solid var(--border-2)', background: '#fff', position: 'relative', zIndex: 2 }}>
            {uploadedFile && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', background: 'var(--bg-2)', padding: '6px 12px', borderRadius: '8px', width: 'fit-content' }}>
                <span style={{ fontSize: '16px' }}>📄</span>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)' }}>{uploadedFile}</span>
                <button onClick={() => setUploadedFile(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
            )}
            <div style={{ position: 'relative', display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                style={{ display: 'none' }} 
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                title="Upload Document"
                style={{ height: '54px', width: '54px', borderRadius: '16px', border: '1px solid var(--border-2)', background: 'var(--bg-1)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-2)', transition: 'all 0.2s', flexShrink: 0 }}
                onMouseOver={(e) => { e.currentTarget.style.background = '#e5e7eb'; e.currentTarget.style.color = '#1e1e1e'; }}
                onMouseOut={(e) => { e.currentTarget.style.background = 'var(--bg-1)'; e.currentTarget.style.color = 'var(--text-2)'; }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </button>
              <textarea
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                onKeyDown={onEnter}
                placeholder={step === 3 ? `Describe your requirements...` : "Reply (Yes/No)..."}
                style={{ flex: 1, padding: '16px 20px', borderRadius: '16px', border: '1px solid var(--border-2)', background: 'var(--bg-1)', fontSize: '15px', color: 'var(--text)', outline: 'none', resize: 'none', minHeight: '24px', maxHeight: '150px', fontFamily: 'inherit' }}
                rows={1} autoFocus
              />
              <button 
                onClick={step === 3 ? handleDescribeSubmit : handleConfirmSubmit}
                className="btn btn-primary"
                style={{ height: '54px', width: '54px', borderRadius: '16px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </button>
            </div>
          </motion.div>
        )}

      </div>
      
    </div>
  );
};

export default Home;
