/**
 * TIME SYSTEM
 * Manages day/night cycle
 * Emits time change events for other systems to react to
 */

module.exports = {
  init(context) {
    // Initial state: day (false = day, true = night)
    context.isNight = false;
    context.dayNightCycle = 3; // Change every 3 ticks
  },

  update(entities, dt, context) {
    // Flip day/night cycle
    if (context.tick % context.dayNightCycle === 0 && context.tick > 0) {
      context.isNight = !context.isNight;
      
      if (context.isNight) {
        console.log('\n--- It is now NIGHT ---');
        context.timeChanged = 'night';
      } else {
        console.log('\n--- It is now DAY ---');
        context.timeChanged = 'day';
      }
    }
  }
};
