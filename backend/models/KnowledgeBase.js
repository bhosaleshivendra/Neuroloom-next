const mongoose = require("mongoose");

const KnowledgeBaseSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  name: { type: String, required: true },
  description: { type: String, default: "" },
  
  // High-level stats
  totalDocuments: { type: Number, default: 0 },
  totalChunks: { type: Number, default: 0 },
  
  // Vector store config
  embeddingModel: { type: String, default: "text-embedding-ada-002" },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

KnowledgeBaseSchema.pre("save", function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("KnowledgeBase", KnowledgeBaseSchema);
