const mongoose = require("mongoose");

const WorkflowSessionSchema = new mongoose.Schema({
  workflowId: { type: mongoose.Schema.Types.ObjectId, ref: "Workflow", required: true },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: false }, // Made false for backwards compatibility during migration
  blueprintId: { type: mongoose.Schema.Types.ObjectId, ref: "WorkflowBlueprint", required: false },
  versionId: { type: mongoose.Schema.Types.ObjectId, ref: "WorkflowVersion", required: false },
  
  sessionNumber: { type: Number, default: 1 },
  prompt: { type: String, required: false },
  uploadedFiles: { type: mongoose.Schema.Types.Mixed, default: null },
  voiceTranscript: { type: String, default: "" },
  status: {
    type: String,
    enum: ["Planning", "Pending", "ReviewPending", "Running", "Waiting Approval", "Validating", "Completed", "Failed", "Cancelled"],
    default: "Planning"
  },

  // ── Planning stage outputs ─────────────────────────────────────────────
  complexityTier: {
    type: String,
    enum: ["simple", "medium", "large", "enterprise"],
    default: "medium"
  },

  // Task Analyzer output
  taskAnalysis: {
    type: mongoose.Schema.Types.Mixed,
    default: null
    // { complexity, domains, feasibility, canSolveAlone, needsSpecialization, requiredTools, recommendedProviders }
  },

  // Org Designer output
  blueprint: {
    type: mongoose.Schema.Types.Mixed,
    default: null
    // { orgType, tiers, agentSpec: [{ name, role, type, goal, tools, model, provider, temperature, memoryScope, parent }] }
  },

  // Workflow Architect output
  workflowArchitecture: {
    type: mongoose.Schema.Types.Mixed,
    default: null
    // { tasks, dependencies, parallelGroups, criticalPath, estimates: { time, tokens, cost } }
  },

  // Execution Planner output
  executionPlan: {
    type: mongoose.Schema.Types.Mixed,
    default: null
    // { phases: [{ phase, name, tasks, parallel }], approvalGates, retryPolicy, fallbackProviders, completionConditions, failureConditions }
  },

  // Estimates (from Workflow Architect)
  estimates: {
    time: { type: String, default: null },
    tokens: { type: Number, default: null },
    cost: { type: String, default: null }
  },

  // Human review approval
  reviewApproved: { type: Boolean, default: false },
  reviewedAt: { type: Date, default: null },

  // React Flow graph snapshot
  workflowGraph: { type: mongoose.Schema.Types.Mixed, default: null },
  agentTree: { type: mongoose.Schema.Types.Mixed, default: null },

  // Prime Validator output
  validationResult: {
    type: mongoose.Schema.Types.Mixed,
    default: null
    // { passed, score, failedTasks, warnings, recommendation, needsIteration }
  },

  // Runtime tracking
  tokenUsage: { type: Number, default: 0 },
  actualCost: { type: String, default: null },
  currentPhase: { type: Number, default: 0 },

  // Memory and history
  primeMemory: { type: mongoose.Schema.Types.Mixed, default: {} },
  executionMemory: { type: mongoose.Schema.Types.Mixed, default: {} },
  timeline: [{
    time: { type: Date, default: Date.now },
    stage: String,
    message: String
  }],
  executionHistory: [{ type: mongoose.Schema.Types.Mixed }],
  result: { type: mongoose.Schema.Types.Mixed, default: null },
  
  // Post-execution stats
  executionSummary: { type: mongoose.Schema.Types.Mixed, default: null },
  analytics: {
    totalDurationMs: { type: Number, default: 0 },
    peakMemoryMb: { type: Number, default: 0 },
    successRate: { type: Number, default: 0 }
  },

  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date, default: null },
});

module.exports = mongoose.model("WorkflowSession", WorkflowSessionSchema);
