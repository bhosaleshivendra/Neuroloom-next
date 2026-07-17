/**
 * LLM SERVICE — Provider-Agnostic
 * ─────────────────────────────────────────────
 * All AI agents use this single service.
 * Provider selection: DB-stored ProviderConfig (falls back to .env).
 * Automatic fallback chain on failure.
 * Keys are NEVER exposed outside this module.
 */
const axios = require('axios');
const OpenAI = require('openai');
const { GoogleGenAI } = require('@google/genai');

let ApiKey, ProviderConfig;
try {
  ApiKey = require('../models/ApiKey');
  ProviderConfig = require('../models/ProviderConfig');
} catch (e) {
  // Models not yet available during startup
}

class LLMService {
  constructor() {
    // Will be loaded from DB on first call
    this._configCache = null;
    this._cacheExpiry = 0;
  }

  // ─── Load config from DB with 60s cache ──────────────────────────────
  async _getConfig() {
    if (this._configCache && Date.now() < this._cacheExpiry) {
      return this._configCache;
    }
    try {
      const cfg = await ProviderConfig.findOne({ scope: "global" });
      this._configCache = cfg;
      this._cacheExpiry = Date.now() + 60000;
      return cfg;
    } catch (e) {
      return null;
    }
  }

  async _getDecryptedKey(provider) {
    try {
      const keyDoc = await ApiKey.findOne({ provider });
      if (!keyDoc) return null;
      return keyDoc.getKey();
    } catch (e) {
      return null;
    }
  }

  // ─── Main entry point ─────────────────────────────────────────────────
  async generateContent(prompt, systemInstruction = null, overrideProvider = null) {
    const config = await this._getConfig();
    const activeProvider = overrideProvider || (config?.activeProvider) || process.env.LLM_PROVIDER || 'gemini';
    const fallbackOrder = config?.fallbackOrder || [activeProvider, 'openrouter', 'ollama', 'openai'];

    // Build ordered list: active provider first, then fallbacks (deduplicated)
    const orderToTry = [activeProvider, ...fallbackOrder.filter(p => p !== activeProvider)];

    for (const provider of orderToTry) {
      try {
        console.log(`[LLMService] Attempting provider: ${provider}`);
        const result = await this._callProvider(provider, prompt, systemInstruction);
        return result;
      } catch (err) {
        console.warn(`[LLMService] Provider ${provider} failed: ${err.message}. Trying next...`);
      }
    }

    throw new Error("[LLMService] All providers failed. Please check your API keys in Settings.");
  }

  async _callProvider(provider, prompt, systemInstruction) {
    switch (provider) {
      case 'gemini':    return await this._callGemini(prompt, systemInstruction);
      case 'openai':    return await this._callOpenAI(prompt, systemInstruction);
      case 'claude':    return await this._callClaude(prompt, systemInstruction);
      case 'grok':      return await this._callGrok(prompt, systemInstruction);
      case 'openrouter':return await this._callOpenRouter(prompt, systemInstruction);
      case 'ollama':    return await this._callOllama(prompt, systemInstruction);
      default:          throw new Error(`Unknown provider: ${provider}`);
    }
  }

