import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import io from 'socket.io-client';
import {
  ReactFlow, useNodesState, useEdgesState,
  Controls, Background, Handle, Position,
  BackgroundVariant, ReactFlowProvider, MarkerType
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

// ─── Design Tokens ──────────────────────────────────────────────────────────
const C = {
  indigo: '#6366f1', purple: '#a855f7', green: '#22c55e',
  orange: '#f97316', amber: '#f59e0b', red: '#ef4444',
  blue: '#3b82f6', gray: '#6b7280', cyan: '#06b6d4'
};

const STATUS_COLORS = {
  Pending: C.gray, Planning: C.blue, ReviewPending: C.cyan,
  Running: C.amber, Completed: C.green, Failed: C.red,
  Cancelled: C.gray, 'Waiting Approval': C.purple, Waiting: C.purple, Disabled: C.gray
};

const TYPE_COLORS = { Prime: C.indigo, Manager: C.blue, Worker: C.purple };
const TYPE_ICONS  = { Prime: '👑', Manager: '👔', Worker: '⚙️' };

const PROVIDERS = ['gemini', 'openai', 'claude', 'grok', 'openrouter', 'ollama'];
const ALL_TOOLS = ['web_search', 'file_reader', 'document_reader', 'knowledge_base', 'database_query', 'calculator', 'email', 'code_executor'];

const API = 'http://localhost:3000';

// ─── Agent Node Component ────────────────────────────────────────────────────
const AgentNode = ({ data, selected }) => {
  const statusColor = STATUS_COLORS[data.status] || C.gray;
  const typeColor   = TYPE_COLORS[data.type]   || C.gray;
  const isRunning   = data.status === 'Running';
  return (
    <div style={{
      background: '#fff', borderRadius: '14px',
      border: `2px solid ${selected ? typeColor : statusColor + '60'}`,
      padding: '14px 16px', width: '220px',
      boxShadow: selected ? `0 0 0 3px ${typeColor}20, 0 8px 24px rgba(0,0,0,0.08)` : '0 4px 12px rgba(0,0,0,0.06)',
      transition: 'all 0.2s ease', cursor: 'pointer'
    }}>
      <Handle type="target" position={Position.Top} style={{ background: '#d1d5db', border: 'none', width: 8, height: 8 }} />
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
        <div style={{ width: 34, height: 34, borderRadius: '9px', flexShrink: 0, background: `${typeColor}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>
          {TYPE_ICONS[data.type] || '🤖'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {data.label}
            </div>
            <div style={{ width: 7, height: 7, borderRadius: '50%', flexShrink: 0, background: statusColor, animation: isRunning ? 'pulse 1.5s infinite' : 'none' }} />
          </div>
          <div style={{ fontSize: '10px', color: '#64748b', marginTop: '1px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{data.role}</div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '4px', marginTop: '10px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '9px', padding: '2px 6px', background: `${typeColor}15`, color: typeColor, borderRadius: '6px', fontWeight: 600 }}>{data.type}</span>
        {data.model && data.model !== 'default' && <span style={{ fontSize: '9px', padding: '2px 6px', background: '#f1f5f9', color: '#64748b', borderRadius: '6px' }}>{data.model.split('-').slice(0, 2).join('-')}</span>}
        {data.toolCount > 0 && <span style={{ fontSize: '9px', padding: '2px 6px', background: '#f1f5f9', color: '#64748b', borderRadius: '6px' }}>🔧 {data.toolCount}</span>}
      </div>
      <Handle type="source" position={Position.Bottom} style={{ background: '#d1d5db', border: 'none', width: 8, height: 8 }} />
    </div>
  );
};
const nodeTypes = { agentNode: AgentNode };

// ─── Helper: build graph from agents ─────────────────────────────────────────
function buildGraph(agentList) {
  const n = [], e = [];
  const prime    = agentList.find(a => a.type === 'Prime');
  const managers = agentList.filter(a => a.type === 'Manager');
  const workers  = agentList.filter(a => a.type === 'Worker');
  const X = 280;
  const cx = Math.max(managers.length, workers.length, 1) * X / 2;

  const makeN = (a, x, y) => ({
    id: a._id, type: 'agentNode', position: { x, y },
    data: { id: a._id, label: a.name, role: a.role, type: a.type, status: a.status || 'Pending', model: a.model, provider: a.provider, toolCount: (a.assignedTools || []).length }
  });

  if (prime) n.push(makeN(prime, cx - 110, 40));
  managers.forEach((m, i) => {
    const x = (i - (managers.length - 1) / 2) * X + cx - 110;
    n.push(makeN(m, x, 260));
    if (prime) e.push({ id: `e-p-${m._id}`, source: prime._id, target: m._id, animated: false, style: { stroke: C.indigo, strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: C.indigo } });
  });
  workers.forEach((w, i) => {
    const x = (i - (workers.length - 1) / 2) * X + cx - 110;
    n.push(makeN(w, x, 480));
    if (w.parentAgentId) e.push({ id: `e-${w.parentAgentId}-${w._id}`, source: w.parentAgentId.toString(), target: w._id, animated: false, style: { stroke: C.purple, strokeWidth: 1.5, strokeDasharray: '4 2' }, markerEnd: { type: MarkerType.ArrowClosed, color: C.purple } });
  });
  return { nodes: n, edges: e };
}

// ─── Main Workflow Studio ────────────────────────────────────────────────────
export default function Workflows() {
  const navigate = useNavigate();
  const location = useLocation();
  const locState = location.state || {};

  const workflowId       = locState.workflowId  || null;
  const skipReview       = !!locState.skipReview;

  // ── Core workflow state ──────────────────────────────────────────────────
  const [sessionData,      setSessionData]      = useState(null);
  const [agents,           setAgents]           = useState([]);
  const [tasks,            setTasks]            = useState([]);
  const [logs,             setLogs]             = useState([]);
  const [wfStatus,         setWfStatus]         = useState('Pending');
  const [validationResult, setValidationResult] = useState(null);
  const [loading,          setLoading]          = useState(false);
  const [loadError,        setLoadError]        = useState(null);

  // ── Graph state ──────────────────────────────────────────────────────────
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // ── UI state ─────────────────────────────────────────────────────────────
  const [selectedId,      setSelectedId]      = useState(null);
  const [editingAgent,    setEditingAgent]     = useState(null);
  const [consoleExpanded, setConsoleExpanded]  = useState(true);
  const [waitingTasks,    setWaitingTasks]     = useState([]);
  const [showReview,      setShowReview]       = useState(false);

  // ── Global sidebar state ─────────────────────────────────────────────────
  const [projects,          setProjects]         = useState([]);
  const [selectedProjectId, setSelectedProjectId]= useState(locState.projectId || null);
  const [templates,         setTemplates]        = useState([]);

  const logsEndRef = useRef(null);
  const socketRef  = useRef(null);

  // ── Auto-scroll console ───────────────────────────────────────────────────
  useEffect(() => {
    if (logsEndRef.current && consoleExpanded) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, consoleExpanded]);

  // ── Load projects + templates on mount ────────────────────────────────────
  useEffect(() => {
    axios.get(`${API}/api/projects`).then(r => {
      setProjects(r.data || []);
    }).catch(console.error);

    axios.get(`${API}/api/agents/templates`).then(r => {
      setTemplates(r.data || []);
    }).catch(console.error);
  }, []);

  // ── Core workspace loader — runs whenever workflowId changes ──────────────
  useEffect(() => {
    // Disconnect previous socket
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }

    if (!workflowId) return;

    // Reset all workflow-specific state before loading new workspace
    setAgents([]);
    setTasks([]);
    setLogs([]);
    setNodes([]);
    setEdges([]);
    setSessionData(null);
    setWfStatus('Pending');
    setValidationResult(null);
    setSelectedId(null);
    setEditingAgent(null);
    setWaitingTasks([]);
    setShowReview(false);
    setLoadError(null);

    // If agents were passed via router state (Command Center flow), use them directly
    if (locState.agents?.length) {
      const { nodes: n, edges: e } = buildGraph(locState.agents);
      setAgents(locState.agents);
      setTasks(locState.tasks   || []);
      setSessionData(locState.session  || null);
      setWfStatus(locState.session?.status || 'Pending');
      setNodes(n);
      setEdges(e);
      // Show review only for AI-generated workflows (not project workspaces)
      if (!skipReview && locState.session) {
        setShowReview(true);
      }
    } else {
      // Fetch from backend
      setLoading(true);
      axios.get(`${API}/api/workflow/${workflowId}/tree`)
        .then(res => {
          const { workflow, agents: a, tasks: t, session } = res.data;
          const agentList = a || [];
          const taskList  = t || [];
          const { nodes: n, edges: e } = buildGraph(agentList);

          setAgents(agentList);
          setTasks(taskList);
          setSessionData(session || null);
          setWfStatus(workflow?.status || 'Pending');
          setValidationResult(session?.validationResult || null);
          setNodes(n);
          setEdges(e);

          // Review only for AI-generated workflows that haven't been approved
          const isAIWorkflow = session?.prompt && session.prompt !== 'Project Workspace';
          if (!skipReview && isAIWorkflow && workflow?.status === 'Pending' && !session?.reviewApproved) {
            setShowReview(true);
          }

          console.log(`[Workspace] Loaded — Agents: ${agentList.length}, Tasks: ${taskList.length}, Nodes: ${n.length}`);
        })
        .catch(err => {
          console.error('[Workspace] Tree fetch failed:', err);
          setLoadError(err.message || 'Failed to load workspace');
        })
        .finally(() => setLoading(false));
    }

    // Fetch logs
    axios.get(`${API}/api/workflow/${workflowId}/logs`)
      .then(r => setLogs(r.data || []))
      .catch(console.error);

    // ── WebSocket setup ─────────────────────────────────────────────────────
    const sock = io(API);
    socketRef.current = sock;

    sock.on('connect', () => sock.emit('join_workflow', workflowId));

    sock.on('workflow_log',      d => setLogs(prev => [...prev, d]));
    sock.on('workflow_status',   d => { setWfStatus(d.status); if (d.status === 'Running') setShowReview(false); });
    sock.on('validation_result', d => setValidationResult(d));

    sock.on('workflow_tree_ready', d => {
      if (d.agents) {
        const { nodes: n, edges: e } = buildGraph(d.agents);
        setAgents(d.agents); setNodes(n); setEdges(e);
      }
      if (d.tasks)   setTasks(d.tasks);
      if (d.session) setSessionData(d.session);
    });

    sock.on('agent_created', d => {
      setAgents(prev => {
        const next = [...prev, d.agent];
        const { nodes: n, edges: e } = buildGraph(next);
        setNodes(n); setEdges(e);
        return next;
      });
    });

    sock.on('agent_deleted', d => {
      setAgents(prev => {
        const next = prev.filter(a => a._id !== d.agentId);
        const { nodes: n, edges: e } = buildGraph(next);
        setNodes(n); setEdges(e);
        return next;
      });
    });

    sock.on('agent_updated', d => {
      setAgents(prev => prev.map(a => a._id === d.agent._id ? d.agent : a));
      setNodes(nds => nds.map(n => n.id === d.agent._id
        ? { ...n, data: { ...n.data, label: d.agent.name, role: d.agent.role, model: d.agent.model, status: d.agent.status } }
        : n
      ));
    });

    sock.on('task_status', d => {
      setTasks(prev => prev.map(t => t._id === d.taskId ? { ...t, status: d.status } : t));
      if (d.status === 'Waiting Approval') setWaitingTasks(prev => prev.find(t => t.taskId === d.taskId) ? prev : [...prev, d]);
      else setWaitingTasks(prev => prev.filter(t => t.taskId !== d.taskId));
    });

    return () => { sock.disconnect(); socketRef.current = null; };
  }, [workflowId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Graph interaction handlers ────────────────────────────────────────────
  const selectAgent = useCallback((id) => {
    setSelectedId(id);
    setEditingAgent(id ? (prev_agents => ({ ...prev_agents.find(a => a._id === id) })) : null);
  }, []);

  // We need agents in scope for selectAgent, so use a ref to avoid stale closure
  const agentsRef = useRef(agents);
  useEffect(() => { agentsRef.current = agents; }, [agents]);

  const handleNodeClick = useCallback((_, node) => {
    setSelectedId(node.id);
    setEditingAgent({ ...agentsRef.current.find(a => a._id === node.id) });
  }, []);

  const saveProperties = async () => {
    if (!editingAgent) return;
    try {
      const res = await axios.patch(`${API}/api/agents/${editingAgent._id}`, editingAgent);
      setAgents(prev => prev.map(a => a._id === res.data._id ? res.data : a));
      setEditingAgent(res.data);
      setNodes(nds => nds.map(n => n.id === res.data._id
        ? { ...n, data: { ...n.data, label: res.data.name, role: res.data.role, model: res.data.model } }
        : n
      ));
    } catch (err) { alert('Save failed: ' + err.message); }
  };

  const startExecution = async () => {
    try { setShowReview(false); await axios.post(`${API}/api/workflow/execute`, { workflowId }); }
    catch (err) { console.error(err); }
  };

  const runValidation = async () => {
    try { await axios.post(`${API}/api/workflow/${workflowId}/validate`); }
    catch (err) { console.error(err); }
  };

  const onConnect = useCallback(async (params) => {
    const newEdge = {
      id: `e-${params.source}-${params.target}`,
      source: params.source, target: params.target,
      animated: false, style: { stroke: C.blue, strokeWidth: 1.5 },
      markerEnd: { type: MarkerType.ArrowClosed, color: C.blue }
    };
    setEdges(eds => [...eds.filter(e => e.target !== params.target), newEdge]);
    try {
      await axios.patch(`${API}/api/agents/${params.target}`, { parentAgentId: params.source });
    } catch (err) {
      setEdges(eds => eds.filter(e => e.id !== newEdge.id));
      console.error('Connect failed:', err);
    }
  }, [setEdges]);

  const onDragOver = useCallback(e => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }, []);

  const onDrop = useCallback(async (event) => {
    event.preventDefault();
    const templateId = event.dataTransfer.getData('application/reactflow');
    if (!templateId || !workflowId) return;
    const template = templates.find(t => t._id === templateId);
    if (!template) return;
    try {
      const res = await axios.post(`${API}/api/agents`, {
        workflowId, projectId: selectedProjectId,
        name: template.name, role: template.role, type: template.type,
        model: template.model || 'default', provider: template.provider || 'gemini',
        assignedTools: template.assignedTools || [], systemPrompt: template.systemPrompt || ''
      });
      setAgents(prev => {
        const next = [...prev, res.data];
        const { nodes: n, edges: e } = buildGraph(next);
        setNodes(n); setEdges(e);
        return next;
      });
    } catch (err) { console.error('Drop failed:', err); }
  }, [workflowId, selectedProjectId, templates, setNodes, setEdges]);

  // ── Project management ────────────────────────────────────────────────────
  const createProject = async () => {
    const name = window.prompt('Enter Project Name:');
    if (!name) return;
    try {
      const res = await axios.post(`${API}/api/projects`, { name, description: 'New AI Project Workspace' });
      setProjects(prev => [res.data, ...prev]);
    } catch (err) { console.error(err); }
  };

  const openProjectWorkspace = (projectId) => {
    setSelectedProjectId(projectId);
    axios.get(`${API}/api/workflow?projectId=${projectId}`).then(res => {
      if (res.data && res.data.length > 0) {
        navigate('/workflows', { state: { workflowId: res.data[0]._id, projectId, skipReview: true } });
      } else {
        axios.post(`${API}/api/workflow/empty`, { projectId }).then(r => {
          navigate('/workflows', { state: { workflowId: r.data.workflowId, projectId, skipReview: true } });
        }).catch(console.error);
      }
    }).catch(console.error);
  };

  const deleteProject = async (e, projectId) => {
    e.preventDefault(); e.stopPropagation();
    if (!window.confirm('Delete this project?')) return;
    try {
      await axios.delete(`${API}/api/projects/${projectId}`);
      setProjects(prev => prev.filter(p => p._id !== projectId));
      if (selectedProjectId === projectId) setSelectedProjectId(null);
    } catch (err) { alert('Delete failed'); }
  };

  // ── RENDER: Loading ───────────────────────────────────────────────────────
  if (workflowId && loading) {
    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', background: 'var(--bg-0)' }}>
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
          style={{ width: 48, height: 48, borderRadius: '50%', border: '3px solid var(--border)', borderTopColor: C.indigo }}
        />
        <span style={{ fontSize: '14px', color: 'var(--text-2)' }}>Loading workspace…</span>
      </div>
    );
  }

  // ── RENDER: Error ─────────────────────────────────────────────────────────
  if (workflowId && loadError) {
    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', background: 'var(--bg-0)' }}>
        <div style={{ fontSize: '32px' }}>⚠️</div>
        <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)' }}>Failed to load workspace</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-2)' }}>{loadError}</p>
        <button className="btn btn-primary" onClick={() => { setLoadError(null); setLoading(true); navigate(0); }}>Retry</button>
        <button className="btn btn-ghost" style={{ fontSize: '12px' }} onClick={() => navigate('/workflows', { state: {} })}>← Back to Projects</button>
      </div>
    );
  }

  // ── RENDER: Projects Dashboard (no workflow selected) ─────────────────────
  if (!workflowId) {
    return (
      <div style={{ height: '100%', background: 'var(--bg-0)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text)' }}>Projects</h1>
              <p style={{ color: 'var(--text-2)' }}>Select a project workspace or create a new one.</p>
            </div>
            <button className="btn btn-primary" onClick={createProject} style={{ padding: '10px 20px', borderRadius: '8px', fontWeight: 600 }}>
              + New Project
            </button>
          </div>

          {projects.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '300px', gap: '12px', color: 'var(--text-faint)', border: '1px dashed var(--border)', borderRadius: '16px' }}>
              <div style={{ fontSize: '32px' }}>🗂️</div>
              <p>No projects yet. Click "New Project" to get started.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
              {projects.map(p => (
                <div key={p._id} onClick={() => openProjectWorkspace(p._id)}
                  style={{ background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px', cursor: 'pointer', transition: 'border-color 0.2s', position: 'relative' }}
                  onMouseOver={e => e.currentTarget.style.borderColor = C.indigo}
                  onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', marginBottom: '8px' }}>{p.name}</div>
                    <button onClick={e => deleteProject(e, p._id)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--text-faint)', cursor: 'pointer', fontSize: '14px', transition: 'color 0.2s', padding: '2px 6px' }}
                      onMouseOver={e => e.currentTarget.style.color = C.red}
                      onMouseOut={e => e.currentTarget.style.color = 'var(--text-faint)'}
                      title="Delete Project"
                    >✖</button>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-2)', marginBottom: '16px' }}>{p.description || 'Project workspace'}</div>
                  <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--text-faint)' }}>
                    <span>{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : '—'}</span>
                    <span>•</span>
                    <span>{p.workflowCount || 0} Workflows</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── RENDER: Workflow Studio ───────────────────────────────────────────────
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-0)', overflow: 'hidden' }}>

      {/* TOP BAR */}
      <div style={{ height: '52px', borderBottom: '1px solid var(--border)', background: 'var(--bg-1)', display: 'flex', alignItems: 'center', padding: '0 20px', gap: '16px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: wfStatus === 'Running' ? C.amber : wfStatus === 'Completed' ? C.green : wfStatus === 'Failed' ? C.red : C.gray, animation: wfStatus === 'Running' ? 'pulse 2s infinite' : 'none' }} />
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)' }}>Workflow Studio</span>
          <select className="input-dark"
            style={{ padding: '4px 8px', fontSize: '11px', borderRadius: '6px', marginLeft: '10px', width: '160px', background: 'var(--bg-2)', border: '1px solid var(--border)', color: 'var(--text)' }}
            value={selectedProjectId || ''}
            onChange={e => openProjectWorkspace(e.target.value)}
          >
            <option value="" disabled>Switch Project</option>
            {projects.map(p => (<option key={p._id} value={p._id}>{p.name}</option>))}
          </select>
          <span style={{ fontSize: '11px', color: 'var(--text-2)', background: 'var(--bg-2)', padding: '2px 8px', borderRadius: '6px' }}>{wfStatus}</span>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button className="btn btn-ghost" style={{ fontSize: '12px', padding: '4px 10px' }} onClick={() => navigate('/workflows', { state: {} })}>← Projects</button>
          {(wfStatus === 'ReviewPending' || wfStatus === 'Pending') && (
            <button className="btn btn-outline" style={{ padding: '6px 14px', fontSize: '12px' }} onClick={() => setShowReview(s => !s)}>
              {showReview ? 'Hide Review' : 'Show Review'}
            </button>
          )}
          {(wfStatus === 'ReviewPending' || wfStatus === 'Pending' || wfStatus === 'Paused') && (
            <button className="btn btn-primary" style={{ padding: '6px 18px', fontSize: '12px', fontWeight: 700, borderRadius: '8px' }} onClick={startExecution}>
              ▶ Start Execution
            </button>
          )}
          {wfStatus === 'Running' && (
            <button className="btn btn-outline" style={{ padding: '6px 18px', fontSize: '12px', color: C.red, borderColor: C.red }} onClick={() => axios.post(`${API}/api/workflow/cancel`, { workflowId })}>
              ⏹ Cancel
            </button>
          )}
        </div>
      </div>

      {/* REVIEW OVERLAY */}
      <AnimatePresence>
        {showReview && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            style={{ position: 'absolute', top: 52, left: 0, right: 0, bottom: 0, background: 'rgba(10,10,15,0.95)', backdropFilter: 'blur(8px)', zIndex: 50, display: 'flex', flexDirection: 'column', padding: '40px', overflowY: 'auto' }}
          >
            <div style={{ maxWidth: '900px', margin: '0 auto', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text)' }}>Pre-Execution Review</h2>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button className="btn btn-outline" onClick={() => setShowReview(false)}>Edit in Studio</button>
                  <button className="btn btn-primary" onClick={startExecution}>Approve & Execute</button>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div style={{ background: 'var(--bg-1)', padding: '20px', borderRadius: '16px', border: '1px solid var(--border)' }}>
                  <h3 style={{ fontSize: '13px', color: 'var(--text-faint)', textTransform: 'uppercase', marginBottom: '16px' }}>Blueprint Estimates</h3>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}><span>Complexity:</span><strong style={{ color: C.indigo }}>{(sessionData?.complexityTier || 'medium').toUpperCase()}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}><span>Agents deployed:</span><strong>{agents.length}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}><span>Total Tasks:</span><strong>{tasks.length}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}><span>Est. Time:</span><strong>{sessionData?.estimates?.time || '~2m'}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Est. Cost:</span><strong style={{ color: C.green }}>{sessionData?.estimates?.cost || '<$0.01'}</strong></div>
                </div>
                <div style={{ background: 'var(--bg-1)', padding: '20px', borderRadius: '16px', border: '1px solid var(--border)' }}>
                  <h3 style={{ fontSize: '13px', color: 'var(--text-faint)', textTransform: 'uppercase', marginBottom: '16px' }}>Execution Plan</h3>
                  {sessionData?.executionPlan?.phases?.map((p, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '12px' }}>
                      <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--bg-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700 }}>{p.phase}</div>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 600 }}>{p.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-2)' }}>{p.tasks?.length || 0} tasks {p.parallel ? '(Parallel)' : '(Sequential)'}</div>
                      </div>
                    </div>
                  )) || <div style={{ fontSize: '12px', color: 'var(--text-2)' }}>Standard linear execution</div>}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN BODY */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* LEFT PANEL — AI Workforce */}
        <div style={{ width: '272px', borderRight: '1px solid var(--border)', background: 'var(--bg-1)', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-1)', letterSpacing: '1px' }}>AI WORKFORCE</div>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
            {agents.length === 0 && templates.length === 0 && (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-faint)', fontSize: '12px' }}>No agents loaded</div>
            )}
            {['Prime', 'Manager', 'Worker'].map(type => {
              const active    = agents.filter(a => a.type === type);
              const tmplGroup = templates.filter(t => t.type === type);
              if (!active.length && !tmplGroup.length) return null;
              return (
                <div key={type} style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-faint)', letterSpacing: '1px', padding: '0 4px 6px', textTransform: 'uppercase' }}>{type}s</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {active.map(agent => (
                      <div key={agent._id} onClick={() => { setSelectedId(agent._id); setEditingAgent({ ...agent }); }}
                        style={{ padding: '10px 12px', background: selectedId === agent._id ? `${TYPE_COLORS[agent.type]}12` : 'var(--bg-2)', border: `1px solid ${selectedId === agent._id ? TYPE_COLORS[agent.type] : 'var(--border)'}`, borderRadius: '10px', cursor: 'pointer' }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: 28, height: 28, borderRadius: '7px', background: `${TYPE_COLORS[agent.type]}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px' }}>{TYPE_ICONS[agent.type]}</div>
                          <div style={{ flex: 1, overflow: 'hidden' }}>
                            <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{agent.name}</div>
                            <div style={{ fontSize: '10px', color: 'var(--text-2)', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{agent.role}</div>
                          </div>
                          <div style={{ width: 7, height: 7, borderRadius: '50%', background: STATUS_COLORS[agent.status] || C.gray }} />
                        </div>
                      </div>
                    ))}
                    {tmplGroup.map(tmpl => (
                      <div key={tmpl._id} draggable
                        onDragStart={e => { e.dataTransfer.setData('application/reactflow', tmpl._id); e.dataTransfer.effectAllowed = 'move'; }}
                        style={{ padding: '10px 12px', background: 'var(--bg-1)', border: '1px dashed var(--border)', borderRadius: '10px', cursor: 'grab', opacity: 0.8 }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: 28, height: 28, borderRadius: '7px', background: 'var(--bg-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px' }}>{TYPE_ICONS[tmpl.type]}</div>
                          <div style={{ flex: 1, overflow: 'hidden' }}>
                            <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-2)', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{tmpl.name}</div>
                            <div style={{ fontSize: '10px', color: 'var(--text-faint)' }}>Drag to Add</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CENTER — React Flow Canvas */}
        <div style={{ flex: 1, position: 'relative' }} className="reactflow-wrapper">
          {!loading && agents.length === 0 && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 10, pointerEvents: 'none' }}>
              <div style={{ width: 64, height: 64, borderRadius: '16px', background: 'var(--bg-2)', border: '1px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', marginBottom: '16px' }}>📥</div>
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', marginBottom: '8px' }}>Empty Workflow</h2>
              <p style={{ fontSize: '13px', color: 'var(--text-faint)', maxWidth: '260px', textAlign: 'center' }}>Drag agents from the left panel to start building your team.</p>
            </div>
          )}
          <ReactFlowProvider>
            <ReactFlow
              nodes={nodes.map(n => ({ ...n, selected: n.id === selectedId }))}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onNodeClick={handleNodeClick}
              onPaneClick={() => { setSelectedId(null); setEditingAgent(null); }}
              onConnect={onConnect}
              onDrop={onDrop}
              onDragOver={onDragOver}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.3 }}
              minZoom={0.15}
              maxZoom={2}
              style={{ background: 'var(--bg-0)' }}
            >
              <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="var(--border)" />
              <Controls showInteractive={false} style={{ background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: '10px' }} />
            </ReactFlow>
          </ReactFlowProvider>
        </div>

        {/* RIGHT PANEL — Properties Drawer */}
        <div style={{ width: editingAgent ? '340px' : '0px', borderLeft: editingAgent ? '1px solid var(--border)' : 'none', background: 'var(--bg-1)', display: 'flex', flexDirection: 'column', transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)', overflow: 'hidden', flexShrink: 0 }}>
          <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '340px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-1)', letterSpacing: '1px' }}>PROPERTIES</div>
            <button className="btn btn-ghost" style={{ padding: '4px', fontSize: '10px' }} onClick={() => { setSelectedId(null); setEditingAgent(null); }}>✖</button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px', width: '340px' }}>
            {!editingAgent ? null : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Read-only info */}
                <div style={{ background: 'var(--bg-2)', padding: '12px', borderRadius: '8px', fontSize: '11px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-faint)' }}>Status</span><strong style={{ color: STATUS_COLORS[editingAgent.status] || C.gray }}>{editingAgent.status || 'Pending'}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-faint)' }}>Current Task</span><span style={{ maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tasks.find(t => t.agentId === editingAgent._id && t.status === 'Running')?.name || 'None'}</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-faint)' }}>Parent</span><span>{agents.find(a => a._id === editingAgent.parentAgentId)?.name || 'None'}</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-faint)' }}>Children</span><span>{agents.filter(a => a.parentAgentId === editingAgent._id).length} agents</span></div>
                </div>

                <PropSection label="NAME"><input className="input-dark" value={editingAgent.name || ''} onChange={e => setEditingAgent(a => ({ ...a, name: e.target.value }))} style={{ borderRadius: '8px', fontSize: '13px', width: '100%' }} /></PropSection>
                <PropSection label="ROLE"><input className="input-dark" value={editingAgent.role || ''} onChange={e => setEditingAgent(a => ({ ...a, role: e.target.value }))} style={{ borderRadius: '8px', fontSize: '13px', width: '100%' }} /></PropSection>
                <PropSection label="DESCRIPTION"><textarea className="input-dark" rows={2} value={editingAgent.description || ''} onChange={e => setEditingAgent(a => ({ ...a, description: e.target.value }))} style={{ borderRadius: '8px', fontSize: '12px', width: '100%', resize: 'vertical' }} /></PropSection>
                <PropSection label="SYSTEM PROMPT"><textarea className="input-dark" rows={3} value={editingAgent.systemPrompt || ''} onChange={e => setEditingAgent(a => ({ ...a, systemPrompt: e.target.value }))} style={{ borderRadius: '8px', fontSize: '12px', width: '100%', resize: 'vertical' }} /></PropSection>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <PropSection label="PROVIDER"><select className="input-dark" value={editingAgent.provider || 'gemini'} onChange={e => setEditingAgent(a => ({ ...a, provider: e.target.value }))} style={{ borderRadius: '8px', fontSize: '12px', width: '100%' }}>{PROVIDERS.map(p => <option key={p} value={p}>{p}</option>)}</select></PropSection>
                  <PropSection label="MODEL"><input className="input-dark" value={editingAgent.model || 'default'} onChange={e => setEditingAgent(a => ({ ...a, model: e.target.value }))} style={{ borderRadius: '8px', fontSize: '12px', width: '100%' }} /></PropSection>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <PropSection label="MEMORY SCOPE"><select className="input-dark" value={editingAgent.memoryScope || 'task'} onChange={e => setEditingAgent(a => ({ ...a, memoryScope: e.target.value }))} style={{ borderRadius: '8px', fontSize: '12px', width: '100%' }}><option value="task">Task</option><option value="workflow">Workflow</option><option value="global">Global</option></select></PropSection>
                  <PropSection label="TEMPERATURE"><input type="number" step="0.1" min="0" max="2" className="input-dark" value={editingAgent.temperature ?? 0.3} onChange={e => setEditingAgent(a => ({ ...a, temperature: parseFloat(e.target.value) }))} style={{ borderRadius: '8px', fontSize: '12px', width: '100%' }} /></PropSection>
                </div>

                <PropSection label="ALLOWED TOOLS">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {ALL_TOOLS.map(t => {
                      const active = (editingAgent.assignedTools || []).includes(t);
                      return <button key={t} onClick={() => setEditingAgent(a => ({ ...a, assignedTools: active ? a.assignedTools.filter(x => x !== t) : [...(a.assignedTools || []), t] }))} style={{ fontSize: '10px', padding: '4px 8px', background: active ? `${C.indigo}18` : 'var(--bg-2)', color: active ? C.indigo : 'var(--text-2)', border: `1px solid ${active ? C.indigo : 'var(--border)'}`, borderRadius: '6px' }}>{t}</button>;
                    })}
                  </div>
                </PropSection>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <button className="btn btn-outline" style={{ padding: '10px', borderRadius: '10px', fontSize: '12px', color: C.red, borderColor: 'rgba(239,68,68,0.2)' }} onClick={async () => {
                    if (!window.confirm('Delete agent?')) return;
                    try {
                      await axios.delete(`${API}/api/agents/${editingAgent._id}`);
                      setAgents(prev => {
                        const next = prev.filter(a => a._id !== editingAgent._id);
                        const { nodes: n, edges: e } = buildGraph(next);
                        setNodes(n); setEdges(e); return next;
                      });
                      setEditingAgent(null); setSelectedId(null);
                    } catch (err) { alert('Delete failed: ' + err.message); }
                  }}>Delete</button>
                  <button className="btn btn-outline" style={{ padding: '10px', borderRadius: '10px', fontSize: '12px' }} onClick={async () => {
                    try {
                      const res = await axios.post(`${API}/api/agents/${editingAgent._id}/duplicate`);
                      setAgents(prev => {
                        const next = [...prev, res.data];
                        const { nodes: n, edges: e } = buildGraph(next);
                        setNodes(n); setEdges(e); return next;
                      });
                    } catch (err) { alert('Duplicate failed: ' + err.message); }
                  }}>Duplicate</button>
                </div>

                <button className="btn btn-primary" style={{ width: '100%', padding: '12px', borderRadius: '10px', fontSize: '13px', fontWeight: 700, marginTop: '8px' }} onClick={saveProperties}>Save Changes</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM CONSOLE */}
      <div style={{ flexShrink: 0, height: consoleExpanded ? '200px' : '40px', borderTop: '1px solid var(--border)', background: '#0a0a0f', display: 'flex', flexDirection: 'column', transition: 'height 0.25s ease' }}>
        <div style={{ height: '40px', display: 'flex', alignItems: 'center', padding: '0 16px', gap: '12px', cursor: 'pointer' }} onClick={() => setConsoleExpanded(s => !s)}>
          <span style={{ fontSize: '10px', fontWeight: 700, color: '#22c55e', letterSpacing: '1px' }}>▶ OUTPUT CONSOLE</span>
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>{consoleExpanded ? '▼' : '▲'}</span>
        </div>
        {consoleExpanded && (
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px 16px', display: 'flex', flexDirection: 'column', gap: '3px', fontFamily: 'monospace' }}>
            {logs.map((log, i) => (
              <div key={i} style={{ display: 'flex', gap: '10px', fontSize: '11px', color: log.type === 'error' ? '#f87171' : log.type === 'success' ? '#4ade80' : log.type === 'warning' ? '#fbbf24' : 'rgba(255,255,255,0.65)' }}>
                <span style={{ color: 'rgba(255,255,255,0.2)', width: '64px' }}>{new Date(log.timestamp || log.createdAt).toLocaleTimeString()}</span>
                {log.stage && <span style={{ color: '#818cf8', width: '120px' }}>[{log.stage}]</span>}
                <span>{log.message}</span>
              </div>
            ))}
            <div ref={logsEndRef} />
          </div>
        )}
      </div>

      {/* FOOTER */}
      <div style={{ height: '32px', background: 'var(--bg-1)', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', padding: '0 20px', gap: '24px', fontSize: '11px', color: 'var(--text-2)' }}>
        <div><strong>Phase:</strong> {sessionData?.currentPhase || 1}</div>
        <div><strong>Tokens:</strong> {sessionData?.tokenUsage || 0}</div>
        <div><strong>Cost:</strong> {sessionData?.actualCost || '$0.0000'}</div>
        <div style={{ flex: 1 }} />
        {validationResult && (
          <div style={{ color: validationResult.passed ? C.green : C.amber }}>
            {validationResult.passed ? '✅ Validation Passed' : '⚠️ Validation Failed'}
          </div>
        )}
        {(wfStatus === 'Completed' || wfStatus === 'Failed') && (
          <button className="btn btn-ghost" style={{ padding: '2px 8px', fontSize: '10px', borderRadius: '4px' }} onClick={runValidation}>Run Validator</button>
        )}
      </div>
    </div>
  );
}

function PropSection({ label, children }) {
  return (
    <div>
      <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--text-faint)', letterSpacing: '1px', marginBottom: '6px' }}>{label}</div>
      {children}
    </div>
  );
}
