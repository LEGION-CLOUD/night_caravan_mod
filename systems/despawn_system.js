/**
 * DESPAWN SYSTEM
 * Removes night merchant entities when day begins
 * Deactivates smoke effects
 */

module.exports = {
  update(entities, dt, context) {
    // Remove night merchant when day begins
    if (context.timeChanged === 'day') {
      const nightMerchantIndices = [];
      
      for (let i = 0; i < entities.length; i++) {
        const entity = entities[i];
        if (entity.type === 'night_merchant' || entity.type === 'night_shop') {
          nightMerchantIndices.push(i);
          // Deactivate smoke
          if (entity.smokeActive) {
            entity.smokeActive = false;
          }
        }
      }

      // Remove from list (in reverse order to preserve indices)
      for (let i = nightMerchantIndices.length - 1; i >= 0; i--) {
        const removed = entities.splice(nightMerchantIndices[i], 1);
        if (removed.length > 0) {
          console.log('Night merchant despawned');
        }
      }

      // Reset the night merchant counter
      context.nightMerchantActive = false;
      context.timeChanged = null; // Clear the flag
    }
  }
};
