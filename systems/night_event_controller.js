/**
 * NIGHT EVENT CONTROLLER
 * Legacy system - kept for compatibility
 * Time management is now handled by time_system.js
 * Spawning is now handled by spawn_system.js
 * 
 * This system can be used for advanced custom night events
 */

module.exports = {
  init(context) {
    // Pre-existing initialization
  },

  update(entities, dt, context) {
    // Event controller logic is now distributed across:
    // - time_system: Manages day/night cycle
    // - spawn_system: Handles night merchant spawning
    // - proximity_system: Detects player proximity
    // - transform_system: Manages merchant transformation
    // - despawn_system: Cleans up entities at day
  }
};

