// Boac Plaza GLB overlay - loads 6 models into game scene
(async function () {
  const MODELS = [
    { path: '/models/boac_plaza_letters.glb', name: 'boac_plaza_letters', coord: { lat: 13.4478121, lon: 121.8401211 }, scale: 0.5, rotY: Math.PI },
    { path: '/models/boac_plaza_heritage_v2.glb', name: 'boac_plaza_heritage_v2', coord: { lat: 13.4478913, lon: 121.8397693 }, scale: 0.5, rotY: 1.344 },
    { path: '/models/boac_chess_center.glb', name: 'boac_chess_center', coord: { lat: 13.4478121, lon: 121.8401211 }, offset: { x: -3, z: 3 }, scale: 0.5, rotY: Math.PI },
    { path: '/models/boac_apcargo_building.glb', name: 'boac_apcargo_building', coord: { lat: 13.448051, lon: 121.8407322 }, scale: 0.5, rotY: -1.22 },
    { path: '/models/boac_rejanos_bakery.glb', name: 'boac_rejanos_bakery', coord: { lat: 13.4484991, lon: 121.8406555 }, scale: 0.5, rotY: Math.PI },
    { path: '/models/boac_cathedral.glb', name: 'boac_cathedral', coord: { lat: 13.4486016, lon: 121.8417558 }, scale: 1.0, rotY: Math.PI / 2 }
  ];
  while (!window.__gameScene || !window.__gameWorld) { await new Promise(r => setTimeout(r, 500)); }
  await new Promise(r => setTimeout(r, 3000));
  const scene = window.__gameScene;
  const world = window.__gameWorld;
  const { GLTFLoader } = await import('https://esm.sh/three@0.187.0/examples/jsm/loaders/GLTFLoader.js');
  const loader = new GLTFLoader();
  const cached = [];
  for (const m of MODELS) {
    try {
      const gltf = await new Promise((resolve, reject) => loader.load(m.path, resolve, undefined, reject));
      const model = gltf.scene;
      model.name = m.name;
      const basePos = world.fromLatLon(m.coord.lat, m.coord.lon, 0);
      if (!basePos) { console.error('Boac Plaza: basePos is null for', m.name); continue; }
      const pos = basePos.clone();
      if (m.offset) { pos.x += m.offset.x; pos.z += m.offset.z; }
      model.position.copy(pos);
      model.rotation.y = m.rotY;
      model.scale.set(m.scale, m.scale, m.scale);
      cached.push({ model, coord: m.coord, offset: m.offset || { x: 0, z: 0 }, scale: m.scale, rotY: m.rotY });
      console.log('Boac Plaza: loaded', m.name, 'at', m.coord.lat, m.coord.lon, 'scale', m.scale, 'rotY', m.rotY);
    } catch (e) { console.error('Boac Plaza: failed to load', m.path, e); }
  }
  function ensureInScene() {
    if (!scene || !world) return;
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
      model.rotation.y = entry.rotY;
      model.scale.set(entry.scale, entry.scale, entry.scale);
      scene.add(model);
    }
  }
  ensureInScene();
  setInterval(ensureInScene, 2000);
  window.__boacOverlay = true;
  console.log('Boac Plaza: overlay complete, ' + cached.length + ' models loaded');
})();