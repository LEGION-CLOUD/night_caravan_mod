/**
 * SPAWN SYSTEM
 * Manages spawning of night merchants
 * Ensures only ONE caravan spawns per night
 * Spawns near player and moves toward them for interactive demo
 */

function distance(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

const config = require('./config_loader');

module.exports = {
  init(context) {
    context.nightMerchantActive = false;
  },

  update(entities, dt, context) {
    // Spawn night merchant when night begins
    if (context.timeChanged === 'night' && !context.nightMerchantActive) {
      // Find player position
      const player = entities.find(e => e.type === 'player');
      const playerX = player ? (player.x || 0) : 0;
      const playerY = player ? (player.y || 0) : 0;

      // Spawn merchant near the player using configured range
      const angle = Math.random() * Math.PI * 2;
      const minRange = (config && config.merchant && typeof config.merchant.spawnRangeMin === 'number') ? config.merchant.spawnRangeMin : 3;
      const maxRange = (config && config.merchant && typeof config.merchant.spawnRangeMax === 'number') ? config.merchant.spawnRangeMax : 6;
      const spawnDistance = minRange + Math.random() * Math.max(0, (maxRange - minRange));
      const spawnX = playerX + Math.cos(angle) * spawnDistance;
      const spawnY = playerY + Math.sin(angle) * spawnDistance;

      // Calculate movement direction toward player (slow drift)
      const dx = playerX - spawnX;
      const dy = playerY - spawnY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const speed = (config && config.merchant && typeof config.merchant.moveSpeed === 'number') ? config.merchant.moveSpeed : 1.5; // configured movement speed
      const vx = (dist > 0) ? (dx / dist) * speed : 0;
      const vy = (dist > 0) ? (dy / dist) * speed : 0;

      const template = {
        id: 'night_merchant_' + Math.random().toString(36).slice(2, 8),
        type: 'night_merchant',
        name: 'Night Merchant',
        health: 50,
        script: 'merchant_behavior',
        x: spawnX,
        y: spawnY,
        vx: vx,
        vy: vy,
        speed: speed,
        state: 'caravan',        // Initial state: caravan
        smokeActive: false,
        inventory: [],
        spawnTick: context.tick
      };

      context.spawnEntity(template);
      context.nightMerchantActive = true;
      // Spawn awareness: check if ancient powers are awakened
      if (context.elderAwakening) {
        console.log('⚠️ The caravan arrives… but something feels wrong.');
      }
      console.log('Spawned night merchant');
    }
  }
};
