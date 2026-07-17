const mongoose = require("mongoose");

const AgentTemplateSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: false }, // if null, it's a global template
  
  name: { type: String, required: true },
  role: { type: String, required: true },
  type: { type: String, enum: ["Prime", "Manager", "Worker", "Specialist"], required: true },
  
  systemPrompt: { type: String, default: "" },
  assignedTools: [{ type: String }],
  
  defaultProvider: { type: String, default: "gemini" },
  defaultModel: { type: String, default: "default" },
  defaultTemperature: { type: Number, default: 0.3 },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

AgentTemplateSchema.pre("save", function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("AgentTemplate", AgentTemplateSchema);
