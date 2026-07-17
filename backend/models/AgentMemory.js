const mongoose = require("mongoose");

/**
 * AgentMemory — Phase 8: Hierarchical Memory
 * Each memory entry belongs to an agent within a specific workflow.
 * Agents can recall past observations, summaries, and tool outputs.
 */
const AgentMemorySchema = new mongoose.Schema({
  workflowId: { type: mongoose.Schema.Types.ObjectId, ref: "Workflow", required: true },
  agentId:    { type: mongoose.Schema.Types.ObjectId, ref: "Agent", required: true },
  type: {
    type: String,
    enum: ["observation", "summary", "tool_result", "decision", "message"],
    default: "observation"
  },
  content: { type: String, required: true },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  createdAt: { type: Date, default: Date.now }
});

// Index for fast lookup by workflow + agent
AgentMemorySchema.index({ workflowId: 1, agentId: 1 });

module.exports = mongoose.model("AgentMemory", AgentMemorySchema);
