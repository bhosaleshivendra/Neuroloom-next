const express = require('express');
const router = express.Router();
const ApiKey = require('../models/ApiKey');
const ProviderConfig = require('../models/ProviderConfig');
const LLMService = require('../services/LLMService');
const { getAllTools } = require('../registries/ToolRegistry');
const { getAllAgentDefinitions } = require('../registries/AgentRegistry');

// ─── Helper ────────────────────────────────────────────────────────────
async function getOrCreateConfig() {
  let cfg = await ProviderConfig.findOne({ scope: "global" });
  if (!cfg) {
    cfg = new ProviderConfig({ scope: "global" });
    await cfg.save();
  }
  return cfg;
}

// ─── GET /api/settings/providers ──────────────────────────────────────
router.get('/providers', async (req, res) => {
  try {
    const config = await getOrCreateConfig();
    const apiKeys = await ApiKey.find({}, { encryptedKey: 0 }); // Never expose key

    const providerStatuses = {};
    for (const k of apiKeys) {
      providerStatuses[k.provider] = {
        status: k.status,
        lastValidated: k.lastValidated,
        availableModels: k.availableModels
      };
    }

    res.json({
      activeProvider: config.activeProvider,
      selectedModel: config.selectedModel,
      fallbackOrder: config.fallbackOrder,
      systemConfig: config.systemConfig,
      enabledPlugins: config.enabledPlugins,
      providerStatuses
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ─── POST /api/settings/provider ──────────────────────────────────────
router.post('/provider', async (req, res) => {
  try {
    const { activeProvider, selectedModel, fallbackOrder, systemConfig, enabledPlugins } = req.body;
    const config = await getOrCreateConfig();

    if (activeProvider) config.activeProvider = activeProvider;
    if (selectedModel !== undefined) config.selectedModel = selectedModel;
    if (fallbackOrder) config.fallbackOrder = fallbackOrder;
    if (systemConfig) config.systemConfig = { ...config.systemConfig, ...systemConfig };
    if (enabledPlugins) config.enabledPlugins = enabledPlugins;
    config.updatedAt = Date.now();

    await config.save();
    LLMService.invalidateCache();

    res.json({ success: true, config });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ─── POST /api/settings/apikey ─────────────────────────────────────────
router.post('/apikey', async (req, res) => {
  try {
    const { provider, apiKey } = req.body;
    if (!provider || !apiKey) return res.status(400).json({ error: "provider and apiKey are required." });

    // Validate key first
    const validation = await LLMService.validateKey(provider, apiKey);

    // Encrypt and upsert
    const encrypted = ApiKey.encrypt(apiKey);
    let keyDoc = await ApiKey.findOne({ provider });
    if (keyDoc) {
      keyDoc.encryptedKey = encrypted;
      keyDoc.status = validation.status;
      keyDoc.availableModels = validation.models;
      keyDoc.lastValidated = new Date();
      await keyDoc.save();
    } else {
      keyDoc = new ApiKey({
        provider,
        encryptedKey: encrypted,
        status: validation.status,
        availableModels: validation.models,
        lastValidated: new Date()
      });
      await keyDoc.save();
    }

    LLMService.invalidateCache();

    res.json({
      success: true,
      provider,
      status: validation.status,
      modelCount: validation.models.length,
      availableModels: validation.models
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ─── DELETE /api/settings/apikey/:provider ─────────────────────────────
router.delete('/apikey/:provider', async (req, res) => {
  try {
    await ApiKey.deleteOne({ provider: req.params.provider });
    LLMService.invalidateCache();
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ─── GET /api/settings/models/:provider ───────────────────────────────
router.get('/models/:provider', async (req, res) => {
  try {
    const { provider } = req.params;
    const models = await LLMService.fetchModels(provider);
    
    // Cache models to ApiKey doc
    const keyDoc = await ApiKey.findOne({ provider });
    if (keyDoc && models.length) {
      keyDoc.availableModels = models;
      await keyDoc.save();
    }

    res.json({ provider, models });
  } catch (e) {
    res.status(500).json({ error: e.message, models: [] });
  }
});

// ─── GET /api/settings/registry ───────────────────────────────────────
router.get('/registry', async (req, res) => {
  try {
    const agents = getAllAgentDefinitions();
    const tools = getAllTools();
    res.json({ agents, tools });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
