const mongoose = require("mongoose");

const TaskSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: false },
  workflowId: { type: mongoose.Schema.Types.ObjectId, ref: "Workflow", required: true },
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: "Agent", required: false },
  name: { type: String, required: true },
  description: { type: String, required: true },
  dependencies: [{ type: mongoose.Schema.Types.ObjectId, ref: "Task" }],
  status: { 
    type: String, 
    enum: ["Pending", "Running", "Waiting Approval", "Completed", "Failed", "Cancelled"], 
    default: "Pending" 
  },
  approved: { type: Boolean, default: false },
  priority: { type: String, enum: ["low", "medium", "high", "critical"], default: "medium" },
  result: { type: mongoose.Schema.Types.Mixed, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

TaskSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("Task", TaskSchema);
