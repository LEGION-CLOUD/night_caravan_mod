/**
 * MERCHANT BEHAVIOR SCRIPT
 * Controls the night merchant's behavior during the night
 * Manages proximity checks and transformation triggers
 */

module.exports = {
  init(entity, context) {
    // Initialize entity position
    if (entity.x === undefined) entity.x = 0;
    if (entity.y === undefined) entity.y = 0;
    if (entity.vx === undefined) entity.vx = 0.3;
    if (entity.vy === undefined) entity.vy = 0.2;

    entity._type = 'merchant';
    entity.smokeActive = false;
    entity.transformed = false;
    entity.inventory = [];
  },

  update(entity, dt, context) {
    // Only active during night or when transformed
    if (!context.isNight && entity.type !== 'night_shop') {
      return;
    }

    // Merchants drift mysteriously at night when not transformed
    if (context.isNight && entity.type === 'night_merchant') {
      // Subtle drifting behavior (movement is handled by movement_system)
      // This can be extended for custom merchant behaviors
    }
  }
};
