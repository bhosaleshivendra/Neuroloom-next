require('dotenv').config();
const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');

const User = require('../models/User');
const Project = require('../models/Project');
const KnowledgeBase = require('../models/KnowledgeBase');
const Document = require('../models/Document');
const AgentTemplate = require('../models/AgentTemplate');
const Agent = require('../models/Agent');
const WorkflowBlueprint = require('../models/WorkflowBlueprint');
const Workflow = require('../models/Workflow');
const Task = require('../models/Task');
const WorkflowSession = require('../models/WorkflowSession');
const ProviderConfig = require('../models/ProviderConfig');
const ApiKey = require('../models/ApiKey');

// Optional: ExecutionLog model if it exists, but I'll skip it if it's not strictly required,
// or I'll try to require it and catch if it doesn't exist.
let ExecutionLog;
try { ExecutionLog = require('../models/ExecutionLog'); } catch(e) {}

const DB_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/neuroloom';

const projectNames = [
  'AI Customer Support Automation', 'HR Recruitment Assistant', 'Legal Contract Review',
  'Sales Lead Qualification', 'Manufacturing Quality Inspection', 'University Knowledge Assistant',
  'Invoice Automation', 'Hospital Appointment Copilot', 'Retail Inventory Intelligence',
  'Enterprise Document Processor'
];

