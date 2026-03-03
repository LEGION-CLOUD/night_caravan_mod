module.exports = {
  update(entities, dt, context) {
    for (const e of entities) {
      if (typeof e.vx === 'number') e.x = (e.x || 0) + e.vx * dt
      if (typeof e.vy === 'number') e.y = (e.y || 0) + e.vy * dt
    }
  }
}
