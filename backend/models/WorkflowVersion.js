const mongoose = require("mongoose");

const WorkflowVersionSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  blueprintId: { type: mongoose.Schema.Types.ObjectId, ref: "WorkflowBlueprint", required: true },
  
  versionNumber: { type: Number, required: true },
  changeLog: { type: String, default: "Initial Version" },
  
  // Snapshot of the entire blueprint at this point in time
  blueprintSnapshot: { type: mongoose.Schema.Types.Mixed, required: true },
  
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("WorkflowVersion", WorkflowVersionSchema);
