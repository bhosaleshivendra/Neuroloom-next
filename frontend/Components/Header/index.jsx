import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import neuroloomLogo from '../../src/assets/neuroloom-logo.png';

const pageTitles = {
  "/":              { title: "Command Center",sub: "Your AI Workforce. One Prompt. Unlimited Possibilities." },
  "/agents":        { title: "AI Agents",     sub: "Build and manage your AI team" },
  "/employees":     { title: "AI Agents",     sub: "Build and manage your AI team" },
  "/workflows":     { title: "Workspace",     sub: "Your AI Workforce. One Prompt. Unlimited Possibilities." },
  "/projects":      { title: "Workspace",     sub: "Your AI Workforce. One Prompt. Unlimited Possibilities." },
  "/plugins":       { title: "Plugins",       sub: "Extend your AI capabilities" },
  "/documents":     { title: "Documents",     sub: "AI-generated files and reports" },
  "/analytics":     { title: "Analytics",     sub: "Performance and usage insights" },
  "/notifications": { title: "Notifications", sub: "Updates from your AI workforce" },
  "/settings":      { title: "Settings",      sub: "Workspace configuration" },
};

const Header = ({ agents = [], user, setUser, isAuthenticating, setIsAuthenticating }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const page = pageTitles[location.pathname] ?? pageTitles["/"];

  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleAuth = () => {
    setIsAuthenticating(true);
    setTimeout(() => {
      setIsAuthenticating(false);
      setUser({ 
        name: 'Guest User',
        role: 'Workspace Admin',
        email: 'guest@neuroloom.ai',
        company: 'NeuroLoom Inc.',
        workspace: 'neuroloom-workspace',
        github: 'github.com/guest',
        apiKeys: [
          { id: 1, name: 'OpenAI API Key', value: 'sk-proj-AbCdEfGhIjKlMnOpQrStUvWxYz1234', status: 'Active' },
          { id: 2, name: 'Anthropic API Key', value: 'sk-ant-api03-AbCdEfGhIjKlMnOpQrSt', status: 'Active' }
        ],
        models: ['GPT-4o', 'Claude 3.5', 'Gemini 1.5']
      });
    }, 2500);
  };

  const handleLogout = () => {
    setUser(null);
    setDropdownOpen(false);
  };

  const navigateToSettings = () => {
    navigate('/settings');
    setDropdownOpen(false);
  };

  return (
    <>
      <header style={{
        height: "62px",
        width: "90%",
        maxWidth: "900px",
        margin: "20px auto 10px",
        background: "rgba(255, 255, 255, 0.35)",
        backdropFilter: "blur(30px) saturate(180%)",
        WebkitBackdropFilter: "blur(30px) saturate(180%)",
        border: "1px solid rgba(255, 255, 255, 0.7)",
        borderRadius: "20px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 28px",
        flexShrink: 0,
        fontFamily: "Inter, sans-serif",
        position: "relative", zIndex: 100,
        boxShadow: "0 12px 40px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 1)"
      }}>

        {/* Left */}
        <div>
          <div style={{ fontSize: "16px", fontWeight: 800, color: "var(--text)", letterSpacing: "-0.3px", lineHeight: 1.2 }}>
            {page.title}
          </div>
          <div style={{ fontSize: "11px", color: "var(--text-2)", marginTop: "1px" }}>{page.sub}</div>
        </div>

        {/* Right */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", position: 'relative' }}>

          {/* Notification bell */}
          <button className="btn btn-icon" style={{ position: "relative" }}
            title="Notifications"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <span style={{
              position: "absolute", top: "5px", right: "5px",
              width: "7px", height: "7px", borderRadius: "50%",
              background: "var(--grad)", border: "1.5px solid #fff",
            }} />
          </button>

          {/* Divider */}
          <div style={{ width: "1px", height: "20px", background: "var(--border-1)" }} />

          {/* User Auth */}
          {!user ? (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                onClick={handleAuth}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  background: '#fff', border: '1px solid var(--border-2)', borderRadius: '10px',
                  padding: '6px 14px', fontSize: '13px', fontWeight: 600, color: 'var(--text)',
                  cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#f9f9f9'}
                onMouseLeave={e => e.currentTarget.style.background = '#fff'}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Sign In
              </button>
              <button 
                onClick={handleAuth}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  background: 'var(--blue)', border: '1px solid transparent', borderRadius: '10px',
                  padding: '6px 14px', fontSize: '13px', fontWeight: 600, color: '#fff',
                  cursor: 'pointer', boxShadow: '0 2px 4px rgba(79, 70, 229, 0.25)',
                  transition: 'opacity 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
                onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              >
                Sign Up
              </button>
            </div>
          ) : (
            <div 
              style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", padding: "4px 8px", borderRadius: "12px", transition: "background 0.15s" }}
              onMouseEnter={e => e.currentTarget.style.background = "var(--surface-hover)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              <div style={{
                width: "30px", height: "30px", borderRadius: "10px",
                background: "var(--grad)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "11px", fontWeight: 800, color: "#fff",
                boxShadow: "0 2px 6px rgba(79, 70, 229, 0.25)",
              }}>
                {(user.name || "G").slice(0, 2).toUpperCase()}
              </div>
              <div style={{ lineHeight: 1.2 }}>
                <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--text)" }}>{user.name}</div>
                <div style={{ fontSize: "10px", color: "var(--text-3)" }}>Guest</div>
              </div>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2" strokeLinecap="round" style={{ transform: dropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </div>
          )}

          {/* Dropdown Menu */}
          <AnimatePresence>
            {dropdownOpen && user && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                style={{
                  position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                  background: '#fff', border: '1px solid var(--border-2)', borderRadius: '12px',
                  boxShadow: '0 12px 36px rgba(0,0,0,0.08)', padding: '6px', minWidth: '160px',
                  display: 'flex', flexDirection: 'column', gap: '2px', zIndex: 100
                }}
              >
                <button 
                  onClick={navigateToSettings}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px',
                    background: 'transparent', border: 'none', borderRadius: '8px',
                    fontSize: '13px', fontWeight: 600, color: 'var(--text)', cursor: 'pointer',
                    textAlign: 'left', transition: 'background 0.15s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                  Settings
                </button>
                <div style={{ height: '1px', background: 'var(--border-2)', margin: '2px 6px' }} />
                <button 
                  onClick={handleLogout}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px',
                    background: 'transparent', border: 'none', borderRadius: '8px',
                    fontSize: '13px', fontWeight: 600, color: 'var(--red)', cursor: 'pointer',
                    textAlign: 'left', transition: 'background 0.15s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.08)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                  Log Out
                </button>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </header>
    </>
  );
};

export default Header;