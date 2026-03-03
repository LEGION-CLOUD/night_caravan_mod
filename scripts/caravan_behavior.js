/**
 * CARAVAN BEHAVIOR SCRIPT
 * Alternative script for caravan entities
 * Can be used as a base for custom caravan behavior
 * 
 * The Night Merchant uses merchant_behavior.js instead
 */

module.exports = {
  init(entity, context) {
    // Set initial position
    if (entity.x === undefined) entity.x = -10;
    if (entity.y === undefined) entity.y = 0;
    if (entity.vx === undefined) entity.vx = 0.5;
    if (entity.vy === undefined) entity.vy = 0;
    
    entity._type = 'caravan';
  },

  update(entity, dt, context) {
    // Caravans move slower at night for mysterious effect
    if (context.isNight) {
      entity.vx = 0.1;
    } else {
      entity.vx = 0.5;
    }
  }
};

