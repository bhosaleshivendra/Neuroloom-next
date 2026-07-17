const mongoose = require("mongoose");

const WorkflowBlueprintSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  name: { type: String, required: true },
  description: { type: String, default: "" },
  
  // The structure of the AI Organization (Stage 4 output)
  organizationDesign: { type: mongoose.Schema.Types.Mixed, default: {} },
  
  // The execution tasks and dependencies (Stage 6 output)
  architecture: { type: mongoose.Schema.Types.Mixed, default: {} },
  
  // Phased execution strategy (Stage 8 output)
  executionPlan: { type: mongoose.Schema.Types.Mixed, default: {} },
  
  // React flow nodes/edges layout snapshot
  graphLayout: { type: mongoose.Schema.Types.Mixed, default: {} },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

WorkflowBlueprintSchema.pre("save", function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("WorkflowBlueprint", WorkflowBlueprintSchema);