  async _callGemini(prompt, systemInstruction) {
    const key = await this._getDecryptedKey('gemini') || process.env.GEMINI_API_KEY;
    if (!key) throw new Error("Gemini API key not configured.");

    const config = await this._getConfig();
    const model = config?.selectedModel || 'gemini-2.5-flash';

    try {
      const ai = new GoogleGenAI({ apiKey: key });
      const reqConfig = {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        config: { temperature: 0.2, responseMimeType: "application/json" }
      };
      if (systemInstruction) reqConfig.systemInstruction = { parts: [{ text: systemInstruction }] };
      const response = await ai.models.generateContent({ model, ...reqConfig });
      return response.text;
    } catch (e) {
      // HTTP fallback
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
      const payload = {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, responseMimeType: "application/json" }
      };
      if (systemInstruction) payload.systemInstruction = { parts: [{ text: systemInstruction }] };
      const res = await axios.post(url, payload, { timeout: 60000 });
      return res.data.candidates[0].content.parts[0].text;
    }
  }

  async _callOpenAI(prompt, systemInstruction) {
    const key = await this._getDecryptedKey('openai') || process.env.OPENAI_API_KEY;
    if (!key) throw new Error("OpenAI API key not configured.");
    const openai = new OpenAI({ apiKey: key });
    const messages = [];
    if (systemInstruction) messages.push({ role: 'system', content: systemInstruction });
    messages.push({ role: 'user', content: prompt });
    const response = await openai.chat.completions.create({
      model: 'gpt-4o', messages, temperature: 0.2,
      response_format: { type: "json_object" }
    });
    return response.choices[0].message.content;
  }

  async _callClaude(prompt, systemInstruction) {
    const key = await this._getDecryptedKey('claude') || process.env.CLAUDE_API_KEY;
    if (!key) throw new Error("Claude API key not configured.");
    try {
      const Anthropic = require('@anthropic-ai/sdk');
      const anthropic = new Anthropic({ apiKey: key });
      const response = await anthropic.messages.create({
        model: 'claude-sonnet-4-5',
        max_tokens: 4096,
        system: systemInstruction || "You are a helpful AI assistant. Always return valid JSON.",
        messages: [{ role: 'user', content: prompt }]
      });
      return response.content[0].text;
    } catch (sdkErr) {
      // HTTP fallback
      const res = await axios.post('https://api.anthropic.com/v1/messages', {
        model: 'claude-sonnet-4-5',
        max_tokens: 4096,
        system: systemInstruction || "Always return valid JSON.",
        messages: [{ role: 'user', content: prompt }]
      }, {
        headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        timeout: 60000
      });
      return res.data.content[0].text;
    }
  }

  async _callGrok(prompt, systemInstruction) {
    const key = await this._getDecryptedKey('grok') || process.env.GROK_API_KEY;
    if (!key) throw new Error("Grok API key not configured.");
    const openai = new OpenAI({ apiKey: key, baseURL: 'https://api.x.ai/v1' });
    const messages = [];
    if (systemInstruction) messages.push({ role: 'system', content: systemInstruction });
    messages.push({ role: 'user', content: prompt });
    const response = await openai.chat.completions.create({
      model: 'grok-4', messages, temperature: 0.2
    });
    return response.choices[0].message.content;
  }

  async _callOpenRouter(prompt, systemInstruction) {
    const key = await this._getDecryptedKey('openrouter') || process.env.OPENROUTER_API_KEY;
    if (!key) throw new Error("OpenRouter API key not configured.");
    const openai = new OpenAI({ apiKey: key, baseURL: 'https://openrouter.ai/api/v1' });
    const messages = [];
    if (systemInstruction) messages.push({ role: 'system', content: systemInstruction });
    messages.push({ role: 'user', content: prompt });
    const response = await openai.chat.completions.create({
      model: 'google/gemini-2.5-flash', messages, temperature: 0.2,
      response_format: { type: "json_object" }
    });
    return response.choices[0].message.content;
  }

  async _callOllama(prompt, systemInstruction) {
    const cfg = await this._getConfig();
    const baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    const model = 'llama3';
    const payload = {
      model,
      prompt: systemInstruction ? `${systemInstruction}\n\n${prompt}` : prompt,
      stream: false, format: "json"
    };
    const response = await axios.post(`${baseUrl}/api/generate`, payload, { timeout: 120000 });
    return response.data.response;
  }

  // ─── Model Discovery ──────────────────────────────────────────────────
  async fetchModels(provider, apiKey = null) {
    const key = apiKey || (await this._getDecryptedKey(provider)) || process.env[`${provider.toUpperCase()}_API_KEY`];
    try {
      switch (provider) {
        case 'gemini':
          return await this._fetchGeminiModels(key);
        case 'openai':
          return await this._fetchOpenAIModels(key);
        case 'claude':
          return await this._fetchClaudeModels(key);
        case 'openrouter':
          return await this._fetchOpenRouterModels(key);
        case 'ollama':
          return await this._fetchOllamaModels();
        case 'grok':
          return ['grok-4', 'grok-3', 'grok-3-mini'];
        default:
          return [];
      }
    } catch (e) {
      console.error(`[LLMService] fetchModels(${provider}) failed:`, e.message);
      return [];
    }
  }

  async _fetchGeminiModels(key) {
    if (!key) return [];
    const res = await axios.get(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`, { timeout: 10000 });
    return res.data.models
      .filter(m => m.supportedGenerationMethods?.includes('generateContent'))
      .map(m => m.name.replace('models/', ''));
  }

  async _fetchOpenAIModels(key) {
    if (!key) return [];
    const openai = new OpenAI({ apiKey: key });
    const models = await openai.models.list();
    return models.data.filter(m => m.id.startsWith('gpt')).map(m => m.id);
  }

  async _fetchClaudeModels(key) {
    if (!key) return [];
    const res = await axios.get('https://api.anthropic.com/v1/models', {
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01' }, timeout: 10000
    });
    return res.data.data.map(m => m.id);
  }

  async _fetchOpenRouterModels(key) {
    if (!key) return [];
    const res = await axios.get('https://openrouter.ai/api/v1/models', {
      headers: { Authorization: `Bearer ${key}` }, timeout: 10000
    });
    return res.data.data.map(m => m.id);
  }

  async _fetchOllamaModels() {
    const baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    const res = await axios.get(`${baseUrl}/api/tags`, { timeout: 5000 });
    return res.data.models?.map(m => m.name) || [];
  }

  // ─── Key Validation ────────────────────────────────────────────────────
  async validateKey(provider, apiKey) {
    try {
      const models = await this.fetchModels(provider, apiKey);
      if (models.length > 0) return { status: "Connected", models };
      return { status: "No Models Found", models: [] };
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        return { status: "Invalid Key", models: [] };
      }
      if (err.response?.status === 429) {
        return { status: "Rate Limited", models: [] };
      }
      return { status: "Offline", models: [] };
    }
  }

  // Invalidate config cache
  invalidateCache() {
    this._configCache = null;
    this._cacheExpiry = 0;
  }
}

module.exports = new LLMService();
