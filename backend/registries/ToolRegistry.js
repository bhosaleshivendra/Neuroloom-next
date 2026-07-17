/**
 * TOOL REGISTRY
 * Every tool implements the same interface: validate(), execute(), health()
 * Agents declare which tools they are allowed to use via their definition in AgentRegistry.
 */

const tools = {
  web_search: {
    id: "web_search",
    name: "Web Search",
    description: "Search the web for real-time information on any topic.",
    inputSchema: {
      query: { type: "string", required: true, description: "Search query" },
      maxResults: { type: "number", required: false, default: 5 }
    },
    outputSchema: {
      success: { type: "boolean" },
      results: { type: "array" }
    },
    permissions: ["internet"],
    validate(params) {
      if (!params.query) throw new Error("web_search requires 'query' parameter.");
    },
    async execute(params) {
      this.validate(params);
      // Mock: In production integrate with SerpAPI, Brave Search, etc.
      return {
        success: true,
        results: [
          { title: `Search results for: ${params.query}`, snippet: "Top result summary from the web.", url: "https://example.com" }
        ]
      };
    },
    async health() { return { status: "ok", latency: 0 }; }
  },

  file_reader: {
    id: "file_reader",
    name: "File Reader",
    description: "Read and extract text content from uploaded files.",
    inputSchema: {
      filePath: { type: "string", required: true, description: "Path or reference to the file" }
    },
    outputSchema: {
      success: { type: "boolean" },
      content: { type: "string" }
    },
    permissions: ["filesystem"],
    validate(params) {
      if (!params.filePath) throw new Error("file_reader requires 'filePath' parameter.");
    },
    async execute(params) {
      this.validate(params);
      return { success: true, content: `[Mock file content from: ${params.filePath}]` };
    },
    async health() { return { status: "ok" }; }
  },

  document_reader: {
    id: "document_reader",
    name: "Document Reader",
    description: "Parse and extract structured data from documents (PDF, DOCX, CSV, etc.)",
    inputSchema: {
      documentId: { type: "string", required: true },
      format: { type: "string", required: false, default: "text" }
    },
    outputSchema: {
      success: { type: "boolean" },
      content: { type: "string" },
      pages: { type: "number" }
    },
    permissions: ["document_store"],
    validate(params) {
      if (!params.documentId) throw new Error("document_reader requires 'documentId'.");
    },
    async execute(params) {
      this.validate(params);
      return { success: true, content: `[Mock document content for ID: ${params.documentId}]`, pages: 3 };
    },
    async health() { return { status: "ok" }; }
  },

  knowledge_base: {
    id: "knowledge_base",
    name: "Knowledge Base",
    description: "Query the internal knowledge base for organizational information.",
    inputSchema: {
      query: { type: "string", required: true },
      collection: { type: "string", required: false, default: "general" }
    },
    outputSchema: {
      success: { type: "boolean" },
      answer: { type: "string" },
      confidence: { type: "number" }
    },
    permissions: ["knowledge_store"],
    validate(params) {
      if (!params.query) throw new Error("knowledge_base requires 'query'.");
    },
    async execute(params) {
      this.validate(params);
      return { success: true, answer: `[Mock KB answer for: "${params.query}" from collection: ${params.collection}]`, confidence: 0.85 };
    },
    async health() { return { status: "ok" }; }
  },

  database_query: {
    id: "database_query",
    name: "Database Query",
    description: "Execute read queries against the application's database.",
    inputSchema: {
      collection: { type: "string", required: true },
      filter: { type: "object", required: false, default: {} },
      limit: { type: "number", required: false, default: 10 }
    },
    outputSchema: {
      success: { type: "boolean" },
      records: { type: "array" },
      count: { type: "number" },
      query: { type: "object" }
    },
    permissions: ["database_read"],
    validate(params) {
      if (!params.collection) throw new Error("database_query requires 'collection'.");
    },
    async execute(params) {
      this.validate(params);
      return { success: true, records: [], count: 0, query: params };
    },
    async health() { return { status: "ok" }; }
  },

  calculator: {
    id: "calculator",
    name: "Calculator",
    description: "Perform arithmetic and financial calculations.",
    inputSchema: {
      expression: { type: "string", required: true, description: "Math expression to evaluate" }
    },
    outputSchema: {
      success: { type: "boolean" },
      expression: { type: "string" },
      result: { type: "number" }
    },
    permissions: [],
    validate(params) {
      if (!params.expression) throw new Error("calculator requires 'expression'.");
    },
    async execute(params) {
      this.validate(params);
      try {
        // Safe evaluation using Function constructor — only arithmetic
        const sanitized = params.expression.replace(/[^0-9+\-*/().,\s%]/g, "");
        // eslint-disable-next-line no-new-func
        const result = Function(`"use strict"; return (${sanitized})`)();
        return { success: true, expression: params.expression, result };
      } catch (e) {
        return { success: false, error: "Invalid expression" };
      }
    },
    async health() { return { status: "ok" }; }
  },

  email: {
    id: "email",
    name: "Email",
    description: "Compose and send email notifications to specified recipients.",
    inputSchema: {
      to: { type: "string", required: true },
      subject: { type: "string", required: true },
      body: { type: "string", required: true },
      cc: { type: "string", required: false }
    },
    outputSchema: {
      success: { type: "boolean" },
      sent: { type: "boolean" },
      to: { type: "string" },
      subject: { type: "string" },
      timestamp: { type: "string" }
    },
    permissions: ["email"],
    validate(params) {
      if (!params.to || !params.subject || !params.body) throw new Error("email requires 'to', 'subject', and 'body'.");
    },
    async execute(params) {
      this.validate(params);
      // Mock: In production integrate with SendGrid, SMTP, etc.
      return { success: true, sent: true, to: params.to, subject: params.subject, timestamp: new Date() };
    },
    async health() { return { status: "ok" }; }
  },

  code_executor: {
    id: "code_executor",
    name: "Code Executor",
    description: "Execute sandboxed code snippets for data processing and automation.",
    inputSchema: {
      language: { type: "string", required: true, enum: ["javascript", "python"] },
      code: { type: "string", required: true }
    },
    outputSchema: {
      success: { type: "boolean" },
      output: { type: "string" },
      exitCode: { type: "number" }
    },
    permissions: ["sandbox"],
    validate(params) {
      if (!params.language || !params.code) throw new Error("code_executor requires 'language' and 'code'.");
    },
    async execute(params) {
      this.validate(params);
      // Mock: In production use a sandboxed runner
      return { success: true, output: `[Mock execution of ${params.language} code]\nstdout: OK`, exitCode: 0 };
    },
    async health() { return { status: "ok" }; }
  }
};

function getTool(id) {
  return tools[id] || null;
}

function getAllTools() {
  return Object.values(tools).map(({ execute, validate, health, ...meta }) => meta);
}

async function executeTool(id, params) {
  const tool = getTool(id);
  if (!tool) throw new Error(`Tool not found: ${id}`);
  return await tool.execute(params);
}

module.exports = { tools, getTool, getAllTools, executeTool };
