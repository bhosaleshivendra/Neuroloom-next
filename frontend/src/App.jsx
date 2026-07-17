import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from '../Components/Navbar';
import Header from '../Components/Header';
import Home from '../Components/Home';
import Workflows from '../Components/Workflows';
import Employees from '../Components/Employees';
import Plugins from '../Components/Plugins';
import Documents from '../Components/Documents';
import Analytics from '../Components/Analytics';
import Notifications from '../Components/Notifications';
import Settings from '../Components/Settings';
import Landing from '../Components/Pages/Landing';
import LoginSignup from '../Components/Pages/LoginSignup';
import './App.css';
import CursorGrid from '../Components/CursorGrid';
import { motion, AnimatePresence } from 'framer-motion';
import neuroloomLogo from './assets/neuroloom-logo.png';
import { useState, useEffect } from 'react';

/* ─── Subtle animated grid background (dashboard only) ─── */
const Background = () => (
  <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden', background: '#ffffff' }}>
    <CursorGrid
      cellSize={60}
      color="#6366f1"
      radius={130}
      falloff="smooth"
      holdTime={300}
      fadeDuration={600}
      lineWidth={1.0}
      maxOpacity={0.18}
      fillOpacity={0.02}
      gridOpacity={0.02}
      cellRadius={6}
      clickPulse={true}
      pulseSpeed={500}
    />
    <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '50%', height: '50%', background: 'radial-gradient(circle, rgba(79, 70, 229, 0.08) 0%, rgba(79, 70, 229, 0) 70%)', filter: 'blur(80px)' }} />
    <div style={{ position: 'absolute', top: '20%', right: '-5%', width: '40%', height: '60%', background: 'radial-gradient(circle, rgba(147, 51, 234, 0.06) 0%, rgba(147, 51, 234, 0) 70%)', filter: 'blur(80px)' }} />
    <div style={{ position: 'absolute', bottom: '-10%', left: '20%', width: '60%', height: '50%', background: 'radial-gradient(circle, rgba(6, 182, 212, 0.05) 0%, rgba(6, 182, 212, 0) 70%)', filter: 'blur(80px)' }} />
  </div>
);

const initialAgents = [
  { id: '1', name: 'Optimus', role: 'DevOps Architect',    status: 'online', model: 'GPT-4o',     avatar: 'OP', color: '#6366f1', tasksCompleted: 341, eta: 'Active', project: 'NeuroLoom Alpha', subAgents: ['CI/CD Runner', 'Log Monitor'], plugins: ['github', 'slack'] },
  { id: '2', name: 'Atlas',   role: 'Backend Engineer',    status: 'online', model: 'Claude 3.5', avatar: 'AT', color: '#a855f7', tasksCompleted: 219, eta: 'Active', project: 'Core API Revamp', subAgents: ['Database Optimizer'], plugins: ['docs', 'jira'] },
  { id: '3', name: 'Cipher',  role: 'QA Testing Expert',   status: 'idle',   model: 'GPT-4o',     avatar: 'CP', color: '#f59e0b', tasksCompleted: 114, eta: 'Idle',   project: 'NeuroLoom Alpha', subAgents: ['E2E Tester', 'Unit Test Gen'], plugins: ['github'] },
  { id: '4', name: 'Nexus',   role: 'Tech HR Specialist',  status: 'online', model: 'Gemini 1.5', avatar: 'NX', color: '#10b981', tasksCompleted: 58,  eta: 'Active', project: 'Q3 Recruitment',  subAgents: ['Resume Screener'], plugins: ['drive', 'teams'] },
];

/* ─── Protected route wrapper ─── */
function ProtectedRoute({ user, children }) {
  if (!user) return <Navigate to="/landing" replace />;
  return children;
}

