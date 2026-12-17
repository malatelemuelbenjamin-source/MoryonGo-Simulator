// Boac Plaza GLB overlay - loads 4 models into game scene
(async function () {
  const MODELS = [
    { path: '/models/boac_plaza_letters.glb', name: 'boac_plaza_letters', offset: { x: 0, z: 0 } },
    { path: '/models/boac_plaza_heritage_v2.glb', name: 'boac_plaza_heritage_v2', offset: { x: 0, z: 6 } },
    { path: '/models/boac_chess_center.glb', name: 'boac_chess_center', offset: { x: -3, z: 3 } },
    { path: '/models/boac_apcargo_building.glb', name: 'boac_apcargo_building', offset: { x: 3, z: 3 } }
  ];
  const SCALE = 0.5;
  const LAT = 13.4483;
  const LON = 121.8418;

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
  const basePos = world.fromLatLon(LAT, LON, 0);
  if (!basePos) {
    console.error('Boac Plaza: basePos is null');
    return;
  }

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
      const pos = basePos.clone();
      pos.x += m.offset.x;
      pos.z += m.offset.z;
      model.position.copy(pos);
      model.rotation.y = Math.PI;
      model.scale.set(SCALE, SCALE, SCALE);
      cached.push({ model, offset: m.offset });
      console.log('Boac Plaza: loaded', m.name);
    } catch (e) {
      console.error('Boac Plaza: failed to load', m.path, e);
    }
  }

  // Function to keep models in scene (handles tile reloads)
  function ensureInScene() {
    if (!scene || !basePos) return;
    for (const entry of cached) {
      const model = entry.model;
      if (!model || scene.children.includes(model)) continue;
      const pos = basePos.clone();
      pos.x += entry.offset.x;
      pos.z += entry.offset.z;
      model.position.copy(pos);
      model.rotation.y = Math.PI;
      model.scale.set(SCALE, SCALE, SCALE);
      scene.add(model);
    }
  }

  // Initial add and periodic check
  ensureInScene();
  setInterval(ensureInScene, 2000);

  console.log('Boac Plaza: overlay complete, ' + cached.length + ' models loaded');
})();