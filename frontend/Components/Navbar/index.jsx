import { useState, useRef, useEffect } from "react";
import neuroloomLogo from "../../src/assets/neuroloom-logo.png";
import { Link, useLocation } from "react-router-dom";

const navLinks = [
  { path: "/",              icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>, label: "Command Center" },
  { path: "/agents",        icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/></svg>, label: "AI Agents" },
  { path: "/workflows",     icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M14 9h5"/><path d="M14 15h5"/></svg>, label: "Workflows" },
  { path: "/plugins",       icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>, label: "Plugins" },
  { path: "/documents",     icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>, label: "Documents" },
  { path: "/analytics",     icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>, label: "Analytics" },
];

const Navbar = () => {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("NeuroLoom");

  return (
    <nav style={{
      width: isCollapsed ? "80px" : "260px",
      background: "rgba(255, 255, 255, 0.8)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      borderRight: "1px solid var(--border)",
      display: "flex", flexDirection: "column",
      padding: isCollapsed ? "24px 12px" : "24px 20px",
      flexShrink: 0, position: "relative", zIndex: 20,
      transition: "width 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), padding 0.3s ease",
      overflowX: "hidden"
    }}>
      
      {/* Collapse Toggle */}
      {!isCollapsed && (
        <button 
          onClick={() => setIsCollapsed(true)}
          style={{
            position: "absolute", top: "28px", right: "20px",
            background: "var(--bg-2)", border: "1px solid var(--border-2)", borderRadius: "8px",
            width: "28px", height: "28px", display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", color: "var(--text-3)", zIndex: 30, transition: "all 0.3s"
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      )}

      {/* Brand (Editable) */}
      <Link to="/" style={{ textDecoration: 'none', display: "flex", alignItems: "center", gap: "12px", marginBottom: "40px", marginTop: "4px", justifyContent: isCollapsed ? "center" : "flex-start" }}>
        <div 
          onClick={() => isCollapsed && setIsCollapsed(false)}
          style={{
            width: "36px", height: "36px", borderRadius: "10px",
            background: "transparent", flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer",
            overflow: "hidden"
          }}>
          <img
            src={neuroloomLogo}
            alt="Neuroloom"
            style={{ width: "36px", height: "36px", objectFit: "contain", filter: "drop-shadow(0 2px 6px rgba(79,70,229,0.3))" }}
          />
        </div>
        {!isCollapsed && (
          <div 
            style={{
              fontSize: "18px", fontWeight: 800, color: "var(--text)", letterSpacing: "-0.5px",
              padding: "2px 4px",
            }}
          >
            {workspaceName}
          </div>
        )}
      </Link>

      {/* Main Links */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px", flex: 1 }}>
        {!isCollapsed && <div className="section-label" style={{ padding: "0 12px", marginBottom: "8px" }}>Menu</div>}
        {navLinks.map((link) => {
          const isActive = location.pathname === link.path || 
                          (link.path === '/workflows' && location.pathname.includes('/workflows')) ||
                          (link.path === '/agents' && location.pathname.includes('/employees'));
                          
          return (
            <Link key={link.path} to={link.path} className={`nav-item ${isActive ? "nav-active" : ""}`}
              style={{
                display: "flex", alignItems: "center", gap: "16px",
                padding: "12px", fontSize: "14px", fontWeight: 500,
                textDecoration: "none", borderRadius: "10px",
                justifyContent: isCollapsed ? "center" : "flex-start",
                transition: "all 0.2s"
              }}
              title={isCollapsed ? link.label : ""}
            >
              <div style={{ color: isActive ? "var(--blue)" : "inherit" }}>{link.icon}</div>
              {!isCollapsed && <span>{link.label}</span>}
            </Link>
          );
        })}
      </div>

      {/* Bottom Links */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        {!isCollapsed && <div className="section-label" style={{ padding: "0 12px", marginBottom: "8px", marginTop: "16px" }}>System</div>}
        
        <Link to="/notifications" className={`nav-item ${location.pathname === "/notifications" ? "nav-active" : ""}`}
          style={{ display: "flex", alignItems: "center", gap: "16px", padding: "12px", fontSize: "14px", fontWeight: 500, textDecoration: "none", borderRadius: "10px", justifyContent: isCollapsed ? "center" : "flex-start" }}
          title={isCollapsed ? "Notifications" : ""}
        >
          <div style={{ position: 'relative' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            {isCollapsed && <div style={{ position: 'absolute', top: '-4px', right: '-4px', width: '8px', height: '8px', background: 'var(--blue)', borderRadius: '50%' }} />}
          </div>
          {!isCollapsed && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flex: 1 }}>
              <span>Notifications</span>
              <span style={{ background: "var(--grad)", color: "#fff", fontSize: "10px", fontWeight: 800, padding: "2px 8px", borderRadius: "99px" }}>3</span>
            </div>
          )}
        </Link>
        
        <Link to="/settings" className={`nav-item ${location.pathname === "/settings" ? "nav-active" : ""}`}
          style={{ display: "flex", alignItems: "center", gap: "16px", padding: "12px", fontSize: "14px", fontWeight: 500, textDecoration: "none", borderRadius: "10px", justifyContent: isCollapsed ? "center" : "flex-start" }}
          title={isCollapsed ? "Settings" : ""}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
          {!isCollapsed && <span>Settings</span>}
        </Link>
      </div>

      {/* Workspace Upgrade Card */}
      {!isCollapsed && (
        <div style={{
          marginTop: "24px", padding: "16px", borderRadius: "14px",
          background: "var(--grad-subtle)", border: "1px solid rgba(79,70,229,0.15)",
        }}>
          <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--blue)", marginBottom: "4px" }}>Pro Plan</div>
          <div style={{ fontSize: "10px", color: "var(--text-2)", marginBottom: "12px", lineHeight: 1.4 }}>Unlock advanced models and unlimited workflows.</div>
          <button className="btn btn-primary" style={{ width: "100%", padding: "6px", fontSize: "11px", borderRadius: "8px" }}>Upgrade</button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;