function App() {
  const [agents, setAgents] = useState([]);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  
  useEffect(() => {
    fetch('http://localhost:3000/api/agents/templates')
      .then(res => res.json())
      .then(data => {
        // Map backend schema to frontend expectations if necessary
        const mapped = data.map(t => ({
          id: t._id,
          name: t.name,
          role: t.role,
          status: 'online',
          model: t.model,
          avatar: t.name.substring(0, 2).toUpperCase(),
          color: '#6366f1',
          tasksCompleted: 0,
          eta: 'Idle',
          project: '',
          subAgents: [],
          plugins: t.assignedTools || []
        }));
        setAgents(mapped);
      })
      .catch(console.error);
  }, []);

  const [user, setUserState] = useState(() => {
    try {
      const saved = localStorage.getItem('neuroloom_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const setUser = (newUser) => {
    setUserState(newUser);
    if (newUser) {
      localStorage.setItem('neuroloom_user', JSON.stringify(newUser));
    } else {
      localStorage.removeItem('neuroloom_user');
    }
  };

  return (
    <Router>
      <Routes>
        {/* ── Public routes (no sidebar/header) ── */}
        <Route
          path="/landing"
          element={user ? <Navigate to="/" replace /> : <Landing setUser={setUser} />}
        />
        <Route
          path="/login"
          element={
            user
              ? <Navigate to="/" replace />
              : <LoginSignup user={user} setUser={setUser} setIsAuthenticating={setIsAuthenticating} />
          }
        />

        {/* ── Protected dashboard routes ── */}
        <Route
          path="/*"
          element={
            <ProtectedRoute user={user}>
              <div style={{ display: 'flex', height: '100vh', width: '100vw', position: 'relative' }}>
                <Background />
                <Navbar user={user} setUser={setUser} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 10, minWidth: 0 }}>
                  <Header agents={agents} user={user} setUser={setUser} isAuthenticating={isAuthenticating} setIsAuthenticating={setIsAuthenticating} />
                  <main style={{ flex: 1, overflowY: 'auto' }}>
                    <Routes>
                      <Route path="/"              element={<Home agents={agents} setAgents={setAgents} user={user} setUser={setUser} />} />
                      <Route path="/workflows"     element={<Workflows agents={agents} setAgents={setAgents} />} />
                      <Route path="/agents"        element={<Employees agents={agents} setAgents={setAgents} />} />
                      <Route path="/plugins"       element={<Plugins />} />
                      <Route path="/documents"     element={<Documents />} />
                      <Route path="/analytics"     element={<Analytics />} />
                      <Route path="/notifications" element={<Notifications />} />
                      <Route path="/settings"      element={<Settings user={user} setUser={setUser} />} />
                      <Route path="*"              element={<Navigate to="/" replace />} />
                    </Routes>
                  </main>
                </div>

                {/* Full-screen auth loading overlay */}
                <AnimatePresence>
                  {isAuthenticating && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(9, 9, 11, 0.9)', backdropFilter: 'blur(20px)',
                        zIndex: 99999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', fontFamily: 'Inter, sans-serif'
                      }}
                    >
                      <motion.img
                        src={neuroloomLogo}
                        alt="Neuroloom"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
                        transition={{ duration: 0.6, y: { repeat: Infinity, duration: 3, ease: 'easeInOut' } }}
                        style={{ width: '100px', height: '100px', objectFit: 'contain', marginBottom: '24px', filter: 'drop-shadow(0 0 30px rgba(139,92,246,0.6))' }}
                      />
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                        style={{ width: '64px', height: '64px', borderRadius: '50%', border: '3px solid rgba(255,255,255,0.08)', borderTopColor: '#6366f1', borderRightColor: '#a855f7', marginBottom: '32px' }}
                      />
                      <motion.h2
                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                        style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 12px 0', letterSpacing: '1px', color: '#f4f4f5' }}
                      >
                        Authenticating System
                      </motion.h2>
                      <motion.p
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
                        style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', fontFamily: 'monospace' }}
                      >
                        [ Establishing secure handshake with Google OAuth... ]
                      </motion.p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;