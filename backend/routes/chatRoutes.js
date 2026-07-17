const express = require('express');
const router = express.Router();
const LLMService = require('../services/LLMService');

router.post('/', async (req, res) => {
  try {
    const { prompt } = req.body;
    const response = await LLMService.generateContent(prompt, "You are a helpful assistant.");
    res.status(200).json({ response });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
