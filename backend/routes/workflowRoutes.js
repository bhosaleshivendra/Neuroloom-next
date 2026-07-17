const express = require('express');
const router = express.Router();
const AgentService = require('../services/AgentService');
const ExecutionEngine = require('../services/ExecutionEngine');
const Workflow = require('../models/Workflow');
const WorkflowSession = require('../models/WorkflowSession');
const Agent = require('../models/Agent');
const Task = require('../models/Task');
const ExecutionLog = require('../models/ExecutionLog');
const PromptHistory = require('../models/PromptHistory');

/**
 * GET /api/workflow
 * List workflows (optionally filtered by projectId)
 */
router.get('/', async (req, res) => {
  try {
    const { projectId } = req.query;
    const filter = projectId ? { projectId } : {};
    const workflows = await Workflow.find(filter).sort({ createdAt: -1 });
    res.json(workflows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/workflow/preflight
 * Creates a workflow record and returns its ID immediately.
 * The frontend uses this to connect Socket.IO BEFORE the long /create call.
 */
router.post('/preflight', async (req, res) => {
  try {
    const { prompt } = req.body;
    const userId = req.user ? req.user._id : null;
    const workflow = new Workflow({ prompt: prompt || 'Preflight', userId, status: "Planning" });
    await workflow.save();
    const session = new WorkflowSession({ workflowId: workflow._id, status: "Planning", prompt: prompt || '' });
    await session.save();
    res.status(201).json({ workflowId: workflow._id, sessionId: session._id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/workflow/empty
 * Creates a default workflow for a project (used when opening a new project workspace)
 */
router.post('/empty', async (req, res) => {
  try {
    const { projectId } = req.body;
    const userId = req.user ? req.user._id : null;
    const workflow = new Workflow({ prompt: 'Project Workspace', projectId, userId, status: "Pending" });
    await workflow.save();
    
    const session = new WorkflowSession({ workflowId: workflow._id, status: "Pending", prompt: 'Project Workspace' });
    await session.save();

    // Auto-seed a full workflow hierarchy so the user doesn't see a blank page
    const prime = new Agent({ workflowId: workflow._id, projectId, name: 'Optimus', role: 'Prime Coordinator', type: 'Prime', model: 'GPT-4o', provider: 'openai', enabled: true, status: 'Pending' });
    await prime.save();

    const manager = new Agent({ workflowId: workflow._id, projectId, name: 'Atlas', role: 'Data Manager', type: 'Manager', parentAgentId: prime._id, model: 'Claude 3.5', provider: 'claude', enabled: true, status: 'Pending' });
    await manager.save();

    const worker1 = new Agent({ workflowId: workflow._id, projectId, name: 'Cypher', role: 'Code Execution Specialist', type: 'Worker', parentAgentId: manager._id, model: 'GPT-4o', provider: 'openai', assignedTools: ['code_executor'], enabled: true, status: 'Pending' });
    await worker1.save();
    
    const worker2 = new Agent({ workflowId: workflow._id, projectId, name: 'Nexus', role: 'Web Researcher', type: 'Worker', parentAgentId: manager._id, model: 'Gemini 1.5', provider: 'gemini', assignedTools: ['web_search'], enabled: true, status: 'Pending' });
    await worker2.save();

    res.status(201).json({ workflowId: workflow._id, sessionId: session._id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/workflow/create
 * ─────────────────────────
 * SYNCHRONOUS — runs Prime's full 12-stage planning pipeline.
 * Frontend WAITS for this response before redirecting.
 * Returns: { workflowId, agents, tasks, graph, executionPlan, session }
 */
router.post('/create', async (req, res) => {
  try {
    const { prompt, file, transcript, preflightId } = req.body;
    if (!prompt && !file) return res.status(400).json({ error: "prompt or file is required." });

    const userId = req.user ? req.user._id : null;

    // Save to prompt history (non-blocking)
    const history = new PromptHistory({ prompt, userId });
    history.save().catch(e => console.error("PromptHistory save error:", e));

    let workflowId, sessionId;

    if (preflightId) {
      // Reuse the preflight record — update it with the file/transcript
      workflowId = preflightId;
      const session = await WorkflowSession.findOne({ workflowId: preflightId });
      if (session) {
        session.uploadedFiles = file || null;
        session.voiceTranscript = transcript || "";
        await session.save();
        sessionId = session._id;
      }
    } else {
      // Create fresh workflow + session if no preflight
      const workflow = new Workflow({ prompt, userId, status: "Planning" });
      await workflow.save();
      workflowId = workflow._id;
      const session = new WorkflowSession({
        workflowId, status: "Planning", prompt,
        uploadedFiles: file || null, voiceTranscript: transcript || ""
      });
      await session.save();
      sessionId = session._id;
    }

    // SYNCHRONOUS: Run full Prime pipeline and wait
    const result = await AgentService.createWorkflowFromPromptSync(
      prompt, userId, req.io, workflowId, sessionId
    );

    res.status(201).json({
      workflowId: result.workflow._id,
      status: "Pending",
      agents: result.agents,
      tasks: result.tasks,
      graph: result.graph,
      executionPlan: result.executionPlan,
      session: result.session
    });

  } catch (error) {
    console.error("[POST /create] Error:", error);
    res.status(500).json({ error: error.message });
  }
});


/**
 * POST /api/workflow/execute — manual trigger
 */
router.post('/execute', async (req, res) => {
  try {
    const { workflowId } = req.body;
    ExecutionEngine.startWorkflow(workflowId, req.io).catch(e => console.error(e));
    res.status(200).json({ message: "Execution started" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/workflow/cancel
 */
router.post('/cancel', async (req, res) => {
  try {
    const { workflowId } = req.body;
    ExecutionEngine.cancelWorkflow(workflowId);
    res.status(200).json({ message: "Cancellation requested" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/workflow/approve — Phase 20: Human Approval Gate
 */
router.post('/approve', async (req, res) => {
  try {
    const { taskId } = req.body;
    if (!taskId) return res.status(400).json({ error: 'taskId is required' });

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    task.approved = true;
    task.status = 'Pending';
    await task.save();

    if (req.io) {
      req.io.to(task.workflowId.toString()).emit('task_status', {
        taskId: taskId.toString(),
        status: 'Pending'
      });
      req.io.to(task.workflowId.toString()).emit('workflow_log', {
        message: `✅ Human approval granted for task: ${task.name}`,
        type: 'success',
        timestamp: new Date()
      });
    }

    res.status(200).json({ message: 'Task approved', task });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/workflow/:id — Get workflow details
 */
router.get('/:id', async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) return res.status(404).json({ error: "Not found" });
    res.json(workflow);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/workflow/:id/tree — Full agent + task tree for a workflow
 */
router.get('/:id/tree', async (req, res) => {
  try {
    const workflowId = req.params.id;
    const workflow = await Workflow.findById(workflowId);
    if (!workflow) return res.status(404).json({ error: "Workflow not found" });

    const agents = await Agent.find({ workflowId }).sort({ createdAt: 1 });
    const tasks = await Task.find({ workflowId }).sort({ createdAt: 1 });
    const session = await WorkflowSession.findOne({ workflowId });

    res.json({ workflow, agents, tasks, session });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/workflow/:id/logs
 */
router.get('/:id/logs', async (req, res) => {
  try {
    const logs = await ExecutionLog.find({ workflowId: req.params.id }).sort({ createdAt: 1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/workflow/history/all — Prompt history
 */
router.get('/history/all', async (req, res) => {
  try {
    const history = await PromptHistory.find().sort({ createdAt: -1 }).limit(20);
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/workflow/:id/tasks — Tasks for a workflow
 */
router.get('/:id/tasks', async (req, res) => {
  try {
    const tasks = await Task.find({ workflowId: req.params.id }).sort({ createdAt: 1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PATCH /api/workflow/task/:taskId — Update task status
 */
router.patch('/task/:taskId', async (req, res) => {
  try {
    const { status, result } = req.body;
    const update = {};
    if (status) update.status = status;
    if (result) update.result = result;
    const task = await Task.findByIdAndUpdate(req.params.taskId, update, { new: true });
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/workflow/:id/validate
 * Triggers the Prime Validator manually.
 */
router.post('/:id/validate', async (req, res) => {
  try {
    const PrimeValidator = require('../services/PrimeValidator');
    const result = await PrimeValidator.validateWorkflow(req.params.id, req.io);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
