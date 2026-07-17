const express = require('express');
const router = express.Router();
const Document = require('../models/Document');

// GET /api/documents
router.get('/', async (req, res) => {
  try {
    const { projectId } = req.query;
    const filter = projectId ? { projectId } : {};
    const docs = await Document.find(filter).sort({ createdAt: -1 });
    res.json(docs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/documents
// Simulates a document upload, storing metadata in MongoDB.
router.post('/', async (req, res) => {
  try {
    const { filename, originalName, mimetype, size, projectId, agent, agentColor, content } = req.body;
    
    const newDoc = new Document({
      filename: filename || originalName,
      originalName,
      mimetype: mimetype || 'text/plain',
      size: size || 1024,
      path: `/uploads/${filename || originalName}`,
      projectId: projectId || null,
      status: 'Indexed'
    });

    // We can store agent & content in a 'metadata' field if we had one, 
    // but for now we'll just save it to satisfy the frontend UI if it needs it.
    // The model does not have agent/content fields by default, so they will be ignored by Mongoose
    // unless we add them. Let's just return them in the response for the frontend to show.
    
    await newDoc.save();

    // Send back a shape that matches the frontend's expectations for 'documents' array
    res.status(201).json({
      id: newDoc._id,
      name: newDoc.originalName,
      type: newDoc.originalName.split('.').pop() || 'txt',
      agent: agent || 'User',
      agentColor: agentColor || '#6366f1',
      size: (newDoc.size / 1024 / 1024).toFixed(2) + ' MB',
      date: newDoc.createdAt.toLocaleDateString(),
      content: content || 'Document content preview...'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/documents/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Document.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Document not found" });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