const docAssets = [
  { name: 'Employee_Handbook_2026.pdf', mime: 'application/pdf', type: 'Knowledge' },
  { name: 'Quarterly_Business_Report.pdf', mime: 'application/pdf', type: 'Report' },
  { name: 'Product_Manual_v3.pdf', mime: 'application/pdf', type: 'Knowledge' },
  { name: 'Sales_Dashboard_Global.xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', type: 'Data' },
  { name: 'Employee_Database_HR.xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', type: 'Data' },
  { name: 'Business_Pitch_Deck.pptx', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', type: 'Presentation' },
  { name: 'Architecture_Overview_v2.pptx', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', type: 'Presentation' },
  { name: 'Company_Logo_Primary.svg', mime: 'image/svg+xml', type: 'Image' },
  { name: 'Workflow_Illustration_1.svg', mime: 'image/svg+xml', type: 'Image' }
];

async function seed() {
  try {
    await mongoose.connect(DB_URI);
    console.log('Connected to MongoDB');

    // 1. Wipe DB
    console.log('Wiping existing data...');
    await User.deleteMany({});
    await Project.deleteMany({});
    await KnowledgeBase.deleteMany({});
    await Document.deleteMany({});
    await AgentTemplate.deleteMany({});
    await Agent.deleteMany({});
    await WorkflowBlueprint.deleteMany({});
    await Workflow.deleteMany({});
    await Task.deleteMany({});
    await WorkflowSession.deleteMany({});
    await ProviderConfig.deleteMany({});
    await ApiKey.deleteMany({});
    if (ExecutionLog) await ExecutionLog.deleteMany({});

    // 2. Setup User & Config
    console.log('Seeding Users & Settings...');
    const user = new User({
      name: 'Admin User',
      username: 'admin',
      companyName: 'Neuroloom Demo Inc.',
      email: 'admin@neuroloom.ai',
      password: 'hashed_password_mock',
      role: 'admin'
    });
    await user.save();

    const config = new ProviderConfig({
      scope: 'global',
      activeProvider: 'openai',
      selectedModel: 'gpt-4o',
      enabledPlugins: ['analytics', 'github', 'drive', 'docs', 'sheets', 'pdf', 'slides']
    });
    await config.save();

    const apiKey = new ApiKey({
      provider: 'openai',
      encryptedKey: 'mock_encrypted_key',
      status: 'Connected',
      availableModels: ['gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo']
    });
    await apiKey.save();

    // 3. Projects
    console.log('Seeding Projects...');
    const projects = [];
    for (const name of projectNames) {
      const p = new Project({
        name,
        description: faker.company.catchPhrase(),
        userId: user._id,
        status: faker.helpers.arrayElement(['Active', 'Active', 'Archived']), // Mostly active
        tags: [faker.commerce.department(), faker.hacker.noun()]
      });
      await p.save();
      projects.push(p);
    }

    // 4. Knowledge Base & Documents
    console.log('Seeding Knowledge & Documents...');
    const kbs = [];
    for (const p of projects) {
      const kb = new KnowledgeBase({
        projectId: p._id,
        name: `${p.name} KB`,
        description: `Knowledge base for ${p.name}`
      });
      await kb.save();
      kbs.push(kb);

      // Add a couple of demo physical files
      for (let i = 0; i < 3; i++) {
        const asset = faker.helpers.arrayElement(docAssets);
        const doc = new Document({
          projectId: p._id,
          knowledgeBaseId: kb._id,
          filename: asset.name,
          originalName: asset.name,
          mimetype: asset.mime,
          size: faker.number.int({ min: 102400, max: 5048000 }),
          path: `/uploads/demo_assets/${asset.name}`,
          status: 'Indexed',
          chunksCount: faker.number.int({ min: 10, max: 200 }),
          uploadedBy: user._id
        });
        await doc.save();
      }
    }

    // 5. Agent Templates & Agents
    console.log('Seeding AI Workforce...');
    const roles = [
      { name: 'Optimus', type: 'Prime', role: 'Prime Coordinator', prompt: 'Coordinate all agents.' },
      { name: 'Atlas', type: 'Manager', role: 'Engineering Manager', prompt: 'Oversee technical tasks.' },
      { name: 'Hera', type: 'Manager', role: 'HR Manager', prompt: 'Manage recruitment and HR.' },
      { name: 'Cypher', type: 'Worker', role: 'Developer', prompt: 'Write and review code.' },
      { name: 'Nexus', type: 'Worker', role: 'Researcher', prompt: 'Gather web insights.' },
      { name: 'Aria', type: 'Worker', role: 'Analyst', prompt: 'Analyze data and output reports.' },
      { name: 'Leon', type: 'Worker', role: 'Validator', prompt: 'Verify output for accuracy.' },
      { name: 'Nova', type: 'Worker', role: 'Writer', prompt: 'Draft documentation and content.' }
    ];

    const templates = [];
    for (const r of roles) {
      const t = new AgentTemplate({
        name: r.name,
        role: r.role,
        type: r.type,
        systemPrompt: r.prompt,
        assignedTools: ['web_search', 'database_query'],
        defaultProvider: 'openai',
        defaultModel: 'gpt-4o'
      });
      await t.save();
      templates.push(t);
    }

    // 6. Workflows & Blueprints
    console.log('Seeding Workflows & Blueprints...');
    for (const p of projects) {
      // 1 Blueprint per project
      const bp = new WorkflowBlueprint({
        projectId: p._id,
        name: `${p.name} Standard Flow`,
        description: `Standard operating procedure for ${p.name}`,
        versionCount: 1
      });
      await bp.save();

      // 1 Active Workflow per project
      const wf = new Workflow({
        userId: user._id,
        projectId: p._id,
        prompt: `Execute the ${p.name} standard operating procedure`,
        status: faker.helpers.arrayElement(['Running', 'Completed', 'Pending'])
      });
      await wf.save();

      // Assign Agents to Workflow
      const wfAgents = [];
      // Assign 1 Prime
      const primeT = templates.find(t => t.type === 'Prime');
      const prime = new Agent({
        workflowId: wf._id,
        projectId: p._id,
        name: primeT.name,
        role: primeT.role,
        type: primeT.type,
        model: primeT.defaultModel,
        provider: primeT.defaultProvider,
        systemPrompt: primeT.systemPrompt,
        enabled: true,
        status: 'Completed'
      });
      await prime.save();
      wfAgents.push(prime);

      // Assign 1 Manager
      const mgrT = templates.find(t => t.type === 'Manager');
      const mgr = new Agent({
        workflowId: wf._id,
        projectId: p._id,
        parentAgentId: prime._id,
        name: mgrT.name,
        role: mgrT.role,
        type: mgrT.type,
        model: mgrT.defaultModel,
        provider: mgrT.defaultProvider,
        systemPrompt: mgrT.systemPrompt,
        enabled: true,
        status: 'Completed'
      });
      await mgr.save();
      wfAgents.push(mgr);

      // Assign 3-5 Workers
      const numWorkers = faker.number.int({ min: 3, max: 5 });
      for (let w = 0; w < numWorkers; w++) {
        const wkrT = faker.helpers.arrayElement(templates.filter(t => t.type === 'Worker'));
        const wkr = new Agent({
          workflowId: wf._id,
          projectId: p._id,
          parentAgentId: mgr._id,
          name: wkrT.name,
          role: wkrT.role,
          type: wkrT.type,
          model: wkrT.defaultModel,
          provider: wkrT.defaultProvider,
          systemPrompt: wkrT.systemPrompt,
          enabled: true,
          status: 'Completed'
        });
        await wkr.save();
        wfAgents.push(wkr);
      }

      // Generate Tasks for the workflow
      for (let i = 0; i < 5; i++) {
        const assigned = faker.helpers.arrayElement(wfAgents);
        const task = new Task({
          workflowId: wf._id,
          agentId: assigned._id,
          name: faker.hacker.verb() + ' ' + faker.hacker.noun(),
          description: faker.lorem.sentence(),
          status: faker.helpers.arrayElement(['Pending', 'Running', 'Completed']),
          priority: faker.helpers.arrayElement(['low', 'medium', 'high', 'critical'])
        });
        await task.save();
      }

      // 7. Sessions & Logs (200 total spread across workflows)
      for (let s = 0; s < 20; s++) {
        const session = new WorkflowSession({
          workflowId: wf._id,
          status: faker.helpers.arrayElement(['Completed', 'Completed', 'Failed', 'Running']),
          startedAt: faker.date.recent({ days: 30 }),
          completedAt: faker.date.recent({ days: 10 }),
          tokenUsage: faker.number.int({ min: 500, max: 25000 }),
          actualCost: '$' + faker.finance.amount({ min: 0.01, max: 2.50, dec: 4 })
        });
        await session.save();

        if (ExecutionLog) {
          // Generate logs for this session
          for (let l = 0; l < 10; l++) {
            const log = new ExecutionLog({
              sessionId: session._id,
              workflowId: wf._id,
              agentId: faker.helpers.arrayElement(wfAgents)._id,
              action: faker.helpers.arrayElement(['Task Started', 'Task Completed', 'Validation', 'Provider Switched', 'Prime Planning']),
              message: faker.hacker.phrase(),
              timestamp: faker.date.recent({ days: 30 })
            });
            await log.save();
          }
        }
      }
    }

    console.log('✅ Successfully seeded Neuroloom Demo Data!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error during seeding:', err);
    process.exit(1);
  }
}

seed();
