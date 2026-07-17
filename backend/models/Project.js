const mongoose = require("mongoose");

const ProjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: "" },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false }, // Optional until auth is strict
  status: { type: String, enum: ["Active", "Archived"], default: "Active" },
  tags: [{ type: String }],
  
  // High-level settings for the project
  systemPrompt: { type: String, default: "" },
  memory: { type: mongoose.Schema.Types.Mixed, default: {} }, // Project-scoped persistent memory
  
  // Analytics aggregation
  workflowCount: { type: Number, default: 0 },
  knowledgeCount: { type: Number, default: 0 },
  lastExecutionAt: { type: Date, default: null },

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

ProjectSchema.pre("save", function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("Project", ProjectSchema);
