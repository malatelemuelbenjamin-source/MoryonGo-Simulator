// Boac Plaza GLB overlay - loads 5 models into game scene
// Positions use REAL coordinates (lat/lon) converted via world.fromLatLon.
// Coordinate sources (verified):
//   boac_plaza_letters      -> Boac Town Plaza center (13.4478121, 121.8401211) [Google Maps / OSM way 199417665]
//   boac_plaza_heritage_v2  -> Casa Real heritage building (13.4478913, 121.8397693) [Google Maps]
//   boac_chess_center       -> Boac Town Plaza center (no distinct OSM feature found for a chess center; small offset applied to avoid overlap)
//   boac_apcargo_building   -> AP Cargo Boac Branch (13.448051, 121.8407322) [Google Maps]
//   boac_rejanos_bakery     -> Rejano's Bakery at Boac Hotel G/F (13.4484991, 121.8406555) [Google Maps]
(async function () {
  const MODELS = [
    { path: '/models/boac_plaza_letters.glb', name: 'boac_plaza_letters', coord: { lat: 13.4478121, lon: 121.8401211 } },
    { path: '/models/boac_plaza_heritage_v2.glb', name: 'boac_plaza_heritage_v2', coord: { lat: 13.4478913, lon: 121.8397693 } },
    { path: '/models/boac_chess_center.glb', name: 'boac_chess_center', coord: { lat: 13.4478121, lon: 121.8401211 }, offset: { x: -3, z: 3 } },
    { path: '/models/boac_apcargo_building.glb', name: 'boac_apcargo_building', coord: { lat: 13.448051, lon: 121.8407322 } },
    { path: '/models/boac_rejanos_bakery.glb', name: 'boac_rejanos_bakery', coord: { lat: 13.4484991, lon: 121.8406555 } }
  ];
  const SCALE = 0.5;
  const ROTATION_Y = Math.PI;

  // Wait for game scene and world
  let attempts = 0;
  while ((!window.__gameScene || !window.__gameWorld) && attempts < 300) {
    await new Promise(r => setTimeout(r, 500));
    attempts++;
  }
  if (!window.__gameScene || !window.__gameWorld) {
    console.warn('Boac Plaza: game scene/world not found');
    return;
  }

  // Extra wait for world to be fully initialized
  await new Promise(r => setTimeout(r, 3000));

  const scene = window.__gameScene;
  const world = window.__gameWorld;

  // Load GLTFLoader
  const { GLTFLoader } = await import('https://esm.sh/three@0.187.0/examples/jsm/loaders/GLTFLoader.js');
  const loader = new GLTFLoader();

  const cached = [];

  // Load all models
  for (const m of MODELS) {
    try {
      const gltf = await new Promise((resolve, reject) =>
        loader.load(m.path, resolve, undefined, reject)
      );
      const model = gltf.scene;
      model.name = m.name;
      const basePos = world.fromLatLon(m.coord.lat, m.coord.lon, 0);
      if (!basePos) {
        console.error('Boac Plaza: basePos is null for', m.name);
        continue;
      }
      const pos = basePos.clone();
      if (m.offset) {
        pos.x += m.offset.x;
        pos.z += m.offset.z;
      }
      model.position.copy(pos);
      model.rotation.y = ROTATION_Y;
      model.scale.set(SCALE, SCALE, SCALE);
      cached.push({ model, coord: m.coord, offset: m.offset || { x: 0, z: 0 } });
      console.log('Boac Plaza: loaded', m.name, 'at', m.coord.lat, m.coord.lon);
    } catch (e) {
      console.error('Boac Plaza: failed to load', m.path, e);
    }
  }

  // Function to keep models in scene (handles tile reloads)
  function ensureInScene() {
    if (!scene) return;
    for (const entry of cached) {
      const model = entry.model;
      if (!model) continue;
      if (scene.children.includes(model)) continue;
      const basePos = world.fromLatLon(entry.coord.lat, entry.coord.lon, 0);
      if (!basePos) continue;
      const pos = basePos.clone();
      pos.x += entry.offset.x;
      pos.z += entry.offset.z;
      model.position.copy(pos);
      model.rotation.y = ROTATION_Y;
      model.scale.set(SCALE, SCALE, SCALE);
      scene.add(model);
    }
  }

  // Initial add and periodic check
  ensureInScene();
  setInterval(ensureInScene, 2000);

  console.log('Boac Plaza: overlay complete, ' + cached.length + ' models loaded');
})();
