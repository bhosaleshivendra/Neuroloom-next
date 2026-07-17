const mongoose = require("mongoose");

const AgentSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: false },
  workflowId: { type: mongoose.Schema.Types.ObjectId, ref: "Workflow", required: true },
  name: { type: String, required: true },
  role: { type: String, required: true },
  description: { type: String, default: "" },
  type: { type: String, enum: ["Prime", "Manager", "Worker"], required: true },
  model: { type: String, default: "default" },
  provider: { type: String, default: "gemini" },
  temperature: { type: Number, default: 0.3 },
  memoryScope: { type: String, enum: ["global", "department", "task"], default: "task" },
  parentAgentId: { type: mongoose.Schema.Types.ObjectId, ref: "Agent", default: null },
  childrenCount: { type: Number, default: 0 },
  currentTask: { type: String, default: "Idle" },
  assignedTools: [{ type: String }],
  status: {
    type: String,
    enum: ["Pending", "Planning", "Running", "Waiting", "Completed", "Failed", "Cancelled", "Disabled"],
    default: "Pending"
  },
  enabled: { type: Boolean, default: true },
  progress: { type: Number, default: 0 },
  runtime: { type: Number, default: 0 },
  systemPrompt: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

AgentSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("Agent", AgentSchema);
