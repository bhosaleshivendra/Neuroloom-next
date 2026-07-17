const mongoose = require("mongoose");

const ExecutionLogSchema = new mongoose.Schema({
  workflowId: { type: mongoose.Schema.Types.ObjectId, ref: "Workflow", required: true },
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: "Task", required: false },
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: "Agent", required: false },
  message: { type: String, required: true },
  type: { type: String, enum: ["info", "success", "error", "warning"], default: "info" },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("ExecutionLog", ExecutionLogSchema);
