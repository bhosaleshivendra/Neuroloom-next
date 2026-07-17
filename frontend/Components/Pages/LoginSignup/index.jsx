import { motion } from "framer-motion";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import neuroloomLogo from "../../../src/assets/neuroloom-logo.png";

// SVG Icons to avoid Lucide package inconsistencies or heavy loading
const mailIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
  </svg>
);

const lockIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

const userIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
);

const buildingIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="8" height="18" x="3" y="3" rx="2"/><rect width="8" height="10" x="13" y="11" rx="2"/><path d="M3 9h8"/><path d="M13 15h8"/>
  </svg>
);

const homeIcon = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);

const arrowIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
);

export default function LoginSignup({ user, setUser, setIsAuthenticating }) {
  const navigate = useNavigate();
  const [login, setLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");

  const handleLogin = () => {
    // Animate then authenticate
    if (setIsAuthenticating) setIsAuthenticating(true);
    const userData = { email, name: username || email.split('@')[0], workspace: companyName || 'My Workspace' };
    setTimeout(() => {
      if (setUser) setUser(userData);
      if (setIsAuthenticating) setIsAuthenticating(false);
      navigate('/');
    }, 2000);
  };

  const handleSignup = async () => {
    try {
      const response = await axios.post(
        `https://neuroloom.onrender.com/api/auth/signup`,
        { username, email, password, companyName }
      );
      console.log(response.data);
      alert("Account Created Successfully");
      // Auto sign in after signup
      handleLogin();
    } catch (error) {
      console.log("Full Error:", error);
      if (error.response) {
        alert(error.response.data.message || "Signup Failed");
      } else {
        // For demo — allow offline login too
        handleLogin();
      }
    }
  };

  const features = [
    {
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="8" r="4"/><path d="M6 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/>
        </svg>
      ),
      title: 'AI Workforce',
      desc: 'Deploy custom Autobot employees.'
    },
    {
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
        </svg>
      ),
      title: 'Smart Automation',
      desc: 'Connect tools via workflow plugins.'
    },
    {
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
      ),
      title: 'Enterprise Security',
      desc: 'Protect data with private models.'
    },
    {
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      ),
      title: 'Real-time Analytics',
      desc: 'Audit execution steps instantly.'
    },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: '#fff',
      overflow: 'hidden',
      position: 'relative',
      fontFamily: 'Inter, sans-serif',
    }}>
      {/* Back to Landing Button */}
      <button
        onClick={() => navigate("/landing")}
        style={{
          position: 'absolute', top: '24px', left: '24px', zIndex: 50,
          display: 'flex', alignItems: 'center', gap: '8px',
          background: '#ffffff',
          border: '1px solid #e4e4e7',
          color: '#27272a', padding: '9px 16px',
          borderRadius: '8px', fontWeight: 500, fontSize: '13px',
          cursor: 'pointer', transition: 'all 0.15s ease',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = '#f4f4f5'; e.currentTarget.style.borderColor = '#d4d4d8'; }}
        onMouseLeave={e => { e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.borderColor = '#e4e4e7'; }}
      >
        {homeIcon} Back
      </button>

      {/* Left: Input Form Side */}
      <div style={{
        width: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#ffffff',
        padding: '40px',
      }}>
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{ width: '380px' }}
        >
          {/* Brand Logo */}
          <div style={{ marginBottom: '40px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img
              src={neuroloomLogo}
              alt="Neuroloom"
              style={{ width: '44px', height: '44px', objectFit: 'contain', filter: 'drop-shadow(0 2px 8px rgba(79,70,229,0.25))' }}
            />
            <span style={{
              fontSize: '24px', fontWeight: 800, letterSpacing: '-0.5px',
              color: '#18181b'
            }}>
              Neuro<span style={{ color: '#4F46E5' }}>Loom</span>
            </span>
          </div>

          <h1 style={{ fontSize: '32px', fontWeight: 700, color: '#09090b', letterSpacing: '-0.5px', lineHeight: 1.2 }}>
            {login ? 'Welcome back' : 'Create account'}
          </h1>
          <p style={{ color: '#71717a', marginTop: '8px', fontSize: '14px' }}>
            {login ? 'Sign in to your AI-powered workspace.' : 'Start your AI-powered ERP journey.'}
          </p>

          <div style={{ marginTop: '32px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {!login && (
              <LightInput icon={userIcon} placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
            )}
            <LightInput icon={mailIcon} placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} />
            <LightInput icon={lockIcon} placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
            {!login && (
              <LightInput icon={buildingIcon} placeholder="Company name" value={companyName} onChange={e => setCompanyName(e.target.value)} />
            )}

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={login ? handleLogin : handleSignup}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                background: '#4F46E5',
                color: 'white', border: 'none',
                padding: '13px', borderRadius: '10px',
                fontWeight: 600, fontSize: '14px', fontFamily: 'Inter, sans-serif',
                cursor: 'pointer', marginTop: '6px',
                boxShadow: '0 4px 12px rgba(79, 70, 229, 0.2)',
              }}
            >
              <span>{login ? 'Sign In' : 'Create Account'}</span>
              {arrowIcon}
            </motion.button>
          </div>

          <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: '#71717a' }}>
            {login ? "Don't have an account?" : 'Already have an account?'}
            {' '}
            <button
              onClick={() => setLogin(!login)}
              style={{
                color: '#4F46E5', fontWeight: 600, background: 'none',
                border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: '13px',
              }}
            >
              {login ? 'Sign Up' : 'Log In'}
            </button>
          </p>
        </motion.div>
      </div>

      {/* Right: Beautiful Light Showcase Panel */}
      <div style={{
        width: '50%',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #f5f7ff 0%, #eef2ff 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderLeft: '1px solid #e4e4e7',
      }}>
        {/* Subtle decorative circles */}
        <div style={{
          position: 'absolute', top: '-10%', left: '-10%', width: '300px', height: '300px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(129,140,248,0.15) 0%, transparent 70%)', pointerEvents: 'none'
        }} />
        <div style={{
          position: 'absolute', bottom: '-10%', right: '-10%', width: '300px', height: '300px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(167,139,250,0.15) 0%, transparent 70%)', pointerEvents: 'none'
        }} />
        {/* Large background logo watermark */}
        <img
          src={neuroloomLogo}
          alt=""
          style={{
            position: 'absolute', width: '110%', height: '110%',
            objectFit: 'contain', opacity: 0.06,
            pointerEvents: 'none', zIndex: 0,
            top: '-5%', left: '-5%',
          }}
        />

        <div style={{ position: 'relative', zIndex: 2, padding: '40px', textAlign: 'center', maxWidth: '460px' }}>
          {/* Logo Brand Icon */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: '88px', height: '88px', borderRadius: '24px',
            background: '#ffffff',
            border: '1px solid #e4e4e7',
            marginBottom: '20px',
            boxShadow: '0 8px 32px rgba(79,70,229,0.12)',
          }}>
            <img
              src={neuroloomLogo}
              alt="Neuroloom"
              style={{ width: '72px', height: '72px', objectFit: 'contain' }}
            />
          </div>

          <h2 style={{
            fontSize: '36px', fontWeight: 800, letterSpacing: '-1px', color: '#09090b',
            marginBottom: '12px'
          }}>
            Neuroloom
          </h2>

          <p style={{ color: '#71717a', fontSize: '14px', lineHeight: 1.6, marginBottom: '32px' }}>
            The next-generation AI ERP platform that transforms how businesses operate with intelligent automation.
          </p>

          {/* Features list */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {features.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.08 }}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e4e4e7',
                  borderRadius: '12px', padding: '16px',
                  textAlign: 'left',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                }}
              >
                <div style={{ color: '#4F46E5', marginBottom: '8px', display: 'flex', alignItems: 'center' }}>
                  {feat.icon}
                </div>
                <p style={{ fontWeight: 700, color: '#18181b', fontSize: '13px' }}>{feat.title}</p>
                <p style={{ color: '#71717a', fontSize: '11px', marginTop: '4px', lineHeight: 1.4 }}>{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LightInput({ icon, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px',
      background: '#ffffff',
      border: `1px solid ${focused ? '#4F46E5' : '#e4e4e7'}`,
      borderRadius: '10px', padding: '11px 14px',
      transition: 'all 0.15s ease',
      boxShadow: focused ? '0 0 0 3px rgba(79, 70, 229, 0.1)' : 'none',
    }}>
      <span style={{ color: focused ? '#4F46E5' : '#71717a', flexShrink: 0, display: 'flex', alignItems: 'center' }}>
        {icon}
      </span>
      <input
        {...props}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          outline: 'none', border: 'none', background: 'transparent',
          color: '#18181b', fontSize: '13px', width: '100%',
          fontFamily: 'Inter, sans-serif',
        }}
      />
    </div>
  );
}