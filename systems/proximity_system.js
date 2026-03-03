/**
 * PROXIMITY SYSTEM
 * Works with merchant behavior system to detect player proximity
 * Serves as an alternative or supplement to merchant_behavior_system
 * 
 * NOTE: Merchant state transitions are now handled by merchant_behavior_system.js
 * This system can be used for additional proximity-based events if needed
 */

function distance(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

module.exports = {
  update(entities, dt, context) {
    // This system is now superseded by merchant_behavior_system
    // It kept for backward compatibility and potential extensions
    
    // Example: Could be used for additional proximity-based events
    const player = entities.find(e => e.type === 'player');
    if (!player) return;

    // Find merchants to track distance
    for (const merchant of entities.filter(e => e.type === 'night_merchant' || e.type === 'night_shop')) {
      const dist = distance(
        merchant.x || 0,
        merchant.y || 0,
        player.x || 0,
        player.y || 0
      );
      
      // Store distance for debugging or other systems
      merchant.distanceToPlayer = dist;
    }
  }
};

