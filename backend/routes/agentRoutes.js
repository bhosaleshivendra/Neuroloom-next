const express = require('express');
const router = express.Router();
const Agent = require('../models/Agent');
const Task = require('../models/Task');
const AgentMemory = require('../models/AgentMemory');
const AgentTemplate = require('../models/AgentTemplate');

// ─── GET /api/agents/templates ─────────────────────────────────────────
router.get('/templates', async (req, res) => {
  try {
    const { projectId } = req.query;
    const filter = projectId ? { $or: [{ projectId }, { projectId: null }] } : {};
    let templates = await AgentTemplate.find(filter);
    
    // Auto-seed for development
    if (templates.length === 0) {
      const defaultTemplates = [
        { name: 'Optimus', role: 'Prime Coordinator',          type: 'Prime',    systemPrompt: 'You coordinate all AI agents in the organization.', assignedTools: [], defaultProvider: 'openai',  defaultModel: 'GPT-4o' },
        { name: 'Atlas',   role: 'Data Manager',               type: 'Manager',  systemPrompt: 'You manage data flows between agents.',               assignedTools: ['database_query'], defaultProvider: 'claude',  defaultModel: 'Claude-3.5' },
        { name: 'Cypher',  role: 'Code Execution Specialist',  type: 'Worker',   systemPrompt: 'You write and execute code to solve problems.',        assignedTools: ['code_executor'],  defaultProvider: 'openai',  defaultModel: 'GPT-4o' },
        { name: 'Nexus',   role: 'Web Researcher',             type: 'Worker',   systemPrompt: 'You search the web to gather information.',            assignedTools: ['web_search'],     defaultProvider: 'gemini',  defaultModel: 'Gemini-1.5' }
      ];
      await AgentTemplate.insertMany(defaultTemplates);
      templates = await AgentTemplate.find(filter);
    }
    
    // Normalize field names so the frontend sees a consistent shape
    const normalized = templates.map(t => ({
      _id: t._id,
      name: t.name,
      role: t.role,
      type: t.type,
      systemPrompt: t.systemPrompt,
      assignedTools: t.assignedTools,
      provider: t.defaultProvider || 'gemini',
      model: t.defaultModel || 'default',
    }));
    res.status(200).json(normalized);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── POST /api/agents/templates ────────────────────────────────────────
router.post('/templates', async (req, res) => {
  try {
    const { name, role, type, systemPrompt, assignedTools, provider, model, projectId } = req.body;
    const newTemplate = new AgentTemplate({
      name, role, type, systemPrompt, assignedTools,
      defaultProvider: provider, defaultModel: model, projectId
    });
    await newTemplate.save();
    res.status(201).json(newTemplate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── PATCH /api/agents/templates/:id ────────────────────────────────────
router.patch('/templates/:id', async (req, res) => {
  try {
    const allowed = ['name', 'role', 'type', 'systemPrompt', 'assignedTools', 'provider', 'model'];
    const update = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        if (key === 'provider') update.defaultProvider = req.body[key];
        else if (key === 'model') update.defaultModel = req.body[key];
        else update[key] = req.body[key];
      }
    }
    const updated = await AgentTemplate.findByIdAndUpdate(req.params.id, { $set: update }, { new: true });
    if (!updated) return res.status(404).json({ error: "Template not found" });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── DELETE /api/agents/templates/:id ───────────────────────────────────
router.delete('/templates/:id', async (req, res) => {
  try {
    const deleted = await AgentTemplate.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Template not found" });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ─── GET /api/agents?workflowId=xxx ─────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { workflowId } = req.query;
    const filter = workflowId ? { workflowId } : {};
    const agents = await Agent.find(filter).sort({ createdAt: 1 });
    res.status(200).json(agents);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── GET /api/agents/:id ────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id);
    if (!agent) return res.status(404).json({ error: "Agent not found" });
    res.status(200).json(agent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── POST /api/agents ───────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { workflowId, name, role, type, model, provider, assignedTools, parentAgentId, systemPrompt, projectId } = req.body;
    const newAgent = new Agent({
      workflowId,
      projectId,
      name, role, type, model, provider, assignedTools, parentAgentId, systemPrompt,
      enabled: true, status: 'Pending'
    });
    await newAgent.save();

    if (parentAgentId) {
      await Agent.findByIdAndUpdate(parentAgentId, { $inc: { childrenCount: 1 } });
    }

    if (req.io) {
      req.io.to(workflowId.toString()).emit('agent_created', { agent: newAgent, timestamp: new Date() });
    }

    res.status(201).json(newAgent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── PATCH /api/agents/:id ───────────────────────────────────────────────
// Update agent properties (name, model, provider, temperature, tools, etc.)
router.patch('/:id', async (req, res) => {
  try {
    const allowed = ['name', 'role', 'description', 'model', 'provider', 'temperature',
                     'memoryScope', 'assignedTools', 'systemPrompt', 'enabled', 'status', 'parentAgentId'];
    const update = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }
    update.updatedAt = new Date();

    const agent = await Agent.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!agent) return res.status(404).json({ error: "Agent not found" });

    // Notify clients via WebSocket
    if (req.io) {
      req.io.to(agent.workflowId.toString()).emit('agent_updated', { agent, timestamp: new Date() });
    }

    res.status(200).json(agent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── DELETE /api/agents/:id ──────────────────────────────────────────────
// Remove agent + orphan/reassign tasks + clear memory
router.delete('/:id', async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id);
    if (!agent) return res.status(404).json({ error: "Agent not found" });
    if (agent.type === 'Prime') return res.status(400).json({ error: "Cannot delete Prime agent." });

    // Decrement parent's child count
    if (agent.parentAgentId) {
      await Agent.findByIdAndUpdate(agent.parentAgentId, { $inc: { childrenCount: -1 } });
    }

    // Set child agents' parentAgentId to null (orphan them)
    await Agent.updateMany({ parentAgentId: agent._id }, { parentAgentId: null });

    // Cancel/unassign tasks belonging to this agent
    await Task.updateMany({ agentId: agent._id }, { agentId: null, status: 'Cancelled' });

    // Clear memory
    await AgentMemory.deleteMany({ agentId: agent._id });

    await Agent.findByIdAndDelete(req.params.id);

    // Notify clients
    if (req.io) {
      req.io.to(agent.workflowId.toString()).emit('agent_deleted', {
        agentId: req.params.id,
        workflowId: agent.workflowId,
        timestamp: new Date()
      });
    }

    res.status(200).json({ success: true, agentId: req.params.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── POST /api/agents/:id/duplicate ─────────────────────────────────────
// Clone an agent within the same workflow
router.post('/:id/duplicate', async (req, res) => {
  try {
    const source = await Agent.findById(req.params.id);
    if (!source) return res.status(404).json({ error: "Agent not found" });
    if (source.type === 'Prime') return res.status(400).json({ error: "Cannot duplicate Prime." });

    const cloned = new Agent({
      workflowId: source.workflowId,
      name: `${source.name} (Copy)`,
      role: source.role,
      description: source.description,
      type: source.type,
      model: source.model,
      provider: source.provider,
      temperature: source.temperature,
      memoryScope: source.memoryScope,
      parentAgentId: source.parentAgentId,
      assignedTools: [...(source.assignedTools || [])],
      systemPrompt: source.systemPrompt,
      enabled: true,
      status: "Pending"
    });
    await cloned.save();

    // Update parent child count
    if (cloned.parentAgentId) {
      await Agent.findByIdAndUpdate(cloned.parentAgentId, { $inc: { childrenCount: 1 } });
    }

    // Notify clients
    if (req.io) {
      req.io.to(cloned.workflowId.toString()).emit('agent_created', {
        agent: cloned,
        timestamp: new Date()
      });
    }

    res.status(201).json(cloned);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── GET /api/agents/:id/memory ─────────────────────────────────────────
router.get('/:id/memory', async (req, res) => {
  try {
    const { limit = 50, type } = req.query;
    const filter = { agentId: req.params.id };
    if (type) filter.type = type;
    const memories = await AgentMemory.find(filter).sort({ createdAt: -1 }).limit(parseInt(limit));
    res.status(200).json(memories.reverse());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── POST /api/agents/:id/memory ────────────────────────────────────────
router.post('/:id/memory', async (req, res) => {
  try {
    const { workflowId, type, content, metadata } = req.body;
    if (!workflowId || !content) return res.status(400).json({ error: "workflowId and content are required." });
    const memory = new AgentMemory({
      agentId: req.params.id,
      workflowId,
      type: type || "observation",
      content,
      metadata: metadata || {}
    });
    await memory.save();
    res.status(201).json(memory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── DELETE /api/agents/:id/memory ──────────────────────────────────────
router.delete('/:id/memory', async (req, res) => {
  try {
    const { workflowId } = req.query;
    const filter = { agentId: req.params.id };
    if (workflowId) filter.workflowId = workflowId;
    await AgentMemory.deleteMany(filter);
    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
