import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import io from 'socket.io-client';
import neuroloomLogo from '../../src/assets/neuroloom-logo.png';

const EXAMPLES = [
  "Plan onboarding for a new Senior React Engineer.",
  "Create a quarterly financial review across all departments.",
  "Automate the deployment pipeline for microservices.",
  "Design a multi-channel marketing campaign for product launch.",
];

const STAGE_ICONS = {
  "Intent Analysis":            "🧠",
  "Goal Analysis":              "🎯",
  "Context Extraction":         "📂",
  "Requirement Analysis":       "📋",
  "Department Identification":  "🏢",
  "Workflow Planning":          "📐",
  "Manager Creation":           "👔",
  "Worker Creation":            "⚙️",
  "Dependency Analysis":        "🔗",
  "Workflow Graph Generation":  "🌐",
  "Execution Plan":             "📊",
  "Workflow Complete":          "✅",
};

const STAGE_ORDER = Object.keys(STAGE_ICONS);

export default function Home({ user }) {
  const navigate = useNavigate();
  const [prompt, setPrompt]               = useState('');
  const [isExecuting, setIsExecuting]     = useState(false);
  const [planningStages, setPlanningStages] = useState([]);
  const [currentStage, setCurrentStage]   = useState(null);
  const [planningLogs, setPlanningLogs]   = useState([]);
  const [showPlanning, setShowPlanning]   = useState(false);
  const [tempWorkflowId, setTempWorkflowId] = useState(null);

  const [attachedFile, setAttachedFile]   = useState(null);
  const [isRecording, setIsRecording]     = useState(false);
  const fileInputRef   = useRef(null);
  const recognitionRef = useRef(null);
  const socketRef      = useRef(null);
  const logsEndRef     = useRef(null);

  useEffect(() => {
    if (logsEndRef.current) logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [planningLogs]);

  useEffect(() => {
    return () => { if (socketRef.current) socketRef.current.disconnect(); };
  }, []);

  const connectSocketForPlanning = (workflowId) => {
    if (socketRef.current) socketRef.current.disconnect();
    const socket = io('http://localhost:3000');
    socketRef.current = socket;
    socket.on('connect', () => socket.emit('join_workflow', workflowId));
    socket.on('prime_stage', (data) => {
      setCurrentStage(data.stage);
      setPlanningStages(prev => {
        if (prev.find(s => s.stage === data.stage)) return prev;
        return [...prev, { stage: data.stage, message: data.message, timestamp: data.timestamp }];
      });
    });
    socket.on('workflow_log', (data) => setPlanningLogs(prev => [...prev, data]));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAttachedFile({ name: file.name, type: file.type, data: reader.result });
    reader.onerror = () => { alert("Failed to read file"); setAttachedFile(null); };
    reader.readAsDataURL(file);
  };

  const removeFile = () => {
    setAttachedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const toggleRecording = () => {
    if (isRecording) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsRecording(false);
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("Voice input unavailable in this browser."); return; }
    const r = new SR();
    r.continuous = true;
    r.interimResults = true;
    r.onstart  = () => setIsRecording(true);
    r.onresult = (event) => {
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) final += event.results[i][0].transcript;
      }
      if (final) setPrompt(prev => (prev ? prev + ' ' : '') + final.trim());
    };
    r.onerror = () => setIsRecording(false);
    r.onend   = () => setIsRecording(false);
    recognitionRef.current = r;
    r.start();
  };

  const handleExecute = async (overridePrompt) => {
    const finalPrompt = overridePrompt || prompt;
    if (!finalPrompt.trim()) return;

    setPlanningStages([]); setPlanningLogs([]); setCurrentStage(null);
    setIsExecuting(true); setShowPlanning(true);

    try {
      const preRes = await axios.post('http://localhost:3000/api/workflow/preflight', { prompt: finalPrompt }).catch(() => null);
      const preflightId = preRes?.data?.workflowId;
      if (preflightId) { setTempWorkflowId(preflightId); connectSocketForPlanning(preflightId); }

      const res = await axios.post('http://localhost:3000/api/workflow/create',
        { prompt: finalPrompt, file: attachedFile, preflightId },
        { timeout: 120000 }
      );

      const { workflowId, agents, tasks, graph, executionPlan, session } = res.data;
      await new Promise(r => setTimeout(r, 800));
      navigate('/workflows', { state: { workflowId, agents, tasks, graph, executionPlan, session } });

    } catch (e) {
      console.error(e);
      setShowPlanning(false); setIsExecuting(false);
      alert("Failed to start workflow: " + (e.response?.data?.error || e.message));
    }
  };

  const completedStages  = planningStages.map(s => s.stage);
  const progressPercent  = Math.round((completedStages.length / STAGE_ORDER.length) * 100);
  const canSubmit        = !isExecuting && (!!prompt.trim() || !!attachedFile);

  return (
    <>
      {/* ── Planning Overlay ───────────────────────────────────────────── */}
      <AnimatePresence>
        {showPlanning && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              style={{ width: '100%', maxWidth: '660px', background: 'var(--bg-1)', borderRadius: '24px', border: '1px solid var(--border)', boxShadow: '0 40px 80px rgba(0,0,0,0.5)', overflow: 'hidden' }}
            >
              {/* Header */}
              <div style={{ padding: '24px 28px 18px', borderBottom: '1px solid var(--border)', background: 'var(--bg-2)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'linear-gradient(135deg, #6366f1, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>🧠</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text)' }}>Prime is Planning</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-2)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {currentStage ? `↳ ${currentStage}` : 'Initializing AI workforce...'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: '22px', fontWeight: 800, color: '#6366f1' }}>{progressPercent}%</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-faint)' }}>complete</div>
                  </div>
                </div>
                {/* Progress bar */}
                <div style={{ marginTop: '14px', height: '4px', background: 'var(--bg-0)', borderRadius: '4px', overflow: 'hidden' }}>
                  <motion.div
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 0.5 }}
                    style={{ height: '100%', background: 'linear-gradient(90deg, #6366f1, #a855f7)', borderRadius: '4px' }}
                  />
                </div>
              </div>

              {/* Stage pipeline */}
              <div style={{ padding: '16px 28px', display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
                {STAGE_ORDER.map((stageName, i) => {
                  const done   = completedStages.includes(stageName);
                  const active = currentStage === stageName;
                  return (
                    <motion.div
                      key={stageName}
                      initial={{ opacity: 0.3 }}
                      animate={{ opacity: done || active ? 1 : 0.3 }}
                      style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
                    >
                      <div style={{
                        width: 26, height: 26, borderRadius: '7px', flexShrink: 0,
                        background: done ? '#22c55e18' : active ? '#6366f118' : 'var(--bg-2)',
                        border: `1.5px solid ${done ? '#22c55e' : active ? '#6366f1' : 'var(--border)'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: done ? '13px' : '11px', fontWeight: 700,
                        color: done ? '#22c55e' : active ? '#6366f1' : 'var(--text-faint)'
                      }}>
                        {done ? '✓' : active ? (
                          <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}>⟳</motion.span>
                        ) : i + 1}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1 }}>
                        <span style={{ fontSize: '13px' }}>{STAGE_ICONS[stageName]}</span>
                        <span style={{ fontSize: '12px', fontWeight: active ? 700 : done ? 600 : 400, color: done ? '#22c55e' : active ? '#6366f1' : 'var(--text-2)' }}>
                          {stageName}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Live log terminal */}
              <div style={{ margin: '0 28px 24px', background: '#0a0a0f', borderRadius: '12px', border: '1px solid var(--border)', padding: '12px 14px', maxHeight: '110px', overflowY: 'auto', fontFamily: 'monospace', fontSize: '11px' }}>
                {planningLogs.length === 0 ? (
                  <span style={{ color: 'rgba(255,255,255,0.25)' }}>Waiting for Prime...</span>
                ) : planningLogs.slice(-20).map((log, i) => (
                  <div key={i} style={{ marginBottom: '2px', lineHeight: 1.5, color: log.type === 'error' ? '#f87171' : log.type === 'success' ? '#4ade80' : log.type === 'warning' ? '#fbbf24' : 'rgba(255,255,255,0.6)' }}>
                    <span style={{ color: 'rgba(255,255,255,0.2)', marginRight: '8px' }}>{new Date(log.timestamp).toLocaleTimeString()}</span>
                    {log.message}
                  </div>
                ))}
                <div ref={logsEndRef} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Command Center ─────────────────────────────────────────────── */}
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>

        {/* Logo + Headline */}
        <motion.img src={neuroloomLogo} alt="Neuroloom"
          initial={{ opacity: 0, scale: 0.8, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          style={{ width: 72, height: 72, marginBottom: 28, filter: 'drop-shadow(0 0 18px rgba(99,102,241,0.45))' }}
        />
        <motion.h1
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          style={{ fontSize: '30px', fontWeight: 800, color: 'var(--text)', marginBottom: '8px', textAlign: 'center', letterSpacing: '-0.5px' }}
        >
          What would you like to automate?
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          style={{ fontSize: '14px', color: 'var(--text-2)', marginBottom: '32px', textAlign: 'center' }}
        >
          Prime will design a complete AI workforce for your task.
        </motion.p>

        {/* ── Input Card ─────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          style={{ width: '100%', maxWidth: '760px', background: 'var(--bg-1)', borderRadius: '20px', border: '1px solid var(--border)', boxShadow: '0 8px 32px rgba(0,0,0,0.08)', overflow: 'hidden' }}
        >
          {/* Text area */}
          <textarea
            className="input-dark"
            placeholder="Describe your workflow in natural language..."
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleExecute(); }}
            disabled={isExecuting}
            style={{
              width: '100%', height: '120px',
              padding: '20px 20px 12px',
              fontSize: '15px', lineHeight: '1.65', resize: 'none',
              background: 'transparent', border: 'none', outline: 'none',
              color: 'var(--text)', borderRadius: '0', boxSizing: 'border-box',
              fontFamily: 'inherit'
            }}
          />

          {/* Attached file chip */}
          {attachedFile && (
            <div style={{ padding: '0 16px 8px', display: 'flex' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--bg-2)', padding: '4px 10px 4px 8px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '12px', color: 'var(--text)' }}>
                <span>📎</span>
                <span style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{attachedFile.name}</span>
                <button onClick={removeFile} style={{ background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer', fontSize: '14px', lineHeight: 1, padding: '0 0 0 4px' }}>×</button>
              </div>
            </div>
          )}

          {/* Bottom action row */}
          <div style={{ padding: '10px 16px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-2)' }}>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} accept=".pdf,.docx,.txt,.csv,.json,.md,image/*" />

            <button className="btn btn-ghost"
              style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '12px', color: 'var(--text-2)', display: 'flex', alignItems: 'center', gap: '4px' }}
              onClick={() => fileInputRef.current?.click()} disabled={isExecuting}
            >
              <span>📎</span> Attach
            </button>

            <button className="btn btn-ghost"
              style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px', color: isRecording ? '#ef4444' : 'var(--text-2)' }}
              onClick={toggleRecording} disabled={isExecuting}
            >
              <span>🎤</span> {isRecording ? 'Stop' : 'Voice'}
            </button>

            <div style={{ flex: 1 }} />

            <span style={{ fontSize: '11px', color: 'var(--text-faint)' }}>⌘ Enter</span>

            <button className="btn btn-primary"
              style={{ padding: '8px 24px', borderRadius: '10px', fontSize: '13px', fontWeight: 700, opacity: canSubmit ? 1 : 0.5, cursor: canSubmit ? 'pointer' : 'not-allowed' }}
              onClick={() => handleExecute()} disabled={!canSubmit}
            >
              {isExecuting ? '⏳ Planning…' : '🚀 Execute'}
            </button>
          </div>
        </motion.div>

        {/* ── Example prompts ─────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}
          style={{ marginTop: '24px', width: '100%', maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '8px' }}
        >
          <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-faint)', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '4px' }}>Try an example</div>
          <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: '8px' }}>
            {EXAMPLES.map((ex, i) => (
              <button
                key={i}
                className="btn btn-outline"
                style={{ padding: '7px 14px', borderRadius: '10px', fontSize: '12px', color: 'var(--text-2)', background: 'var(--bg-1)', textAlign: 'left', border: '1px solid var(--border)', cursor: 'pointer', lineHeight: '1.4', flex: '1 1 45%' }}
                onClick={() => setPrompt(ex)} disabled={isExecuting}
              >
                {ex}
              </button>
            ))}
          </div>
        </motion.div>

      </div>
    </>
  );
}
