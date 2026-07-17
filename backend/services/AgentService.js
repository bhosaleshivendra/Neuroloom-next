/**
 * AGENT SERVICE — Adaptive Planning Pipeline
 * ─────────────────────────────────────────────────────────
 * 8-stage pipeline: Intent, Task Analyzer, Org Designer, 
 * Workflow Architect, Execution Planner, Agent Instantiation, 
 * Graph Generation, Save Session.
 */
const LLMService = require('./LLMService');
const Workflow = require('../models/Workflow');
const WorkflowSession = require('../models/WorkflowSession');
const Agent = require('../models/Agent');
const Task = require('../models/Task');
const ExecutionLog = require('../models/ExecutionLog');
const Prompts = require('../prompts/index');

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

function parseJSON(raw) {
  if (!raw) throw new Error("Empty LLM response");
  let cleaned = raw.trim();
  if (cleaned.startsWith("```json")) cleaned = cleaned.replace(/```json/g, "").replace(/```/g, "").trim();
  else if (cleaned.startsWith("```")) cleaned = cleaned.replace(/```/g, "").trim();
  const jsonStart = cleaned.indexOf('{');
  const jsonEnd = cleaned.lastIndexOf('}');
  if (jsonStart !== -1 && jsonEnd !== -1) {
    cleaned = cleaned.slice(jsonStart, jsonEnd + 1);
  }
  return JSON.parse(cleaned);
}

function emitLog(io, workflowId, message, type = "info", stage = null) {
  const logData = { workflowId, message, type };
  if (stage) logData.stage = stage;
  const log = new ExecutionLog(logData);
  log.save().catch(() => {});
  if (io) io.to(workflowId.toString()).emit("workflow_log", { message, type, stage, timestamp: new Date() });
}

function emitStage(io, workflowId, stage, message) {
  if (io) io.to(workflowId.toString()).emit("prime_stage", { stage, message, timestamp: new Date() });
  emitLog(io, workflowId, message, "info", stage);
}

function buildGraph(agents, tasks) {
  const nodes = [];
  const edges = [];
  const X_SPACING = 300;

  const prime = agents.find(a => a.type === 'Prime');
  const managers = agents.filter(a => a.type === 'Manager');
  const workers = agents.filter(a => a.type === 'Worker');

  const totalWidth = Math.max(managers.length, workers.length, 1) * X_SPACING;
  const centerX = totalWidth / 2;

  const addNode = (a, x, y) => {
    nodes.push({
      id: a._id.toString(),
      type: 'agentNode',
      position: { x, y },
      data: {
        id: a._id.toString(), label: a.name, role: a.role, type: a.type,
        status: a.status || 'Pending', model: a.model, provider: a.provider,
        toolCount: (a.assignedTools || []).length
      }
    });
  };

  if (prime) addNode(prime, centerX - 140, 40);
  managers.forEach((m, i) => {
    const x = (i - (managers.length - 1) / 2) * X_SPACING + centerX - 140;
    addNode(m, x, 300);
    if (prime) edges.push({ id: `e-p-${m._id}`, source: prime._id.toString(), target: m._id.toString(), animated: false, style: { stroke: '#6366f1', strokeWidth: 2 } });
  });
  workers.forEach((w, i) => {
    const x = (i - (workers.length - 1) / 2) * X_SPACING + centerX - 140;
    addNode(w, x, 560);
    if (w.parentAgentId) edges.push({ id: `e-${w.parentAgentId}-${w._id}`, source: w.parentAgentId.toString(), target: w._id.toString(), animated: false, style: { stroke: '#a855f7', strokeWidth: 1.5 } });
  });

  return { nodes, edges };
}

class AgentService {
  async createWorkflowFromPromptSync(prompt, userId, io, existingWorkflowId = null, existingSessionId = null) {
    let workflow = existingWorkflowId ? await Workflow.findById(existingWorkflowId) : new Workflow({ prompt, userId, status: "Planning" });
    if (!workflow._id) await workflow.save();

    let session = existingSessionId ? await WorkflowSession.findById(existingSessionId) : new WorkflowSession({ workflowId: workflow._id, status: "Planning", prompt });
    if (!session._id) await session.save();

    const wid = workflow._id;
    const addTimeline = async (stage, msg) => {
      session.timeline = session.timeline || [];
      session.timeline.push({ stage, message: msg, timestamp: new Date() });
    };

    try {
      // ── STAGE 1: Intent Analysis ──────────────────────────────────────
      emitStage(io, wid, "Intent Analysis", "🧠 Prime: Analyzing user intent...");
      await addTimeline("Intent Analysis", "Analyzing user intent");
      
      // ── STAGE 2: Task Analyzer ────────────────────────────────────────
      emitStage(io, wid, "Task Analyzer", "🔍 Prime: Classifying complexity and requirements...");
      await addTimeline("Task Analyzer", "Calling LLM: Task Analyzer");
      let taskAnalysis;
      try {
        const rawAnalysis = await LLMService.generateContent(prompt, Prompts.taskAnalyzer(prompt));
        taskAnalysis = parseJSON(rawAnalysis);
      } catch (e) {
        emitLog(io, wid, "⚠️ Task Analyzer failed, using fallback.", "warning");
        taskAnalysis = { complexityTier: "medium", intentSummary: prompt, domains: ["general"], canSolveAlone: false, needsSpecialization: true, requiredTools: [], recommendedProviders: ["gemini"] };
      }
      session.complexityTier = taskAnalysis.complexityTier;
      session.taskAnalysis = taskAnalysis;
      emitLog(io, wid, `✓ Complexity: ${taskAnalysis.complexityTier.toUpperCase()}`, "success");

      // ── STAGE 3: Organization Designer ────────────────────────────────
      emitStage(io, wid, "Organization Designer", "🏢 Prime: Designing dynamic AI organization...");
      await addTimeline("Organization Designer", "Calling LLM: Org Designer");
      let orgDesign;
      try {
        const rawOrg = await LLMService.generateContent(prompt, Prompts.organizationDesigner(taskAnalysis.complexityTier, taskAnalysis.domains, taskAnalysis.requiredTools));
        orgDesign = parseJSON(rawOrg);
      } catch (e) {
        emitLog(io, wid, "⚠️ Org Designer failed, using fallback.", "warning");
        orgDesign = { orgType: "medium", agentSpec: [{ name: "Operations Manager", role: "Manager", type: "Manager", parent: "Prime" }, { name: "General Worker", role: "Worker", type: "Worker", parent: "Operations Manager" }] };
      }
      session.blueprint = orgDesign;
      emitLog(io, wid, `✓ Designed ${orgDesign.agentSpec.length} agents.`, "success");

      // ── STAGE 4: Workflow Architect ───────────────────────────────────
      emitStage(io, wid, "Workflow Architect", "📐 Prime: Creating execution blueprint and dependencies...");
      await addTimeline("Workflow Architect", "Calling LLM: Workflow Architect");
      let architecture;
      try {
        const rawArch = await LLMService.generateContent(prompt, Prompts.workflowArchitect(orgDesign, prompt));
        architecture = parseJSON(rawArch);
      } catch (e) {
        emitLog(io, wid, "⚠️ Workflow Architect failed, using fallback.", "warning");
        architecture = { tasks: [{ id: "t1", name: "Execute Task", description: prompt, assignee: "Prime", dependsOn: [], priority: "medium" }], dependencies: [], parallelGroups: [], criticalPath: ["t1"], estimates: { time: "5m", tokens: 1000, cost: "$0.01" } };
      }
      session.workflowArchitecture = architecture;
      session.estimates = architecture.estimates;
      emitLog(io, wid, `✓ Created ${architecture.tasks.length} tasks. Est: ${architecture.estimates?.time || '?'}.`, "success");

      // ── STAGE 5: Execution Planner ────────────────────────────────────
      emitStage(io, wid, "Execution Planner", "📊 Prime: Generating phased execution plan...");
      await addTimeline("Execution Planner", "Calling LLM: Execution Planner");
      let execPlan;
      try {
        const rawPlan = await LLMService.generateContent(prompt, Prompts.executionPlanner(architecture));
        execPlan = parseJSON(rawPlan);
      } catch (e) {
        emitLog(io, wid, "⚠️ Execution Planner failed, using fallback.", "warning");
        execPlan = { phases: [{ phase: 1, name: "Execution", tasks: architecture.tasks.map(t=>t.id), parallel: false }], approvalGates: [], retryPolicy: "exponential_backoff", fallbackProviders: {}, completionConditions: [], failureConditions: [] };
      }
      session.executionPlan = execPlan;

      // ── STAGE 6: Agent Instantiation (DB writes) ──────────────────────
      emitStage(io, wid, "Agent Instantiation", "⚙️ Prime: Deploying agents to database...");
      await addTimeline("Agent Instantiation", "Creating DB records");
      
      const allAgents = [];
      const agentIdMap = {}; // name -> DB _id

      // Create Prime
      const primeAgent = new Agent({ workflowId: wid, name: "Prime", role: "Chief Orchestrator", type: "Prime", model: "default", provider: "gemini", status: "Completed" });
      await primeAgent.save();
      allAgents.push(primeAgent);
      agentIdMap["Prime"] = primeAgent._id;

      // Create specified agents
      for (const spec of (orgDesign.agentSpec || [])) {
        const parentId = agentIdMap[spec.parent] || primeAgent._id;
        const newAgent = new Agent({
          workflowId: wid, name: spec.name, role: spec.role, description: spec.goal,
          type: spec.type === 'Worker' ? 'Worker' : 'Manager', model: spec.model || 'default',
          provider: spec.provider || 'gemini', temperature: spec.temperature || 0.3,
          memoryScope: spec.memoryScope || 'task', assignedTools: spec.tools || [],
          parentAgentId: parentId, status: "Pending"
        });
        await newAgent.save();
        allAgents.push(newAgent);
        agentIdMap[spec.name] = newAgent._id;
        if (parentId) await Agent.findByIdAndUpdate(parentId, { $inc: { childrenCount: 1 } });
        if (io) io.to(wid.toString()).emit("agent_created", { agent: newAgent, timestamp: new Date() });
      }

      // Create tasks
      const allTasks = [];
      for (const t of (architecture.tasks || [])) {
        const assigneeId = agentIdMap[t.assignee] || primeAgent._id;
        const newTask = new Task({
          workflowId: wid, agentId: assigneeId, name: t.name, description: t.description,
          priority: t.priority || "medium", status: "Pending", dependencies: []
        });
        await newTask.save();
        allTasks.push(newTask);
      }

      // ── STAGE 7: Workflow Graph Generation ────────────────────────────
      emitStage(io, wid, "Workflow Graph Generation", "🌐 Prime: Building React Flow graph...");
      await addTimeline("Workflow Graph Generation", "Building React Flow graph");
      const graph = buildGraph(allAgents, allTasks);
      session.workflowGraph = graph;

      // ── STAGE 8: Save Workflow Session ────────────────────────────────
      emitStage(io, wid, "Workflow Complete", "✅ Prime: Planning complete. Awaiting user review.");
      await addTimeline("Workflow Complete", "All planning stages complete");

      workflow.status = "Pending"; // Awaits human review or execution start
      session.status = "ReviewPending";
      await workflow.save();
      await session.save();

      if (io) {
        io.to(wid.toString()).emit("workflow_tree_ready", {
          workflow, session, agents: allAgents, tasks: allTasks, graph, executionPlan: execPlan
        });
      }

      return { workflow, session, agents: allAgents, tasks: allTasks, graph, executionPlan: execPlan };

    } catch (error) {
      console.error("[AgentService] Pipeline failed:", error);
      workflow.status = "Failed"; session.status = "Failed";
      await workflow.save().catch(()=>{}); await session.save().catch(()=>{});
      emitLog(io, wid, `❌ Prime failed: ${error.message}`, "error");
      throw error;
    }
  }
}

module.exports = new AgentService();
