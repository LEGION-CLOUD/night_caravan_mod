const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '..', 'config.json');

function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
      const cfg = JSON.parse(raw);
      return cfg;
    }
    console.error('[config_loader] config.json not found at', CONFIG_PATH);
  } catch (err) {
    console.error('[config_loader] failed to load config.json:', err.message);
  }
  return {};
}

module.exports = loadConfig();
