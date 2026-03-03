const fs = require('fs');
const path = require('path');

const ENT_DIR = path.join(__dirname, 'entities');
const PARTICLES_DIR = path.join(__dirname, 'particles');
const SCRIPTS_DIR = path.join(__dirname, 'scripts');
const SYSTEMS_DIR = path.join(__dirname, 'systems');
const config = require('./systems/config_loader');

/**
 * ========================================
 * NIGHT CARAVAN EVENT SIMULATION SYSTEM
 * ========================================
 *
 * A modular, scalable Node.js simulation for the Night Caravan event.
 * Designed to integrate with Three.js or other game engines without refactoring.
 *
 * ARCHITECTURE:
 * - World: Manages global state and entities
 * - Entities: All objects in the simulation (merchants, players, particles)
 * - Systems: Decoupled logic processors (Time, Spawn, Movement, Proximity, Transform, Despawn)
 * - Scripts: Entity-specific behaviors attached via script property
 * - Tick Loop: Frame-based update system for consistency
 *
 * DESIGN PRINCIPLES:
 * ✓ Modular: Each system operates independently
 * ✓ Scalable: Easy to add new systems, entities, or behaviors
 * ✓ Engine-agnostic: No hard-coded rendering; ready for graphics integration
 * ✓ Multiplayer-ready: Stateless systems that work with distributed entities
 */

function loadJSONEntities(dir) {
  const list = [];
  if (!fs.existsSync(dir)) return list;
  for (const f of fs.readdirSync(dir)) {
    if (f.endsWith('.json')) {
      const p = path.join(dir, f);
      try {
        const data = JSON.parse(fs.readFileSync(p, 'utf8'));
        data._source = f;
        list.push(data);
      } catch (e) {
        console.error('Failed to parse', p, e.message);
      }
    }
  }
  return list;
}

function loadScripts(dir) {
  const map = {};
  if (!fs.existsSync(dir)) return map;
  for (const f of fs.readdirSync(dir)) {
    if (f.endsWith('.js')) {
      const name = path.basename(f, '.js');
      try {
        const mod = require(path.join(dir, f));
        map[name] = mod;
      } catch (e) {
        console.error('Failed to load script', f, e.message);
      }
    }
  }
  return map;
}

function loadSystems(dir) {
  const list = [];
  if (!fs.existsSync(dir)) return list;
  const systemNames = [
    'persistence_system',
    'time_system',
    'eventRaritySystem',
    'spawn_system',
    'merchant_behavior_system',
    'proximity_system',
    'movement_system',
    'transform_system',
    'despawn_system',
    'night_event_controller'
  ];
  for (const name of systemNames) {
    const filePath = path.join(dir, `${name}.js`);
    if (fs.existsSync(filePath)) {
      try {
        const mod = require(filePath);
        list.push(mod);
      } catch (e) {
        console.error('Failed to load system', name, e.message);
      }
    }
  }
  return list;
}

