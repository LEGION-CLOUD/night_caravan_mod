# 🌑 Night Caravan

[![Node.js Version](https://img.shields.io/badge/node-%3E%3D14-brightgreen)](https://nodejs.org/)

**Elevator Pitch:**
Night Caravan es un motor de simulación de terror y eventos emergentes en Node.js. En vez de escribir guiones, define reglas y probabilidades: el mundo se corrompe, recuerda tus acciones y evoluciona entre sesiones. Es un prototipo escalable para narrativa sistémica.

---

## System Philosophy
El núcleo de Night Caravan no son escenas ni diálogos predefinidos; son **sistemas**. Cada tick, una colección de subsistemas procesa el `contexto` mundial y las entidades existentes. La lógica surge de la interacción de:

- **Entidades** (datos JSON) con componentes ligeros.
- **Sistemas** independientes que leen/escriben comportamiento.
- **Scripts** adjuntos que añaden micro‑comportamientos.

Este ECS‑lite permite que aumentos de dificultad, rarezas o compras malditas generen efectos sin cambiar un solo script.

---

## Key Features

- ✅ **Arquitectura Sistémica** – Subsistemas desacoplados (Time, Rarity, Spawn, Movement, Proximity, MerchantBehavior, Persistence). Fácil de extender.
- ⚙️ **Configuración Centralizada** – `config.json` controla tick rate, probabilidades y parámetros de comerciante; el motor lee en tiempo de ejecución.
- 💾 **Persistencia de Estado** – El mundo guarda `curseLevel` y `ambientDarkness` en `save_state.json`, de modo que tus decisiones respetan sesiones futuras.
- 🩸 **Sistema de Maldición** – La dificultad escala con una variable global; altera probabilidades, duración de la noche y activa un modo de "punto de no retorno".

---

## Architecture Breakdown
1. **Main Loop (`simulation.js`)**: carga entidades, scripts y sistemas; crea el diálogo mundo y ejecuta el tick.
2. **Config Loader**: un módulo que expone parámetros desde `config.json` a todo el código.
3. **Sistemas**: cada archivo en `systems/` exporta `init` y `update`. La lista de carga está en `simulation.js`.
4. **Persistent Context**: `context` es un objeto serializable que contiene estado global (día/noche, tick, curseLevel, etc.).
5. **Entity Scripts**: los comportamientos específicos (por ejemplo, merchant_behavior) se ejecutan tras los sistemas.

La interacción es completamente data‑driven: cambiar un número o añadir un sistema no rompe el motor.

---

## How to Run & Configure
1. Clona el repositorio y entra en la carpeta:
   ```bash
   cd night_caravan_mod
   ```
2. (Opcional) instala dependencias si usas módulos externos:
   ```bash
   npm install
   ```
3. Ejecuta la simulación:
   ```bash
   node simulation.js
   ```
4. Balancea el mundo editando `config.json`:
   - Ajusta `simulation.tickRate` o `simulation.nightDuration` para hacer las noches más largas.
   - Modifica probabilidades en `probabilities` para cambiar la frecuencia de eventos raros.
   - Cambia `merchant.spawnRangeMin`/`Max` y `moveSpeed` para alterar la interacción con el jugador.

Los cambios se aplican al reiniciar la simulación.

---

## Future Roadmap
- 🎨 **Integración visual** con Three.js o similar para representar las entidades y la maldición.
- 🌐 **Multijugador**: convertir `context` en el estado autoritativo de un servidor y sincronizar clientes.
- 🛠 Plugins fáciles: añadir sistemas que causen eventos ambientales, clima, enemigos.
- 🧪 **Editor de configuración** en la web para iterar sin editar JSON.

El diseño modular garantiza que cualquier de estos pasos no requiera refactorizar la lógica central.

---

*Night Caravan* es más que un demo; es un marco de trabajo para explorar cómo las reglas sencillas pueden generar historias ricas y persistentes. ¡Palanca de lanzamiento ideal para prototipos de juegos narrativos y concursos técnicos!

```