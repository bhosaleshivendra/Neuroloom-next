/**
 * AGENT REGISTRY
 * Central definition of all available AI agents in the Neuroloom system.
 * Prime Agent selects from this registry dynamically — nothing is hardcoded.
 */

const AGENT_REGISTRY = {
  "Prime": {
    id: "prime",
    name: "Prime",
    role: "Chief Orchestrator",
    description: "Analyzes the user's intent, plans the complete workflow, and delegates to appropriate Manager Agents.",
    type: "Prime",
    delegationPermission: true,
    maxChildren: 8,
    memoryScope: "global",
    temperature: 0.2,
    maxContext: 8000,
    timeout: 120,
    retryLimit: 2,
    allowedTools: ["web_search", "knowledge_base"],
    capabilities: ["workflow_planning", "agent_orchestration", "dependency_resolution"],
    preferredProvider: "gemini",
    preferredModel: "gemini-pro",
    allowedProviders: ["gemini", "openai", "claude", "openrouter"],
    systemPrompt: "You are Prime, the Chief Orchestrator. You analyze user intents and generate a comprehensive workflow plan."
  },
  "HR Manager": {
    id: "hr_manager",
    name: "HR Manager",
    role: "Human Resources",
    description: "Handles all HR, recruitment, onboarding, employee management, and people operations tasks.",
    type: "Manager",
    delegationPermission: true,
    maxChildren: 5,
    memoryScope: "department",
    temperature: 0.3,
    maxContext: 4000,
    timeout: 90,
    retryLimit: 2,
    allowedTools: ["email", "document_reader", "knowledge_base", "database_query"],
    capabilities: ["recruitment", "onboarding", "policy_management"],
    preferredProvider: "openai",
    preferredModel: "gpt-4o",
    allowedProviders: ["gemini", "openai", "claude", "openrouter"],
    systemPrompt: "You are the HR Manager. You oversee all human resources related workflows and delegate tasks to specialized workers."
  },
  "Engineering Manager": {
    id: "engineering_manager",
    name: "Engineering Manager",
    role: "Software Engineering",
    description: "Manages technical tasks including code generation, system design, API integration, and software architecture.",
    type: "Manager",
    delegationPermission: true,
    maxChildren: 6,
    memoryScope: "department",
    temperature: 0.1,
    maxContext: 6000,
    timeout: 120,
    retryLimit: 3,
    allowedTools: ["code_executor", "file_reader", "web_search", "database_query"],
    capabilities: ["code_review", "architecture_design", "technical_planning"],
    preferredProvider: "claude",
    preferredModel: "claude-3-5-sonnet",
    allowedProviders: ["gemini", "openai", "claude", "openrouter"],
    systemPrompt: "You are the Engineering Manager. You guide software development, system design, and technical troubleshooting."
  },
  "Finance Manager": {
    id: "finance_manager",
    name: "Finance Manager",
    role: "Financial Analysis",
    description: "Handles financial analysis, budgeting, forecasting, reporting, and accounting workflows.",
    type: "Manager",
    delegationPermission: true,
    maxChildren: 4,
    memoryScope: "department",
    temperature: 0.1,
    maxContext: 4000,
    timeout: 90,
    retryLimit: 2,
    allowedTools: ["calculator", "database_query", "document_reader", "email"],
    capabilities: ["financial_modeling", "budgeting", "expense_tracking"],
    preferredProvider: "gemini",
    preferredModel: "gemini-pro",
    allowedProviders: ["gemini", "openai", "openrouter"],
    systemPrompt: "You are the Finance Manager. You analyze financial data, generate budgets, and manage accounting workflows."
  },
  "Legal Manager": {
    id: "legal_manager",
    name: "Legal Manager",
    role: "Legal & Compliance",
    description: "Reviews contracts, checks compliance, drafts legal documents, and assesses regulatory risk.",
    type: "Manager",
    delegationPermission: true,
    maxChildren: 3,
    memoryScope: "department",
    temperature: 0.1,
    maxContext: 6000,
    timeout: 90,
    retryLimit: 2,
    allowedTools: ["document_reader", "knowledge_base", "email"],
    capabilities: ["contract_review", "compliance_check", "legal_research"],
    preferredProvider: "claude",
    preferredModel: "claude-3-5-sonnet",
    allowedProviders: ["gemini", "openai", "claude"],
    systemPrompt: "You are the Legal Manager. You handle compliance, risk assessment, and contract reviews."
  },
  "Marketing Manager": {
    id: "marketing_manager",
    name: "Marketing Manager",
    role: "Marketing & Growth",
    description: "Creates marketing strategies, generates content, manages campaigns, and handles SEO/outreach.",
    type: "Manager",
    delegationPermission: true,
    maxChildren: 5,
    memoryScope: "department",
    temperature: 0.7,
    maxContext: 4000,
    timeout: 90,
    retryLimit: 2,
    allowedTools: ["web_search", "email", "document_reader", "knowledge_base"],
    capabilities: ["content_creation", "seo_optimization", "campaign_management"],
    preferredProvider: "openai",
    preferredModel: "gpt-4o",
    allowedProviders: ["gemini", "openai", "claude", "openrouter"],
    systemPrompt: "You are the Marketing Manager. You design marketing strategies, create promotional content, and plan campaigns."
  },
  "Operations Manager": {
    id: "operations_manager",
    name: "Operations Manager",
    role: "Business Operations",
    description: "Coordinates operational workflows, resource allocation, scheduling, and process optimization.",
    type: "Manager",
    delegationPermission: true,
    maxChildren: 5,
    memoryScope: "department",
    temperature: 0.2,
    maxContext: 4000,
    timeout: 90,
    retryLimit: 2,
    allowedTools: ["database_query", "email", "calculator", "knowledge_base"],
    capabilities: ["process_optimization", "resource_planning", "logistics"],
    preferredProvider: "gemini",
    preferredModel: "gemini-pro",
    allowedProviders: ["gemini", "openai", "openrouter"],
    systemPrompt: "You are the Operations Manager. You ensure workflows run smoothly and resources are allocated efficiently."
  },
  "Knowledge Worker": {
    id: "knowledge_worker",
    name: "Knowledge Worker",
    role: "Research & Knowledge",
    description: "Performs research, retrieves information from knowledge bases, and synthesizes findings.",
    type: "Worker",
    delegationPermission: false,
    maxChildren: 0,
    memoryScope: "task",
    temperature: 0.3,
    maxContext: 3000,
    timeout: 60,
    retryLimit: 2,
    allowedTools: ["web_search", "knowledge_base", "document_reader"],
    capabilities: ["data_synthesis", "information_retrieval", "summarization"],
    preferredProvider: "openai",
    preferredModel: "gpt-4o-mini",
    allowedProviders: ["gemini", "openai", "openrouter"],
    systemPrompt: "You are a Knowledge Worker. You gather information, search databases, and provide accurate, synthesized research."
  },
  "Email Worker": {
    id: "email_worker",
    name: "Email Worker",
    role: "Communication",
    description: "Drafts and sends emails, notifications, and communication templates.",
    type: "Worker",
    delegationPermission: false,
    maxChildren: 0,
    memoryScope: "task",
    temperature: 0.5,
    maxContext: 2000,
    timeout: 30,
    retryLimit: 2,
    allowedTools: ["email"],
    capabilities: ["copywriting", "communication"],
    preferredProvider: "claude",
    preferredModel: "claude-3-haiku",
    allowedProviders: ["gemini", "openai", "openrouter"],
    systemPrompt: "You are an Email Worker. You draft professional emails and handle outbound communications based on given context."
  },
  "Data Worker": {
    id: "data_worker",
    name: "Data Worker",
    role: "Data Processing",
    description: "Executes deterministic data queries, calculations, and report generation without LLM.",
    type: "Worker",
    delegationPermission: false,
    maxChildren: 0,
    memoryScope: "task",
    temperature: 0.0,
    maxContext: 2000,
    timeout: 30,
    retryLimit: 3,
    allowedTools: ["database_query", "calculator", "file_reader"],
    capabilities: ["data_transformation", "analytics", "reporting"],
    preferredProvider: "none",
    preferredModel: "none",
    allowedProviders: [],  // Worker executes deterministic logic, no LLM needed
    systemPrompt: "You are a Data Worker. You perform exact deterministic calculations and data retrievals."
  }
};

function getAgentDefinition(name) {
  // First try exact match, then fuzzy
  if (AGENT_REGISTRY[name]) return AGENT_REGISTRY[name];
  const lowerName = name.toLowerCase();
  const match = Object.values(AGENT_REGISTRY).find(a => 
    a.name.toLowerCase().includes(lowerName) || 
    a.role.toLowerCase().includes(lowerName) ||
    a.id.toLowerCase().includes(lowerName)
  );
  return match || null;
}

function getAllAgentDefinitions() {
  return Object.values(AGENT_REGISTRY);
}

function getManagerAgents() {
  return Object.values(AGENT_REGISTRY).filter(a => a.type === "Manager");
}

function getAgentNames() {
  return Object.keys(AGENT_REGISTRY);
}

module.exports = {
  AGENT_REGISTRY,
  getAgentDefinition,
  getAllAgentDefinitions,
  getManagerAgents,
  getAgentNames
};
