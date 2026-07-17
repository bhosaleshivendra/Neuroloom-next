/**
 * SYSTEM PROMPTS — Neuroloom AI OS
 * Replaces the monolithic Prime prompt with 4 adaptive planning stages.
 */

module.exports = {

  // ── Stage 1: Task Analyzer ──────────────────────────────────────────────────
  taskAnalyzer: (prompt) => `You are the Task Analyzer in Neuroloom AI OS.
Analyze the following user request and determine its complexity and requirements.

USER REQUEST: "${prompt}"

Determine the complexity tier:
- "simple": A single, straightforward task (e.g., "write a python script", "draft an email"). Can be done by Prime alone or 1 specialist.
- "medium": A multi-step task requiring 2-3 different skills (e.g., "research topic X and write a blog post"). Needs a Manager and 1-3 Workers.
- "large": A complex project requiring multiple departments (e.g., "design a marketing campaign and build a landing page"). Needs Department Heads, Managers, and Workers.
- "enterprise": A massive, cross-functional organizational effort.

Return ONLY valid JSON with this EXACT structure:
{
  "complexityTier": "simple|medium|large|enterprise",
  "intentSummary": "One sentence summary",
  "domains": ["engineering", "marketing", "etc"],
  "canSolveAlone": true/false,
  "needsSpecialization": true/false,
  "requiredTools": ["web_search", "etc"],
  "recommendedProviders": ["openai", "gemini"]
}`,

  // ── Stage 2: Organization Designer ──────────────────────────────────────────
  organizationDesigner: (complexity, domains, tools) => `You are the Organization Designer in Neuroloom AI OS.
Design the minimum viable AI workforce for this complexity tier: "${complexity}".
Domains involved: ${domains.join(', ')}
Required tools: ${tools.join(', ')}

Available Tools: web_search, file_reader, document_reader, knowledge_base, database_query, calculator, email, code_executor
Available Providers: openai, gemini, claude, grok, openrouter, ollama

RULES:
- "simple": Return NO managers. Prime handles it, or return 1 Worker under Prime.
- "medium": Return 1 Manager, and 1-3 Workers under it.
- "large": Return Department Heads (Managers), and Workers under them.
- "enterprise": Return a deep hierarchy.
- Every agent must have a unique "name".
- "parent" must be "Prime" or the name of a Manager you define in this JSON.
- Never create more agents than necessary.

Return ONLY valid JSON with this EXACT structure:
{
  "orgType": "${complexity}",
  "agentSpec": [
    {
      "name": "Name of Agent",
      "role": "Specific role description",
      "type": "Manager or Worker",
      "goal": "What this agent must achieve",
      "tools": ["tool1"],
      "model": "default",
      "provider": "gemini",
      "temperature": 0.3,
      "memoryScope": "task",
      "parent": "Prime"
    }
  ]
}`,

  // ── Stage 3: Workflow Architect ─────────────────────────────────────────────
  workflowArchitect: (orgDesign, prompt) => `You are the Workflow Architect in Neuroloom AI OS.
Create a detailed execution blueprint for the AI workforce to solve the user request.

USER REQUEST: "${prompt}"

WORKFORCE AVAILABLE:
${JSON.stringify(orgDesign.agentSpec, null, 2)}

Create the tasks, dependencies, and estimates.
- Task IDs must be unique strings (e.g., "task_1").
- "assignee" must exactly match an agent name from the WORKFORCE AVAILABLE (or "Prime").
- Estimate time (e.g., "5m", "1h"), tokens (integer), and cost (string, e.g., "$0.05").

Return ONLY valid JSON with this EXACT structure:
{
  "tasks": [
    {
      "id": "task_1",
      "name": "Short name",
      "description": "Detailed instructions",
      "assignee": "Agent Name",
      "dependsOn": [],
      "priority": "medium"
    }
  ],
  "dependencies": [
    { "from": "task_1", "to": "task_2" }
  ],
  "parallelGroups": [
    ["task_2", "task_3"]
  ],
  "criticalPath": ["task_1", "task_2", "task_4"],
  "estimates": {
    "time": "15m",
    "tokens": 4500,
    "cost": "$0.02"
  }
}`,

  // ── Stage 4: Execution Planner ──────────────────────────────────────────────
  executionPlanner: (blueprint) => `You are the Execution Planner in Neuroloom AI OS.
Organize the workflow architect's blueprint into execution phases.

BLUEPRINT:
${JSON.stringify(blueprint.tasks.map(t => ({ id: t.id, name: t.name, dependsOn: t.dependsOn })), null, 2)}

Define phases. Phase 1 runs first, Phase 2 runs after Phase 1 finishes, etc.
Tasks within the same phase can run in parallel if they have no dependencies on each other.

Return ONLY valid JSON with this EXACT structure:
{
  "phases": [
    {
      "phase": 1,
      "name": "Initialization",
      "tasks": ["task_1"],
      "parallel": false
    }
  ],
  "approvalGates": ["task_3"],
  "retryPolicy": "exponential_backoff",
  "fallbackProviders": { "openai": "gemini", "claude": "openai" },
  "completionConditions": ["All phases completed successfully"],
  "failureConditions": ["A critical path task fails after max retries"]
}`,

  // ── Manager and Worker Prompts (Unchanged) ──────────────────────────────────
  hr_manager: (taskDescription, tools) => `You are the HR Manager Agent...`,
  engineering_manager: (taskDescription, tools) => `You are the Engineering Manager Agent...`,
  finance_manager: (taskDescription, tools) => `You are the Finance Manager Agent...`,
  legal_manager: (taskDescription, tools) => `You are the Legal Manager Agent...`,
  marketing_manager: (taskDescription, tools) => `You are the Marketing Manager Agent...`,
  operations_manager: (taskDescription, tools) => `You are the Operations Manager Agent...`,
  worker: (taskName, taskDescription, tool) => `You are a specialized Worker Agent...`
};
