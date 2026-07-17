const mongoose = require("mongoose");
const crypto = require("crypto");

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || "neuroloom_default_key_32_chars!!"; // 32 chars
const IV_LENGTH = 16;

function encrypt(text) {
  const iv = crypto.randomBytes(IV_LENGTH);
  const key = Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32));
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString("hex") + ":" + encrypted.toString("hex");
}

function decrypt(text) {
  const [ivHex, encryptedHex] = text.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const encryptedText = Buffer.from(encryptedHex, "hex");
  const key = Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32));
  const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}

const ApiKeySchema = new mongoose.Schema({
  provider: {
    type: String,
    enum: ["gemini", "openai", "claude", "grok", "openrouter", "ollama"],
    required: true
  },
  encryptedKey: { type: String, required: true },
  status: {
    type: String,
    enum: ["Connected", "Invalid Key", "Rate Limited", "Offline", "Unchecked"],
    default: "Unchecked"
  },
  availableModels: [{ type: String }],
  lastValidated: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

ApiKeySchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

// Statics for encrypt/decrypt
ApiKeySchema.statics.encrypt = encrypt;
ApiKeySchema.statics.decrypt = decrypt;

// Instance method to get decrypted key
ApiKeySchema.methods.getKey = function () {
  try {
    return decrypt(this.encryptedKey);
  } catch (e) {
    return null;
  }
};

module.exports = mongoose.model("ApiKey", ApiKeySchema);
