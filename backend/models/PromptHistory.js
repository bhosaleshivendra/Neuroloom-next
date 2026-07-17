const mongoose = require("mongoose");

const PromptHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
  scope: { type: String, default: "global" },
  prompt: { type: String, required: true },
  workflowId: { type: mongoose.Schema.Types.ObjectId, ref: "Workflow", default: null },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("PromptHistory", PromptHistorySchema);
