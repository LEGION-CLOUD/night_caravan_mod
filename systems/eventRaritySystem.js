/**
 * EVENT RARITY SYSTEM
 * Determines the type of night each time the world transitions from day to night.
 * Uses weighted probabilities and stores result in world context.
 */

const config = require('./config_loader');

module.exports = {
  init(context) {
    context.currentNightType = null;
    context._eventRarityLastIsNight = false;
  },

  update(entities, dt, context) {
    // Only act on transition from day to night
    if (context.isNight && !context._eventRarityLastIsNight) {
      // calculate probabilities adjusted by curse level
      const base = (config && config.probabilities) ? config.probabilities : context.baseNightChances || { NORMAL:60, RARE:25, CURSED:10, WHISPER:5 };
      let normal = base.NORMAL;
      let rare = base.RARE;
      let cursed = base.CURSED;
      let whisper = base.WHISPER;

      if (context.curseLevel && context.curseLevel > 0) {
        console.log(`🌑 Curse Level: ${context.curseLevel}`);
        const shift = context.curseLevel;
        normal = Math.max(20, normal - 5 * shift);
        cursed = Math.min(40, cursed + 3 * shift);
        whisper = Math.min(25, whisper + 2 * shift);
        // adjust rare to keep total 100
        rare = 100 - (normal + cursed + whisper);
      }

      // choose type by weighted roll
      const roll = Math.random() * 100;
      let cumulative = normal;
      let type;
      if (roll < cumulative) {
        type = 'NORMAL';
      } else if (roll < (cumulative += rare)) {
        type = 'RARE';
      } else if (roll < (cumulative += cursed)) {
        type = 'CURSED';
      } else {
        type = 'WHISPER';
      }

      context.currentNightType = type;
      console.log(`🌙 Night Type Selected: ${type}`);
    }

    context._eventRarityLastIsNight = context.isNight;
  }
};
