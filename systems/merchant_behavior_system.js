/**
 * MERCHANT BEHAVIOR SYSTEM
 * Manages the state machine for night merchants
 * 
 * State Machine:
 * caravan -> (on proximity) -> transforming -> (after effect duration) -> shop
 * 
 * States:
 * - caravan: Merchant drifts slowly, awaiting player contact
 * - transforming: Smoke effect plays, merchant is transitioning
 * - shop: Merchant transformed into shop, ready for interaction
 * 
 * Extensions:
 * - Reactive Dialogue System: Merchant dialogue changes based on world.curseLevel
 * - Item Mutation: Inventory items mutate when curseLevel > 5
 * - Persistence Hook: Triggers world save on cursed item purchase
 */

const persistenceSystem = require('./persistence_system');

const MERCHANT_CONFIG = {
  proximityRadius: 6,          // Distance to trigger transformation (6 units)
  smokeEffectDuration: 2,      // Duration of smoke effect in ticks
  detectionCooldown: 3         // Cooldown before next transformation check
};

// Dialogue based on curse progression
function getShopDialogue(curseLevel) {
  if (curseLevel === 0 || curseLevel <= 2) {
    return "Welcome, traveler. Rare goods for a price.";
  } else if (curseLevel <= 5) {
    return "The shadows are growing fond of you... don't you feel it?";
  } else if (curseLevel <= 8) {
    return "I can smell the rot on your gold. I like it.";
  } else {
    return "THERE IS NO DAYLIGHT LEFT. WHY DO YOU KEEP BUYING?";
  }
}

// Item name mutation for high curse levels
const DISTURBING_ITEMS = [
  'Fragment of a Soul',
  'Bottled Scream',
  'Flesh Sigil',
  'Broken Promise',
  'Void Shard',
  'Whisper Anchor'
];

// Helper to generate inventory given the night type and curse level
function generateInventory(nightType, curseLevel) {
  const commonItems = [
    { name: 'Common Trinket', price: 10 },
    { name: 'Common Herb', price: 5 },
    { name: 'Common Lantern', price: 15 }
  ];
  const rareItems = [
    { name: 'Rare Gem', price: 80 },
    { name: 'Rare Elixir', price: 60 }
  ];
  const cursedItems = [
    { name: 'Cursed Doll', price: 120, cursed: true },
    { name: 'Cursed Ring', price: 140, cursed: true }
  ];
  const whisperItems = [
    { name: 'Whisper Blade', price: 2000, unique: true },
    { name: 'Whisper Cloak', price: 1800, unique: true }
  ];

  let inventory;
  switch (nightType) {
    case 'RARE':
      inventory = [
        ...commonItems.slice(0,3),
        rareItems[0]
      ];
      break;
    case 'CURSED':
      inventory = [
        ...commonItems.slice(0,2),
        cursedItems[0]
      ];
      break;
    case 'WHISPER':
      inventory = [
        rareItems[0],
        rareItems[1],
        whisperItems[0]
      ];
      break;
    case 'NORMAL':
    default:
      inventory = [...commonItems.slice(0,3)];
  }

  // Item mutation: mutate random item name if curse is high
  if (curseLevel && curseLevel > 5) {
    const randomIdx = Math.floor(Math.random() * inventory.length);
    const randomDisturbing = DISTURBING_ITEMS[Math.floor(Math.random() * DISTURBING_ITEMS.length)];
    inventory[randomIdx].name = randomDisturbing;
  }

  return inventory;
}

module.exports = {
  init(context) {
    context.merchantStates = new Map();  // Track merchant state and timers
  },

  update(entities, dt, context) {
    const player = entities.find(e => e.type === 'player');
    if (!player) return;

    for (const merchant of entities.filter(e => e.type === 'night_merchant')) {
      // Initialize merchant state if not exists
      if (!context.merchantStates.has(merchant.id)) {
        context.merchantStates.set(merchant.id, {
          state: 'caravan',
          smokeStartTick: null,
          transformedTick: null,
          proximityDetected: false
        });
      }

      const merchantState = context.merchantStates.get(merchant.id);
      const dist = this.distance(
        merchant.x || 0,
        merchant.y || 0,
        player.x || 0,
        player.y || 0
      );

      // STATE: CARAVAN (awaiting proximity trigger)
      if (merchantState.state === 'caravan') {
        merchant.state = 'caravan';
        merchant.smokeActive = false;

        // Check proximity to trigger transformation
        if (dist <= MERCHANT_CONFIG.proximityRadius && !merchantState.proximityDetected) {
          merchantState.proximityDetected = true;
          merchantState.state = 'transforming';
          merchantState.smokeStartTick = context.tick;
          merchant.smokeActive = true;
          console.log(`📍 Player entered detection radius (${dist.toFixed(1)} units away)`);
          console.log('💜 Purple smoke activated');
        }
      }

      // STATE: TRANSFORMING (smoke effect playing)
      else if (merchantState.state === 'transforming') {
        merchant.state = 'transforming';
        merchant.smokeActive = true;

        const smokeDuration = context.tick - merchantState.smokeStartTick;

        // Smoke effect complete, transition to shop
        if (smokeDuration >= MERCHANT_CONFIG.smokeEffectDuration) {
          merchantState.state = 'shop';
          merchantState.transformedTick = context.tick;
          merchant.smokeActive = false;
          merchant.state = 'shop';
          merchant.type = 'night_shop';
          merchant.vx = 0;
          merchant.vy = 0;

          // Generate shop inventory based on night type and curse level
          merchant.inventory = generateInventory(context.currentNightType || 'NORMAL', context.curseLevel);
          
          // Merchant greets the player based on corruption state
          const dialogue = getShopDialogue(context.curseLevel || 0);
          console.log(`💬 Merchant: "${dialogue}"`);

          console.log(`🛒 Inventory generated for ${context.currentNightType || 'NORMAL'} night: ${JSON.stringify(merchant.inventory)}`);
          console.log(`✅ Transformation complete - Shop ready with ${merchant.inventory.length} items`);
          console.log('🕯 The caravan transforms into a dark shop');
        }
      }

      // STATE: SHOP (fully transformed, ready for interaction)
      else if (merchantState.state === 'shop') {
        merchant.state = 'shop';
        merchant.smokeActive = false;
        // Process any pending purchase
        if (merchant.pendingPurchase) {
          const item = merchant.pendingPurchase;
          if (item.cursed) {
            context.curseLevel = (context.curseLevel || 0) + 1;
            console.log(`🩸 The world grows darker. Curse Level: ${context.curseLevel}`);
            // Persist the consequence immediately
            persistenceSystem.save(context);
          }
          merchant.pendingPurchase = null;
        }
        // Merchant stays in shop state until despawn
      }
    }

    // Cleanup despawned merchants from state map
    const aliveIds = new Set(entities.filter(e => e.type === 'night_merchant' || e.type === 'night_shop').map(e => e.id));
    for (const id of context.merchantStates.keys()) {
      if (!aliveIds.has(id)) {
        context.merchantStates.delete(id);
      }
    }
  },

  distance(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
  }
};
