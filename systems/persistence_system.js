/**
 * PERSISTENCE SYSTEM
 * Handles world state serialization and restoration across simulation runs.
 * 
 * Stores critical progression variables:
 * - curseLevel: global corruption counter
 * - ambientDarkness: computed darkness value
 * 
 * Architectural Role:
 * - Non-invasive: reads/writes only, no gameplay logic
 * - Multiplayer-safe: tracks world state, not player state
 * - Decoupled: independent of other systems
 */

const fs = require('fs');
const path = require('path');

const SAVE_FILE = path.join(__dirname, '../save_state.json');

const DEFAULT_STATE = {
  curseLevel: 0,
  ambientDarkness: 0,
  elderAwakening: false,
  timestamp: new Date().toISOString()
};

module.exports = {
  /**
   * Load world state from persistent storage
   * Called during world initialization
   */
  load(context) {
    try {
      if (fs.existsSync(SAVE_FILE)) {
        const data = JSON.parse(fs.readFileSync(SAVE_FILE, 'utf8'));
        context.curseLevel = data.curseLevel || 0;
        context.ambientDarkness = data.ambientDarkness || 0;
        context.elderAwakening = data.elderAwakening || false;
        console.log(`📂 World state restored | Curse Level: ${context.curseLevel}`);
        return true;
      }
    } catch (err) {
      console.error('Failed to load world state:', err.message);
    }
    return false;
  },

  /**
   * Save world state to persistent storage
   * Called after critical events (cursed item purchases)
   */
  save(context) {
    try {
      const state = {
        curseLevel: context.curseLevel || 0,
        ambientDarkness: context.ambientDarkness || 0,
        elderAwakening: context.elderAwakening || false,
        timestamp: new Date().toISOString()
      };
      fs.writeFileSync(SAVE_FILE, JSON.stringify(state, null, 2));
      return true;
    } catch (err) {
      console.error('Failed to save world state:', err.message);
      return false;
    }
  }
};
