const mongoose = require("mongoose");

// ProviderConfig: stores active provider, selected model, fallback order and system config
const ProviderConfigSchema = new mongoose.Schema({
  scope: { type: String, default: "global" }, // "global" or per-userId
  activeProvider: {
    type: String,
    enum: ["gemini", "openai", "claude", "grok", "openrouter", "ollama"],
    default: "gemini"
  },
  selectedModel: { type: String, default: "" },
  fallbackOrder: {
    type: [String],
    default: ["gemini", "openrouter", "ollama", "openai"]
  },
  systemConfig: {
    maxWorkflowDepth: { type: Number, default: 5 },
    maxWorkerAgents: { type: Number, default: 10 },
    retryCount: { type: Number, default: 3 },
    executionTimeout: { type: Number, default: 300 },
    parallelExecution: { type: Boolean, default: true },
    loggingLevel: { type: String, default: "verbose" }
  },
  enabledPlugins: { type: [String], default: ['analytics', 'github', 'drive', 'docs', 'sheets', 'pdf', 'slides'] },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("ProviderConfig", ProviderConfigSchema);