async function main() {
  console.log('╔═══════════════════════════════════════════════════════════════╗');
  console.log('║           NIGHT CARAVAN EVENT - SIMULATION SYSTEM              ║');
  console.log('║                     Powered by Node.js                         ║');
  console.log('╚═══════════════════════════════════════════════════════════════╝\n');

  // Load all static entities and particle definitions
  const allLoadedEntities = loadJSONEntities(ENT_DIR);
  // Filter out template entities (marked with _ignore)
  const entities = allLoadedEntities.filter(e => !e._ignore);
  loadJSONEntities(PARTICLES_DIR); // Load particles for reference
  const scripts = loadScripts(SCRIPTS_DIR);
  const systems = loadSystems(SYSTEMS_DIR);

  // World context: Global state management
  const context = {
    isNight: false,
    tick: 0,
    // Curse Progression System
    curseLevel: 0,
    baseNightChances: {
      NORMAL: 60,
      RARE: 25,
      CURSED: 10,
      WHISPER: 5
    },
    // Curse Scaling Variables
    ambientDarkness: 0,
    fogDensity: 0,
    enemyAggression: 1,
    nightDurationMultiplier: 1,
    elderAwakening: false,
    // Simulation State
    currentNightType: null,
    spawnEntity(e) {
      const copy = Object.assign({}, e);
      copy._source = 'spawned';
      entities.push(copy);
      if (copy.script && scripts[copy.script] && typeof scripts[copy.script].init === 'function') {
        scripts[copy.script].init(copy, context);
      }
      return copy;
    },
    // helper to simulate purchasing an item from a merchant
    purchaseItem(merchant, itemName) {
      if (!merchant || !merchant.inventory) return null;
      const idx = merchant.inventory.findIndex(i => i.name === itemName);
      if (idx === -1) return null;
      const item = merchant.inventory.splice(idx, 1)[0];
      merchant.pendingPurchase = item;
      return item;
    }
  };

  // Initialize all entities
  for (const e of entities) {
    if (!e.id) e.id = `${e._source}:${Math.random().toString(36).slice(2, 8)}`;
    if (e.script && scripts[e.script] && typeof scripts[e.script].init === 'function') {
      try {
        scripts[e.script].init(e, context);
      } catch (err) {
        console.error('Script init error', err.message);
      }
    }
  }

  // Initialize all systems
  console.log(`Loading ${systems.length} systems...`);
  // apply config-driven simulation parameters before systems init where relevant
  if (config && config.simulation) {
    context.tickRate = config.simulation.tickRate || 2;
    // prefer configured night duration if present
    context.dayNightCycle = config.simulation.nightDuration || 12;
    context.dayDuration = config.simulation.dayDuration || 12;
  } else {
    context.tickRate = context.tickRate || 2;
    context.dayNightCycle = context.dayNightCycle || 12;
  }

  for (const s of systems) {
    if (typeof s.init === 'function') {
      try {
        s.init(context);
      } catch (err) {
        console.error('System init error', err.message);
      }
    }
  }
  console.log(`✓ Systems initialized\n`);

  // Load persisted world state from previous runs
  const persistenceSystem = systems.find(s => s.load);
  if (persistenceSystem) {
    persistenceSystem.load(context);
  }

  // ms per tick computed from configured tick rate
  const msPerTick = Math.max(10, Math.round(1000 / (context.tickRate || 2)));

  function tick(dt) {
    context.tick++;
    context.timeChanged = null; // Reset time change flag

    // Update all systems in order
    for (const s of systems) {
      try {
        if (typeof s.update === 'function') s.update(entities, dt, context);
      } catch (err) {
        console.error('System update error', err.message);
      }
    }

    // Update entity scripts
    for (const e of entities) {
      if (e.script && scripts[e.script] && typeof scripts[e.script].update === 'function') {
        try {
          scripts[e.script].update(e, dt, context);
        } catch (err) {
          console.error('Script update error', err.message);
        }
      }
    }

    // --- CURSE SCALING LAYER ---
    // Apply curse progression effects to world state
    if (context.curseLevel > 0) {
      context.ambientDarkness = Math.min(1.0, context.curseLevel * 0.1);
      context.fogDensity = Math.min(1.0, context.curseLevel * 0.08);
      context.enemyAggression = 1 + (context.curseLevel * 0.2);
      context.nightDurationMultiplier = 1 + (context.curseLevel * 0.15);

      // Elder awakening threshold
      if (context.curseLevel >= 5 && !context.elderAwakening) {
        context.elderAwakening = true;
        console.log('👁️ Something ancient has awakened...');
      }
    } else {
      context.ambientDarkness = 0;
      context.fogDensity = 0;
      context.enemyAggression = 1;
      context.nightDurationMultiplier = 1;
    }

    // --- ENDGAME STATE: POINT OF NO RETURN ---
    // At curseLevel >= 10, the world enters eternal corruption
    if (context.curseLevel >= 10) {
      // Force eternal night
      context.isNight = true;
      
      // System glitch every 10 ticks
      if (context.tick % 10 === 0) {
        console.log('[SYSTEM CORRUPTION]: THE WORLD IS HUNGRY');
      }
      
      // Merchant obsession: always find the player
      const player = entities.find(e => e.type === 'player');
      if (player) {
        for (const merchant of entities.filter(e => e.type === 'night_merchant' || e.type === 'night_shop')) {
          // Pull merchant toward player relentlessly
          const dx = player.x - (merchant.x || 0);
          const dy = player.y - (merchant.y || 0);
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > 0) {
            merchant.vx = (dx / dist) * 3; // triple speed obsession
            merchant.vy = (dy / dist) * 3;
          }
        }
      }
    }
  }

  function sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
  }

  function printWorldState() {
    console.log(`[Tick ${context.tick}] World State:`);
    for (const e of entities) {
      const type = e.type || e._type || 'unknown';
      const pos = (e.x !== undefined && e.y !== undefined) 
        ? ` @ (${e.x.toFixed(1)}, ${e.y.toFixed(1)})`
        : '';
      const state = e.state ? ` [${e.state.toUpperCase()}]` : '';
      const smoke = e.smokeActive ? ' [SMOKE]' : '';
      const inv = e.inventory && e.inventory.length > 0 
        ? ` [Shop: ${e.inventory.length} items]`
        : '';
      
      console.log(`  • ${e.name || e.id} (${type})${pos}${state}${smoke}${inv}`);
    }
    console.log('');
  }

  console.log(`Starting simulation with ${entities.length} entities...\n`);

  // Main simulation loop: extended to show curse progression
  for (let i = 0; i < 60; i++) {
    tick(1);

    // Demo purchase logic: buy cursed items to trigger curse progression
    const shop = entities.find(e => e.type === 'night_shop');
    if (shop && context.curseLevel < 10) {
      const cursed = shop.inventory.find(it => it.cursed);
      if (cursed && Math.random() < 0.3) { // 30% chance to purchase each tick
        context.purchaseItem(shop, cursed.name);
      }
    }

    printWorldState();
    await sleep(msPerTick);
  }

  console.log('╔═══════════════════════════════════════════════════════════════╗');
  console.log('║                    Simulation Complete                         ║');
  console.log('║                                                               ║');
  console.log('║  Design the architecture to be scalable for multiplayer       ║');
  console.log('║  environments and future graphical integration.               ║');
  console.log('║                                                               ║');
  console.log('║              Ready for Three.js integration!                  ║');
  console.log('╚═══════════════════════════════════════════════════════════════╝');
}

main().catch(err => console.error('Fatal error:', err));

