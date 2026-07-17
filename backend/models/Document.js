const mongoose = require("mongoose");

const DocumentSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: false },
  knowledgeBaseId: { type: mongoose.Schema.Types.ObjectId, ref: "KnowledgeBase", required: false },
  
  filename: { type: String, required: true },
  originalName: { type: String, required: true },
  mimetype: { type: String, required: true },
  size: { type: Number, required: true }, // in bytes
  
  path: { type: String, required: true }, // S3 key or local path
  status: { type: String, enum: ["Uploaded", "Processing", "Indexed", "Failed"], default: "Uploaded" },
  
  // Indexing details
  chunksCount: { type: Number, default: 0 },
  errorLog: { type: String, default: "" },
  
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Document", DocumentSchema);
