/**
 * PRIME VALIDATOR
 * ─────────────────────────────────────────────────────────
 * Runs after the ExecutionEngine finishes a workflow.
 * Analyzes the final state of all tasks.
 * If any failed, identifies the failed branch and recommends
 * self-healing actions (retry, fallback provider, etc.).
 */
const Task = require('../models/Task');
const WorkflowSession = require('../models/WorkflowSession');
const ExecutionLog = require('../models/ExecutionLog');

function emitLog(io, workflowId, message, type = "info") {
  const log = new ExecutionLog({ workflowId, message, type });
  log.save().catch(() => {});
  if (io) io.to(workflowId.toString()).emit("workflow_log", { message, type, timestamp: new Date() });
}

class PrimeValidator {
  
  async validateWorkflow(workflowId, io) {
    emitLog(io, workflowId, "🕵️‍♂️ Prime Validator: Analyzing execution results...", "info");
    
    try {
      const session = await WorkflowSession.findOne({ workflowId });
      const tasks = await Task.find({ workflowId });
      
      const failedTasks = tasks.filter(t => t.status === "Failed");
      const cancelledTasks = tasks.filter(t => t.status === "Cancelled");
      const completedTasks = tasks.filter(t => t.status === "Completed");
      
      const passed = failedTasks.length === 0 && cancelledTasks.length === 0;
      const score = Math.round((completedTasks.length / Math.max(tasks.length, 1)) * 100);
      
      const result = {
        passed,
        score,
        failedTasks: failedTasks.map(t => ({ id: t._id, name: t.name, error: t.result?.error || 'Unknown error' })),
        warnings: [],
        recommendation: "none",
        needsIteration: !passed
      };

      if (passed) {
        emitLog(io, workflowId, `✅ Prime Validator: Workflow successful (Score: ${score}%).`, "success");
        result.recommendation = "complete";
      } else {
        emitLog(io, workflowId, `⚠️ Prime Validator: Identified ${failedTasks.length} failed tasks. Analyzing branches...`, "warning");
        
        const criticalPath = session.workflowArchitecture?.criticalPath || [];
        const criticalFailures = failedTasks.filter(t => criticalPath.includes(t.name) || criticalPath.includes(t.id));
        
        if (criticalFailures.length > 0) {
          result.warnings.push(`Critical path failed at: ${criticalFailures.map(t=>t.name).join(', ')}`);
          result.recommendation = "retry_with_fallback";
          emitLog(io, workflowId, "🔄 Recommendation: Retry failed branch with fallback provider.", "warning");
        } else {
          result.warnings.push("Non-critical tasks failed.");
          result.recommendation = "skip_and_continue";
          emitLog(io, workflowId, "⏭️ Recommendation: Failures were non-critical. Can proceed or retry.", "info");
        }
      }

      if (session) {
        session.validationResult = result;
        await session.save();
      }

      if (io) {
        io.to(workflowId.toString()).emit("validation_result", result);
      }

      return result;
      
    } catch (e) {
      console.error("[PrimeValidator] Validation error:", e);
      emitLog(io, workflowId, `❌ Prime Validator Error: ${e.message}`, "error");
      return { passed: false, error: e.message };
    }
  }
}

module.exports = new PrimeValidator();
