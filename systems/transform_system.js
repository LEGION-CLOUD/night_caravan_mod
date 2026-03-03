/**
 * TRANSFORM SYSTEM
 * Legacy system - transformation is now handled by merchant_behavior_system.js
 * 
 * The merchant_behavior_system implements a complete state machine:
 * caravan -> transforming -> shop
 * 
 * This system is kept for backward compatibility
 */

module.exports = {
  update(entities, dt, context) {
    // Transformation is now handled by merchant_behavior_system.js
    // This prevents duplicate transformation logic
  }
};

