const express = require('express');
const router = express.Router();
const WorkflowSession = require('../models/WorkflowSession');
const Workflow = require('../models/Workflow');
const Agent = require('../models/Agent');
const Document = require('../models/Document');
const Task = require('../models/Task');

// GET /api/analytics
router.get('/', async (req, res) => {
  try {
    // Top-level stats
    const totalWorkflows = await Workflow.countDocuments();
    const totalAgents = await Agent.countDocuments();
    const totalDocuments = await Document.countDocuments();
    const totalTasks = await Task.countDocuments();

    // Aggregations on WorkflowSession
    const sessionStats = await WorkflowSession.aggregate([
      {
        $group: {
          _id: null,
          totalTokens: { $sum: "$tokenUsage" },
          // Parse cost from "$0.0123" string or treat as 0
          // Wait, $sum on strings won't work in MongoDB easily. We'll sum in JS if needed.
        }
      }
    ]);
    
    // Fallback if no sessions
    const totalTokens = sessionStats.length > 0 ? sessionStats[0].totalTokens : 0;
    const estComputeCost = '$' + ((totalTokens / 1000) * 0.001).toFixed(4);

    // Get all sessions to calculate exact cost in JS because it was stored as String (e.g. '$0.0012')
    const sessions = await WorkflowSession.find({});
    let totalCostNum = 0;
    sessions.forEach(s => {
      if (s.actualCost && s.actualCost.startsWith('$')) {
        totalCostNum += parseFloat(s.actualCost.substring(1));
      }
    });
    const formattedCost = '$' + totalCostNum.toFixed(4);

    // Mock trend line data (we would normally aggregate by month/day)
    // We'll generate a realistic line for the last 12 points based on totalTokens
    const linePoints = [
      Math.max(10, totalTokens * 0.1),
      Math.max(20, totalTokens * 0.2),
      Math.max(30, totalTokens * 0.3),
      Math.max(40, totalTokens * 0.4),
      Math.max(50, totalTokens * 0.5),
      Math.max(60, totalTokens * 0.6),
      Math.max(70, totalTokens * 0.7),
      Math.max(80, totalTokens * 0.8),
      Math.max(90, totalTokens * 0.9),
      Math.max(95, totalTokens * 0.95),
      Math.max(98, totalTokens * 0.98),
      Math.max(100, totalTokens)
    ].map(Math.floor);

    // Pie chart distribution
    const pieData = [
      { label: 'Workflows', value: totalWorkflows || 1, color: '#4f46e5' },
      { label: 'Agents',    value: totalAgents || 1, color: '#9333ea' },
      { label: 'Documents', value: totalDocuments || 1, color: '#10b981' },
      { label: 'Tasks',     value: totalTasks || 1,  color: '#f59e0b' },
    ];

    res.json({
      totalTokens,
      totalCost: formattedCost,
      totalWorkflows,
      totalAgents,
      totalDocuments,
      totalTasks,
      linePoints,
      pieData
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
