const mongoose = require("mongoose");

const WorkflowSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: false },
  prompt: { type: String, required: true },
  status: { 
    type: String, 
    enum: ["Planning", "Pending", "Running", "Waiting Approval", "Completed", "Failed", "Cancelled"], 
    default: "Planning" 
  },
  result: { type: mongoose.Schema.Types.Mixed, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

WorkflowSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("Workflow", WorkflowSchema);
