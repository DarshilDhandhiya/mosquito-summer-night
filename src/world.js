import * as THREE from 'three';
import {
  createBeddingTexture,
  createBlueSidingTexture,
  createClockTexture,
  createCurtainTexture,
  createDeckWoodTexture,
  createFabricBump,
  createFoliageTexture,
  createGlowSpriteTexture,
  createGrassTexture,
  createLightBeamTexture,
  createMarbleTexture,
  createMarqueeBannerTexture,
  createPaintingTexture,
  createPizzaTexture,
  createPlasterBump,
  createRugTexture,
  createShinglePBR,
  createSidingBump,
  createStarfieldSkyTexture,
  createStonePaverTexture,
  createTileTexture,
  createTornScreenTexture,
  createTvTexture,
  createWoodFloorPBR,
} from './textures.js';

export const WINDOW_PORTAL = {
  x: 0,
  y: 2.0,
  z: 5.0,
  halfW: 0.85,
  halfH: 0.65,
};

export const PATIO_DOOR_PORTAL = {
  x: 6.2,
  y: 1.45,
  z: 5.0,
  halfW: 0.9,
  halfH: 1.35,
};

export const BEDROOM_DOOR_PORTAL = {
  x: -0.8,
  y: 1.32,
  z: -6.2,
  halfW: 1.0,
  halfH: 1.32,
};

export const ROOM_BOUNDS = {
  minX: -8.1,
  maxX: 10.0,
  minZ: -13.1,
  maxZ: 17.5,
  minY: 0.26,
  maxY: 3.85,
};

export const YARD_BOUNDS = {
  minX: -13.5,
  maxX: 13.5,
  minZ: 5.2,
  maxZ: 17.5,
};

export function buildWorld(scene) {
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const plasterBump = createPlasterBump();
  const fabricBump = createFabricBump();

  // Dusk twilight backdrop & atmospheric fog
  scene.background = new THREE.Color(0x0f1a33);
  scene.fog = new THREE.FogExp2(0x16223a, 0.018);

  // Balanced moody summer dusk lighting rig
  const hemiLight = new THREE.HemisphereLight(0x7aa0d8, 0x3b2a1d, 0.48);
  scene.add(hemiLight);

  const duskDir = new THREE.DirectionalLight(0xffb982, 0.62);
  duskDir.position.set(-14, 12, 18);
  duskDir.castShadow = true;
  duskDir.shadow.mapSize.set(2048, 2048);
  duskDir.shadow.camera.near = 2;
  duskDir.shadow.camera.far = 52;
  duskDir.shadow.camera.left = -20;
  duskDir.shadow.camera.right = 20;
  duskDir.shadow.camera.top = 18;
  duskDir.shadow.camera.bottom = -12;
  duskDir.shadow.bias = -0.0006;
  scene.add(duskDir);

  // Living room warm light + animated TV light + dining chandelier + kitchen pendants + bedroom lamp + patio lights
  const livingMainLight = new THREE.PointLight(0xffd2a1, 1.15, 19, 1.5);
  livingMainLight.position.set(-1.0, 3.65, 0.4);
  scene.add(livingMainLight);

  const kitchenLight = new THREE.PointLight(0xffe7c2, 1.05, 16, 1.5);
  kitchenLight.position.set(6.2, 3.3, -1.2);
  scene.add(kitchenLight);

  const diningLight = new THREE.PointLight(0xffc982, 0.85, 13, 1.5);
  diningLight.position.set(6.2, 2.8, 1.4);
  scene.add(diningLight);

  const floorLampLight = new THREE.PointLight(0xffb45c, 0.95, 9, 1.6);
  floorLampLight.position.set(-2.95, 2.1, -3.55);
  scene.add(floorLampLight);

  const tvLight = new THREE.PointLight(0x60a5fa, 1.1, 11, 1.7);
  tvLight.position.set(-6.4, 1.85, 0.6);
  scene.add(tvLight);

  const bedroomLampLight = new THREE.PointLight(0xffa450, 0.85, 10, 1.6);
  bedroomLampLight.position.set(-2.3, 1.5, -11.4);
  scene.add(bedroomLampLight);

  const patioLight = new THREE.PointLight(0xffd28a, 1.15, 15, 1.5);
  patioLight.position.set(-3.2, 3.3, 9.5);
  scene.add(patioLight);

  // Starfield sky dome
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(68, 36, 22),
    new THREE.MeshBasicMaterial({ map: createStarfieldSkyTexture(), side: THREE.BackSide, fog: false })
  );
  worldGroup.add(skyDome);

  // Glowing moon
  const moonPos = new THREE.Vector3(-19, 18, -32);
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.65, 24, 18),
    new THREE.MeshBasicMaterial({ color: 0xfef3c7, fog: false })
  );
  moonMesh.position.copy(moonPos);
  worldGroup.add(moonMesh);

  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowSpriteTexture('rgba(254, 240, 138, 1)'),
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      fog: false,
    })
  );
  moonHalo.position.copy(moonPos);
  moonHalo.scale.set(14, 14, 1);
  worldGroup.add(moonHalo);

  // --- BIG BACKYARD EXTERIOR ---
  const lawn = new THREE.Mesh(
    new THREE.PlaneGeometry(76, 48),
    new THREE.MeshStandardMaterial({ map: createGrassTexture(), roughness: 0.96 })
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.set(0, -0.02, 24);
  lawn.receiveShadow = true;
  worldGroup.add(lawn);

  // Real 3D beveled stone pavers leading to the torn screen
  const paverMat = new THREE.MeshStandardMaterial({
    map: createStonePaverTexture(),
    roughness: 0.88,
  });
  [
    [0.0, 6.2, 0.72, 0.42, 0.08],
    [-0.25, 7.15, 0.78, 0.46, -0.14],
    [0.18, 8.15, 0.74, 0.44, 0.12],
    [-0.14, 9.15, 0.8, 0.48, -0.06],
    [0.12, 10.2, 0.76, 0.46, 0.16],
    [-0.08, 11.25, 0.82, 0.5, -0.08],
  ].forEach(([px, pz, sx, sz, ry]) => {
    const slab = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.08, 7), paverMat);
    slab.scale.set(sx, 1, sz);
    slab.rotation.y = ry;
    slab.position.set(px, 0.02, pz);
    slab.receiveShadow = true;
    worldGroup.add(slab);
  });

  // Wooden patio deck under sliding glass door
  const patioDeck = new THREE.Mesh(
    new THREE.BoxGeometry(7.8, 0.14, 5.6),
    new THREE.MeshStandardMaterial({ map: createDeckWoodTexture(), roughness: 0.82 })
  );
  patioDeck.position.set(6.2, 0.05, 7.8);
  patioDeck.receiveShadow = true;
  worldGroup.add(patioDeck);

  // Small reflecting twilight pool / pond in backyard
  const poolRim = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.18, 10, 28),
    new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.85 })
  );
  poolRim.rotation.x = Math.PI / 2;
  poolRim.position.set(-7.6, 0.12, 14.0);
  worldGroup.add(poolRim);
  const poolWater = new THREE.Mesh(
    new THREE.CircleGeometry(2.05, 28),
    new THREE.MeshPhysicalMaterial({
      color: 0x1e40af,
      roughness: 0.06,
      metalness: 0.15,
      transmission: 0.25,
      reflectivity: 0.95,
      clearcoat: 1.0,
    })
  );
  poolWater.rotation.x = -Math.PI / 2;
  poolWater.position.set(-7.6, 0.14, 14.0);
  worldGroup.add(poolWater);

  // Subtle ambient contact AO shadow helper for grounding furniture on wood floors
  const aoShadowMat = new THREE.MeshBasicMaterial({
    color: 0x090b10,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const addContactShadow = (w, d, x, z, ry = 0) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d), aoShadowMat);
    s.rotation.x = -Math.PI / 2;
    s.rotation.z = ry;
    s.position.set(x, 0.006, z);
    worldGroup.add(s);
  };
  addContactShadow(1.65, 4.45, 1.35, 0.6); // couch
  addContactShadow(1.65, 2.35, -1.35, 0.65); // coffee table
  addContactShadow(1.5, 1.5, -2.35, -3.1, 0.52); // armchair
  addContactShadow(3.1, 1.8, 6.2, 1.3); // dining table
  addContactShadow(3.7, 1.55, 6.4, -2.55); // marble island
  addContactShadow(2.85, 2.95, -4.8, -10.8); // bedroom bed
  addContactShadow(1.4, 1.2, 9.45, -5.55); // fridge

  // Wooden perimeter fence
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.92 });
  const buildFence = (w, h, d, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), fenceMat);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    worldGroup.add(m);
  };
  buildFence(0.28, 2.0, 22, -14.0, 1.0, 15.5);
  buildFence(0.28, 2.0, 22, 14.0, 1.0, 15.5);
  buildFence(28.3, 2.0, 0.28, 0, 1.0, 26.2);

  // Branching backyard trees with layered botanical foliage
  const foliageTex = createFoliageTexture();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3e2a1b, roughness: 0.96 });
  const leafDark = new THREE.MeshStandardMaterial({ map: foliageTex, color: 0x2f5e3b, roughness: 0.92 });
  const leafMid = new THREE.MeshStandardMaterial({ map: foliageTex, color: 0x3f7849, roughness: 0.9 });
  const treeCoords = [
    [-10.8, 8.6, 1.15],
    [-11.6, 17.5, 1.35],
    [11.2, 11.4, 1.25],
    [10.2, 19.2, 1.4],
    [-2.8, 21.0, 1.3],
    [4.4, 21.5, 1.2],
  ];
  const treeGroups = [];
  treeCoords.forEach(([tx, tz, sc]) => {
    const tg = new THREE.Group();
    tg.position.set(tx, 0, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * sc, 0.36 * sc, 3.8 * sc, 10), trunkMat);
    trunk.position.y = 1.9 * sc;
    trunk.castShadow = true;
    tg.add(trunk);
    const canopy = new THREE.Group();
    const puffs = [
      [0, 4.6, 0, 1.9, leafDark],
      [-1.0, 4.1, 0.6, 1.35, leafMid],
      [1.1, 4.2, -0.5, 1.3, leafMid],
      [0.2, 5.4, -0.3, 1.25, leafMid],
    ];
    for (const [px, py, pz, pr, mat] of puffs) {
      const f = new THREE.Mesh(new THREE.IcosahedronGeometry(pr * sc, 2), mat);
      f.position.set(px * sc, py * sc, pz * sc);
      f.castShadow = true;
      canopy.add(f);
    }
    tg.add(canopy);
    worldGroup.add(tg);
    treeGroups.push(canopy);
  });

  // Wooden backyard patio lounge chair for Dad outside!
  const loungerGroup = new THREE.Group();
  loungerGroup.position.set(-5.8, 0, 9.8);
  loungerGroup.rotation.y = 0.52;
  const deckWoodMat = new THREE.MeshStandardMaterial({ color: 0x6f4b32, roughness: 0.72 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, bumpMap: fabricBump, bumpScale: 0.015, roughness: 0.9 });
  const lBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.2, 1.95), deckWoodMat);
  lBase.position.y = 0.32;
  loungerGroup.add(lBase);
  const lPad = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.14, 1.85), cushionMat);
  lPad.position.y = 0.45;
  loungerGroup.add(lPad);
  const lBack = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.85, 0.14), cushionMat);
  lBack.position.set(0, 0.8, -0.78);
  lBack.rotation.x = -0.38;
  loungerGroup.add(lBack);
  worldGroup.add(loungerGroup);

  // Small side table beside Dad's lounger with cold drink glass
  const sideTable = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.55, 14), deckWoodMat);
  sideTable.position.set(-4.85, 0.275, 9.3);
  worldGroup.add(sideTable);
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.05, 0.18, 12),
    new THREE.MeshPhysicalMaterial({ color: 0xbfdbfe, roughness: 0.08, transmission: 0.65, metalness: 0.1 })
  );
  glass.position.set(-4.85, 0.64, 9.3);
  worldGroup.add(glass);

  // Backyard string light poles + draped string bulbs
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x2c221b, roughness: 0.8 });
  const poleCoords = [[-7.2, 11.8], [9.4, 10.6]];
  poleCoords.forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.6, 8), poleMat);
    p.position.set(px, 1.8, pz);
    worldGroup.add(p);
  });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe4a1 });
  const glowTexWarm = createGlowSpriteTexture('rgba(254, 215, 130, 1)');
  const stringRuns = [
    [new THREE.Vector3(-8.2, 3.45, 5.42), new THREE.Vector3(9.8, 3.45, 5.42), 18],
    [new THREE.Vector3(-7.2, 3.55, 5.4), new THREE.Vector3(-7.2, 3.5, 11.8), 9],
    [new THREE.Vector3(-7.2, 3.5, 11.8), new THREE.Vector3(9.4, 3.5, 10.6), 14],
    [new THREE.Vector3(9.4, 3.5, 10.6), new THREE.Vector3(9.4, 3.45, 5.4), 9],
  ];
  for (const [start, end, count] of stringRuns) {
    for (let i = 0; i <= count; i++) {
      const f = i / count;
      const pt = new THREE.Vector3().lerpVectors(start, end, f);
      pt.y -= Math.sin(f * Math.PI) * 0.28;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), bulbMat);
      b.position.copy(pt);
      worldGroup.add(b);
      if (i % 3 === 0) {
        const g = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: glowTexWarm, transparent: true, opacity: 0.45, depthWrite: false })
        );
        g.position.copy(pt);
        g.scale.set(0.75, 0.75, 1);
        worldGroup.add(g);
      }
    }
  }

  // --- INTERIOR FLOORS & CEILING ---
  const woodPBR = createWoodFloorPBR();
  const interiorFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(19.2, 18.8),
    new THREE.MeshStandardMaterial({
      map: woodPBR.map,
      bumpMap: woodPBR.bumpMap,
      bumpScale: 0.02,
      roughnessMap: woodPBR.roughnessMap,
      roughness: 0.52,
      metalness: 0.08,
    })
  );
  interiorFloor.rotation.x = -Math.PI / 2;
  interiorFloor.position.set(1.0, 0, -4.3);
  interiorFloor.receiveShadow = true;
  worldGroup.add(interiorFloor);

  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xbfb3a2, bumpMap: plasterBump, bumpScale: 0.012, roughness: 0.96 });
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(19.4, 19.0), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(1.0, 4.1, -4.3);
  worldGroup.add(ceiling);

  // Recessed ceiling lights
  const puckMat = new THREE.MeshStandardMaterial({ color: 0xfff8eb, emissive: 0xffd28a, emissiveIntensity: 0.55, roughness: 0.25 });
  [
    [-4.2, 1.8], [0.2, 1.8], [-4.2, -3.2], [0.2, -3.2],
    [4.4, 1.6], [8.0, 1.6], [4.4, -3.0], [8.0, -3.0],
    [-4.2, -9.8], [0.2, -9.8],
  ].forEach(([px, pz]) => {
    const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 20), puckMat);
    puck.position.set(px, 4.08, pz);
    worldGroup.add(puck);
  });

  // --- WALLS (Living + Kitchen + Hall + Bedroom) ---
  const tealWallMat = new THREE.MeshStandardMaterial({ color: 0x135361, bumpMap: plasterBump, bumpScale: 0.02, roughness: 0.9 });
  const creamWallMat = new THREE.MeshStandardMaterial({ color: 0xbcae98, bumpMap: plasterBump, bumpScale: 0.018, roughness: 0.92 });
  const bedroomWallMat = new THREE.MeshStandardMaterial({ color: 0x202d40, bumpMap: plasterBump, bumpScale: 0.02, roughness: 0.94 });
  const sidingMat = new THREE.MeshStandardMaterial({
    map: createBlueSidingTexture(),
    bumpMap: createSidingBump(),
    bumpScale: 0.045,
    roughness: 0.82,
  });

  const addWall = (w, h, d, x, y, z, mat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    m.castShadow = true;
    worldGroup.add(m);
    return m;
  };

  // Outer left wall (Living + Bedroom)
  addWall(0.28, 4.1, 11.4, -8.5, 2.05, -0.6, tealWallMat);
  addWall(0.28, 4.1, 7.6, -8.5, 2.05, -9.9, bedroomWallMat);
  // Outer right wall (Kitchen + Dining)
  addWall(0.28, 4.1, 11.4, 10.4, 2.05, -0.6, creamWallMat);
  // Outer bedroom right wall
  addWall(0.28, 4.1, 7.6, 3.4, 2.05, -9.9, bedroomWallMat);
  // Back wall (Kitchen behind stove + Bedroom behind bed)
  addWall(7.2, 4.1, 0.28, 6.9, 2.05, -6.2, creamWallMat);
  addWall(12.2, 4.1, 0.28, -2.5, 2.05, -13.6, bedroomWallMat);

  // Dividing wall between Living Room & Bedroom at z = -6.2 with open doorway x ∈ [-1.8, 0.2], y ∈ [0, 2.65]
  addWall(6.7, 4.1, 0.28, -5.15, 2.05, -6.2, creamWallMat); // left of door
  addWall(3.2, 4.1, 0.28, 1.8, 2.05, -6.2, creamWallMat); // right of door
  addWall(2.0, 1.45, 0.28, -0.8, 3.375, -6.2, creamWallMat); // above door
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.48 });
  // Architectural baseboards & crown molding for grounded interior realism
  addWall(0.08, 0.14, 18.8, -8.33, 0.07, -4.3, trimMat); // left baseboard
  addWall(0.08, 0.12, 18.8, -8.33, 4.02, -4.3, trimMat); // left crown
  addWall(0.08, 0.14, 11.4, 10.23, 0.07, -0.6, trimMat); // right baseboard
  addWall(0.08, 0.12, 11.4, 10.23, 4.02, -0.6, trimMat); // right crown
  addWall(6.7, 0.14, 0.08, -5.15, 0.07, -6.04, trimMat); // living back baseboard
  addWall(18.8, 0.12, 0.08, 1.0, 4.02, -6.04, trimMat); // living back crown
  addWall(1.7, 0.14, 0.08, 1.05, 0.07, -6.04, trimMat);
  addWall(0.14, 2.75, 0.34, -1.8, 1.375, -6.2, trimMat);
  addWall(0.14, 2.75, 0.34, 0.2, 1.375, -6.2, trimMat);
  addWall(2.2, 0.14, 0.34, -0.8, 2.7, -6.2, trimMat);

  // Front house wall (z = 5.0) with TWO portals:
  // 1) Torn Window Screen: x ∈ [-0.85, 0.85], y ∈ [1.35, 2.65]
  // 2) Cracked Sliding Patio Door: x ∈ [5.3, 7.1], y ∈ [0, 2.8]
  const addFrontSegment = (w, h, x, y) => {
    addWall(w, h, 0.14, x, y, 5.07, sidingMat);
    addWall(w, h, 0.14, x, y, 4.93, creamWallMat);
  };
  addFrontSegment(7.65, 4.1, -4.675, 2.05); // far left to window
  addFrontSegment(1.7, 1.35, 0, 0.675); // below window
  addFrontSegment(1.7, 1.45, 0, 3.375); // above window
  addFrontSegment(4.45, 4.1, 3.075, 2.05); // between window and sliding door
  addFrontSegment(1.8, 1.3, 6.2, 3.45); // above sliding door
  addFrontSegment(3.4, 4.1, 8.8, 2.05); // right of sliding door

  // Shingled gable roof + white fascia trim + rain gutter + corner trim boards
  const shinglePBR = createShinglePBR();
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(22.5, 0.42, 4.4),
    new THREE.MeshStandardMaterial({
      map: shinglePBR.map,
      bumpMap: shinglePBR.bumpMap,
      bumpScale: 0.06,
      roughness: 0.92,
    })
  );
  roof.position.set(0.9, 4.38, 5.95);
  roof.rotation.x = 0.22;
  roof.castShadow = true;
  worldGroup.add(roof);

  // White fascia board & metallic rain gutter
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(22.6, 0.22, 0.14), trimMat);
  fascia.position.set(0.9, 4.08, 7.95);
  worldGroup.add(fascia);
  const gutter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 22.6, 8),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.65, roughness: 0.3 })
  );
  gutter.rotation.z = Math.PI / 2;
  gutter.position.set(0.9, 3.96, 8.05);
  worldGroup.add(gutter);

  // Corner trim boards on front facade
  [-8.48, 10.35].forEach((cx) => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.15, 0.22), trimMat);
    board.position.set(cx, 2.05, 5.14);
    worldGroup.add(board);
  });

  const bannerTex = createMarqueeBannerTexture('MOSQUITO · SUMMER NIGHT', 'FLY IN · DRINK 8 MG · ESCAPE');
  const bannerFrame = new THREE.Mesh(
    new THREE.BoxGeometry(5.1, 1.3, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.65 })
  );
  bannerFrame.position.set(0, 3.75, 5.45);
  worldGroup.add(bannerFrame);
  const bannerFace = new THREE.Mesh(
    new THREE.PlaneGeometry(4.92, 1.14),
    new THREE.MeshStandardMaterial({ map: bannerTex, emissive: 0xd97706, emissiveMap: bannerTex, emissiveIntensity: 0.72, roughness: 0.35 })
  );
  bannerFace.position.set(0, 3.75, 5.57);
  worldGroup.add(bannerFace);

  // Torn Window Screen + Curtains
  addWall(1.94, 0.14, 0.36, 0, 2.72, 5.0, trimMat);
  addWall(2.08, 0.16, 0.44, 0, 1.28, 5.02, trimMat);
  addWall(0.14, 1.56, 0.36, -0.9, 2.0, 5.0, trimMat);
  addWall(0.14, 1.56, 0.36, 0.9, 2.0, 5.0, trimMat);

  const tornScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.72, 1.36),
    new THREE.MeshBasicMaterial({ map: createTornScreenTexture(), transparent: true, side: THREE.DoubleSide, depthWrite: false })
  );
  tornScreen.position.set(0, 2.0, 5.08);
  worldGroup.add(tornScreen);

  // Cracked Sliding Patio Glass Door (partially slid open!)
  const glassDoorMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.28,
    roughness: 0.08,
    metalness: 0.12,
    reflectivity: 0.9,
  });
  const slidingPane = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.75, 0.06), glassDoorMat);
  slidingPane.position.set(7.55, 1.38, 5.06); // slid to the right leaving gap at 5.3..6.8
  worldGroup.add(slidingPane);
  // Chrome handle on sliding glass patio door
  const doorHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.42, 10),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.16 })
  );
  doorHandle.position.set(6.9, 1.25, 5.0);
  worldGroup.add(doorHandle);
  addWall(0.12, 2.85, 0.32, 5.3, 1.425, 5.0, trimMat);
  addWall(0.12, 2.85, 0.32, 7.1, 1.425, 5.0, trimMat);

  // Soft feathered warm window glow spilling onto the lawn (no hard cone edge!)
  const beamTex = createLightBeamTexture();
  const beamMat = new THREE.MeshBasicMaterial({
    map: beamTex,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const spillPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4.2), beamMat);
  spillPlane.rotation.x = -Math.PI * 0.43;
  spillPlane.position.set(0, 1.05, 7.05);
  worldGroup.add(spillPlane);

  const glowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 4.8),
    new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  glowFloor.rotation.x = -Math.PI / 2;
  glowFloor.position.set(0, 0.04, 7.5);
  worldGroup.add(glowFloor);

  // Billowing curtains
  const curtainMat = new THREE.MeshStandardMaterial({ map: createCurtainTexture(), bumpMap: fabricBump, bumpScale: 0.015, roughness: 0.94, side: THREE.DoubleSide });
  const curtains = [];
  [-1.22, 1.22].forEach((cx, idx) => {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 2.55, 4, 8), curtainMat);
    c.position.set(cx, 1.98, 4.78);
    worldGroup.add(c);
    curtains.push({ mesh: c, side: idx === 0 ? -1 : 1 });
  });

  // Layered botanical shrub beds (irregular leaf tufts instead of round spheres!)
  const shrubMatA = new THREE.MeshStandardMaterial({ map: foliageTex, color: 0x356944, roughness: 0.92 });
  const shrubMatB = new THREE.MeshStandardMaterial({ map: foliageTex, color: 0x265234, roughness: 0.95 });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x2c6638, roughness: 0.9 });
  const petalColors = [0xfda4af, 0xfbbf24, 0xf472b6, 0xfed7aa];
  const nectarOrbs = [];
  const nectarTex = createGlowSpriteTexture('rgba(94, 234, 212, 1)');
  for (let i = 0; i < 20; i++) {
    const bx = -6.5 + i * 0.62 + (Math.random() - 0.5) * 0.25;
    const bz = 5.75 + Math.random() * 1.3;
    if (bx > 4.6 && bx < 8.0) continue;
    const r = 0.26 + Math.random() * 0.2;
    const shrub = new THREE.Group();
    shrub.position.set(bx, 0, bz);
    // Multi-lobe organic leaf clusters
    for (let k = 0; k < 4; k++) {
      const lobe = new THREE.Mesh(
        new THREE.IcosahedronGeometry(r * (0.72 + Math.random() * 0.32), 1),
        k % 2 === 0 ? shrubMatA : shrubMatB
      );
      lobe.position.set((Math.random() - 0.5) * r * 1.3, r * (0.55 + Math.random() * 0.55), (Math.random() - 0.5) * r * 0.9);
      lobe.scale.set(1.15, 0.85, 1.0);
      lobe.rotation.set(Math.random() * 2, Math.random() * 2, Math.random() * 2);
      lobe.castShadow = true;
      shrub.add(lobe);
    }
    worldGroup.add(shrub);

    for (let f = 0; f < 3; f++) {
      const fx = bx + (Math.random() - 0.5) * r * 1.2;
      const fy = r * 1.25 + Math.random() * 0.28;
      const fz = bz + (Math.random() - 0.5) * 0.32;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, fy * 0.65, 5), stemMat);
      stem.position.set(fx, fy * 0.55, fz);
      worldGroup.add(stem);

      const fMat = new THREE.MeshStandardMaterial({ color: petalColors[(i + f) % petalColors.length], roughness: 0.58 });
      const flower = new THREE.Group();
      flower.position.set(fx, fy, fz);
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        const pet = new THREE.Mesh(new THREE.SphereGeometry(0.058, 6, 5), fMat);
        pet.scale.set(1.35, 0.42, 0.85);
        pet.position.set(Math.cos(pa) * 0.068, 0, Math.sin(pa) * 0.068);
        pet.rotation.y = -pa;
        flower.add(pet);
      }
      flower.add(new THREE.Mesh(new THREE.SphereGeometry(0.038, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfef08a })));
      worldGroup.add(flower);

      if (f === 0 && (i === 3 || i === 7 || i === 11 || i === 14)) {
        const orb = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: nectarTex, transparent: true, opacity: 0.95, depthWrite: false })
        );
        orb.position.set(fx, fy + 0.28, fz);
        orb.scale.set(0.36, 0.36, 1);
        worldGroup.add(orb);
        nectarOrbs.push({ sprite: orb, base: new THREE.Vector3(fx, fy + 0.28, fz), cooldown: 0 });
      }
    }
  }

  // Realistic Backyard Bug Zapper with hanging bracket + wire safety cage
  const zapperGroup = new THREE.Group();
  zapperGroup.position.set(3.4, 2.5, 5.75);
  const cageMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.78 });
  // Wall mounting arm & hanging hook
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.65), cageMat);
  arm.position.set(0, 0.56, -0.3);
  zapperGroup.add(arm);
  const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.26, 6), cageMat);
  hook.position.set(0, 0.42, 0);
  zapperGroup.add(hook);

  const zapCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.09, 16), cageMat);
  zapCap.position.y = 0.28;
  zapperGroup.add(zapCap);
  const zapBot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.09, 16), cageMat);
  zapBot.position.y = -0.28;
  zapperGroup.add(zapBot);
  // 8 vertical protective cage bars
  for (let b = 0; b < 8; b++) {
    const ba = (b / 8) * Math.PI * 2;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.56, 6), cageMat);
    bar.position.set(Math.cos(ba) * 0.2, 0, Math.sin(ba) * 0.2);
    zapperGroup.add(bar);
  }
  const zapCoreMat = new THREE.MeshStandardMaterial({ color: 0xc4b5fd, emissive: 0x7c3aed, emissiveIntensity: 0.4, transparent: true, opacity: 0.92 });
  zapperGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.48, 12), zapCoreMat));
  const zapLight = new THREE.PointLight(0xa78bfa, 0, 10, 1.5);
  zapperGroup.add(zapLight);
  worldGroup.add(zapperGroup);

  // --- LIVING ROOM ---
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 5.4),
    new THREE.MeshStandardMaterial({ map: createRugTexture(), bumpMap: fabricBump, bumpScale: 0.015, roughness: 0.94 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(-2.2, 0.018, 0.6);
  rug.receiveShadow = true;
  worldGroup.add(rug);

  // TV & Media Console on left teal wall
  const tvCtrl = createTvTexture();
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.55, metalness: 0.08 });
  const tvStand = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.68, 3.8), darkWoodMat);
  tvStand.position.set(-7.85, 0.34, 0.6);
  tvStand.castShadow = true;
  worldGroup.add(tvStand);
  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.85, 3.35), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.5 }));
  tvFrame.position.set(-8.28, 1.9, 0.6);
  worldGroup.add(tvFrame);
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.15, 1.66), new THREE.MeshBasicMaterial({ map: tvCtrl.texture }));
  tvScreen.rotation.y = Math.PI / 2;
  tvScreen.position.set(-8.21, 1.9, 0.6);
  worldGroup.add(tvScreen);
  // Sleek soundbar under TV
  const soundbar = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.1, 1.9),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.3, metalness: 0.6 })
  );
  soundbar.position.set(-7.75, 0.74, 0.6);
  worldGroup.add(soundbar);

  // Gray 3-seat couch facing TV (-X)
  const couchMat = new THREE.MeshStandardMaterial({ color: 0x64748b, bumpMap: fabricBump, bumpScale: 0.02, roughness: 0.92 });
  const couchDarkMat = new THREE.MeshStandardMaterial({ color: 0x475569, bumpMap: fabricBump, bumpScale: 0.02, roughness: 0.94 });
  const couchGroup = new THREE.Group();
  couchGroup.position.set(1.35, 0, 0.6);
  const seatBase = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.46, 4.15), couchDarkMat);
  seatBase.position.set(0, 0.23, 0);
  seatBase.castShadow = true;
  seatBase.receiveShadow = true;
  couchGroup.add(seatBase);
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.98, 4.15), couchMat);
  backrest.position.set(0.5, 0.67, 0);
  backrest.castShadow = true;
  couchGroup.add(backrest);
  [-1.98, 1.98].forEach((az) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.72, 0.24), couchMat);
    arm.position.set(0, 0.36, az);
    couchGroup.add(arm);
  });
  // Accent throw pillows & folded blanket on couch
  const pillowColors = [0xd97706, 0x0f766e, 0xe2e8f0];
  [-1.55, 0.0, 1.55].forEach((pz, pi) => {
    const p = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.38, 0.38),
      new THREE.MeshStandardMaterial({ color: pillowColors[pi], bumpMap: fabricBump, bumpScale: 0.02, roughness: 0.92 })
    );
    p.position.set(0.28, 0.66, pz);
    p.rotation.z = 0.22;
    p.rotation.y = (pi - 1) * 0.18;
    couchGroup.add(p);
  });
  const blanket = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.12, 0.52),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, bumpMap: fabricBump, bumpScale: 0.025, roughness: 0.94 })
  );
  blanket.position.set(-0.22, 0.49, 1.65);
  blanket.rotation.y = 0.18;
  couchGroup.add(blanket);
  worldGroup.add(couchGroup);

  // Indoor potted monstera plant near TV & window corner
  const potMat = new THREE.MeshStandardMaterial({ color: 0xa16244, roughness: 0.8 });
  const potMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.52, 14), potMat);
  potMesh.position.set(-7.2, 0.26, 3.6);
  potMesh.castShadow = true;
  worldGroup.add(potMesh);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.68 })
    );
    leaf.scale.set(0.58, 1.55, 0.18);
    leaf.position.set(-7.2 + Math.cos(a) * 0.28, 0.92 + (i % 2) * 0.18, 3.6 + Math.sin(a) * 0.28);
    leaf.rotation.set(Math.sin(a) * 0.48, a, Math.cos(a) * 0.48);
    worldGroup.add(leaf);
  }

  // Coffee table + pizza + soda cans + remote
  const coffeeTop = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.09, 2.05), darkWoodMat);
  coffeeTop.position.set(-1.35, 0.5, 0.65);
  coffeeTop.castShadow = true;
  coffeeTop.receiveShadow = true;
  worldGroup.add(coffeeTop);
  [[-1.85, -0.25], [-1.85, 1.55], [-0.85, -0.25], [-0.85, 1.55]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.5, 10), darkWoodMat);
    leg.position.set(lx, 0.25, lz);
    worldGroup.add(leg);
  });
  const pizzaBox = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.055, 0.6), new THREE.MeshStandardMaterial({ color: 0xd8c3a5, roughness: 0.9 }));
  pizzaBox.position.set(-1.36, 0.57, 0.42);
  worldGroup.add(pizzaBox);
  const pizza = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.028, 20), new THREE.MeshStandardMaterial({ map: createPizzaTexture(), roughness: 0.68 }));
  pizza.position.set(-1.36, 0.6, 0.42);
  worldGroup.add(pizza);
  const pizzaPos = new THREE.Vector3(-1.36, 0.68, 0.42);

  [0xdc2626, 0x2563eb].forEach((col, i) => {
    const can = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.15, 16),
      new THREE.MeshStandardMaterial({ color: col, metalness: 0.72, roughness: 0.22 })
    );
    can.position.set(-1.2 + i * 0.2, 0.62, 1.15 + i * 0.12);
    worldGroup.add(can);
  });
  const remote = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.024, 0.23), new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45 }));
  remote.position.set(-1.55, 0.56, 1.2);
  remote.rotation.y = 0.4;
  worldGroup.add(remote);

  // Armchair & Floor lamp for Uncle
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x8b6e58, bumpMap: fabricBump, bumpScale: 0.02, roughness: 0.9 });
  const armChair = new THREE.Group();
  armChair.position.set(-2.35, 0, -3.1);
  armChair.rotation.y = 0.52;
  const acSeat = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.48, 1.18), chairMat);
  acSeat.position.y = 0.24;
  armChair.add(acSeat);
  const acBack = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.98, 0.28), chairMat);
  acBack.position.set(0, 0.68, -0.45);
  armChair.add(acBack);
  [-0.55, 0.55].forEach((cx) => {
    const acArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.7, 1.18), chairMat);
    acArm.position.set(cx, 0.35, 0);
    armChair.add(acArm);
  });
  worldGroup.add(armChair);

  // Floor lamp beside armchair
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 2.0, 10), new THREE.MeshStandardMaterial({ color: 0x2f2a26, metalness: 0.6, roughness: 0.35 }));
  lampPole.position.set(-3.15, 1.0, -3.55);
  worldGroup.add(lampPole);
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.4, 0.44, 18, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.85, side: THREE.DoubleSide })
  );
  lampShade.position.set(-3.15, 2.05, -3.55);
  worldGroup.add(lampShade);

  // Living room spinning ceiling fan
  const buildFan = (fx, fy, fz) => {
    const fg = new THREE.Group();
    fg.position.set(fx, fy, fz);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 10), new THREE.MeshStandardMaterial({ color: 0x292524, metalness: 0.5 }));
    rod.position.y = 0.2;
    fg.add(rod);
    fg.add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.09, 14), new THREE.MeshStandardMaterial({ color: 0x57534e, metalness: 0.6, roughness: 0.3 })));
    const bm = new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.6 });
    for (let b = 0; b < 4; b++) {
      const ba = (b / 4) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.028, 0.2), bm);
      blade.position.set(Math.cos(ba) * 0.72, 0, Math.sin(ba) * 0.72);
      blade.rotation.y = -ba;
      blade.rotation.x = 0.1;
      fg.add(blade);
    }
    worldGroup.add(fg);
    return fg;
  };
  const livingFan = buildFan(-0.9, 3.72, 0.5);
  const bedroomFan = buildFan(-3.2, 3.72, -9.8);
  const fanCenter = new THREE.Vector3(-0.9, 3.72, 0.5);

  // Framed painting & glowing digital clock
  const wallArt = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.55, 0.08), new THREE.MeshStandardMaterial({ color: 0x3b281a, roughness: 0.6 }));
  wallArt.position.set(-4.6, 2.2, -6.04);
  worldGroup.add(wallArt);
  const artFace = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 1.34), new THREE.MeshStandardMaterial({ map: createPaintingTexture() }));
  artFace.position.set(-4.6, 2.2, -5.99);
  worldGroup.add(artFace);

  const wallClock = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.46), new THREE.MeshBasicMaterial({ map: createClockTexture('21:47') }));
  wallClock.position.set(1.85, 2.85, -6.04);
  worldGroup.add(wallClock);

  // --- OPEN-PLAN KITCHEN & DINING HALL (x: +2.5 .. +10.2) ---
  // Dining Table + 4 chairs
  const diningTop = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.09, 1.5), darkWoodMat);
  diningTop.position.set(6.2, 0.8, 1.3);
  diningTop.castShadow = true;
  worldGroup.add(diningTop);
  [[4.95, 0.68], [7.45, 0.68], [4.95, 1.92], [7.45, 1.92]].forEach(([dx, dz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.8, 0.08), darkWoodMat);
    leg.position.set(dx, 0.4, dz);
    worldGroup.add(leg);
  });

  // Marble Kitchen Island
  const marbleMat = new THREE.MeshStandardMaterial({ map: createMarbleTexture(), roughness: 0.22, metalness: 0.1 });
  const cabMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
  const islandBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.92, 1.25), cabMat);
  islandBase.position.set(6.4, 0.46, -2.55);
  islandBase.castShadow = true;
  worldGroup.add(islandBase);
  const islandTop = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.09, 1.48), marbleMat);
  islandTop.position.set(6.4, 0.96, -2.55);
  worldGroup.add(islandTop);

  // Sweet Fruit Bowl on island (apple nectar!)
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.16, 0.12, 16), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 }));
  bowl.position.set(6.0, 1.07, -2.55);
  worldGroup.add(bowl);
  [[0, 0.08, 0xef4444], [-0.1, 0.06, 0xf59e0b], [0.1, 0.06, 0x22c55e]].forEach(([ox, oy, c]) => {
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), new THREE.MeshStandardMaterial({ color: c, roughness: 0.35 }));
    fruit.position.set(6.0 + ox, 1.12 + oy, -2.55);
    worldGroup.add(fruit);
  });
  const fruitOrb = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: nectarTex, transparent: true, opacity: 0.85, depthWrite: false })
  );
  fruitOrb.position.set(6.0, 1.45, -2.55);
  fruitOrb.scale.set(0.38, 0.38, 1);
  worldGroup.add(fruitOrb);
  nectarOrbs.push({ sprite: fruitOrb, base: new THREE.Vector3(6.0, 1.45, -2.55), cooldown: 0 });

  // Kitchen Back Counter, Subway Tile Backsplash & Stainless Fridge
  const counter = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.95, 0.88), cabMat);
  counter.position.set(6.1, 0.475, -5.65);
  worldGroup.add(counter);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(5.25, 0.08, 0.92), marbleMat);
  counterTop.position.set(6.1, 0.98, -5.65);
  worldGroup.add(counterTop);
  const backsplash = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.4), new THREE.MeshStandardMaterial({ map: createTileTexture(), roughness: 0.3 }));
  backsplash.position.set(6.1, 1.72, -6.04);
  worldGroup.add(backsplash);
  // Stainless toaster & ceramic coffee mug on counter
  const toaster = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.24, 0.22),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.18 })
  );
  toaster.position.set(4.5, 1.14, -5.65);
  worldGroup.add(toaster);
  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.058, 0.14, 12),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28 })
  );
  mug.position.set(5.05, 1.09, -5.58);
  worldGroup.add(mug);

  const fridge = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 2.35, 0.98),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.78, roughness: 0.24 })
  );
  fridge.position.set(9.45, 1.175, -5.55);
  fridge.castShadow = true;
  worldGroup.add(fridge);

  // Pendant lights over marble island
  [5.4, 7.4].forEach((px) => {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.45, 6), new THREE.MeshBasicMaterial({ color: 0x111827 }));
    wire.position.set(px, 3.38, -2.55);
    worldGroup.add(wire);
    const dome = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.22, 16, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.9, side: THREE.DoubleSide })
    );
    dome.position.set(px, 2.58, -2.55);
    worldGroup.add(dome);
  });

  // --- BEDROOM (z: -6.2 .. -13.6) ---
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-4.8, 0, -10.8);
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.35, 0.16), darkWoodMat);
  headboard.position.set(0, 0.675, -1.32);
  bedGroup.add(headboard);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.56, 2.55), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, bumpMap: fabricBump, bumpScale: 0.015, roughness: 0.9 }));
  mattress.position.set(0, 0.36, 0);
  bedGroup.add(mattress);
  const comforter = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.34, 1.85), new THREE.MeshStandardMaterial({ color: 0x334c6b, map: createBeddingTexture(), bumpMap: fabricBump, bumpScale: 0.025, roughness: 0.92 }));
  comforter.position.set(0, 0.55, 0.36);
  bedGroup.add(comforter);
  [-0.58, 0.58].forEach((px) => {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 0.52), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, bumpMap: fabricBump, bumpScale: 0.02, roughness: 0.95 }));
    pillow.position.set(px, 0.72, -0.88);
    bedGroup.add(pillow);
  });
  worldGroup.add(bedGroup);

  // Nightstand & glowing warm bedside lamp
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.64, 0.58), darkWoodMat);
  stand.position.set(-2.9, 0.32, -11.9);
  worldGroup.add(stand);
  const bedLamp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.22, 0.28, 14),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
  );
  bedLamp.position.set(-2.9, 0.85, -11.9);
  worldGroup.add(bedLamp);

  // Bedroom wall AC unit (cool gentle breeze!)
  const acUnit = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.38, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 })
  );
  acUnit.position.set(-4.8, 3.15, -13.3);
  worldGroup.add(acUnit);
  const acPos = new THREE.Vector3(-4.8, 2.9, -12.6);

  // Sleeping curled-up orange dog on a cozy plush bed
  const dogGroup = new THREE.Group();
  dogGroup.position.set(-4.4, 0.14, 2.25);
  const dogBed = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.16, 10, 22), new THREE.MeshStandardMaterial({ color: 0x475569, bumpMap: fabricBump, bumpScale: 0.02, roughness: 0.95 }));
  dogBed.rotation.x = Math.PI / 2;
  dogBed.position.y = -0.02;
  dogGroup.add(dogBed);
  const furMat = new THREE.MeshStandardMaterial({ color: 0xc97b36, roughness: 0.96 });
  const dogBody = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 10), furMat);
  dogBody.scale.set(1.25, 0.54, 0.92);
  dogGroup.add(dogBody);
  const dogHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), furMat);
  dogHead.position.set(0.36, 0.08, 0.14);
  dogGroup.add(dogHead);
  [-0.1, 0.1].forEach((ez) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 6), furMat);
    ear.position.set(0.42, 0.21, 0.14 + ez);
    ear.rotation.z = -0.35;
    dogGroup.add(ear);
  });
  worldGroup.add(dogGroup);
  const dogTargetPos = new THREE.Vector3(-4.35, 0.34, 2.28);

  // Old socks tossed near the bedroom doorway (easter egg!)
  const socksGroup = new THREE.Group();
  socksGroup.position.set(-1.3, 0.06, -4.6);
  const sockMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.98 });
  const sockStripeMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.95 });
  const makeSock = (ox, oz, ry) => {
    const s = new THREE.Group();
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.18, 6, 8), sockMat);
    foot.rotation.z = Math.PI / 2;
    s.add(foot);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 10), sockStripeMat);
    cuff.rotation.z = Math.PI / 2;
    cuff.position.x = 0.11;
    s.add(cuff);
    s.position.set(ox, 0, oz);
    s.rotation.y = ry;
    return s;
  };
  socksGroup.add(makeSock(0, 0, 0.4));
  socksGroup.add(makeSock(0.18, 0.16, -0.7));
  worldGroup.add(socksGroup);

  const sockWisps = [];
  const sockSpriteTex = createGlowSpriteTexture('rgba(134, 239, 172, 1)');
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sockSpriteTex, transparent: true, opacity: 0.16, depthWrite: false }));
    sp.position.set(-1.25, 0.2 + i * 0.18, -4.55);
    sp.scale.set(0.55, 0.55, 1);
    worldGroup.add(sp);
    sockWisps.push({ sprite: sp, phase: i * 1.1 });
  }

  // Interior golden dust motes + spacious backyard fireflies
  const dustMotes = [];
  const dustTex = createGlowSpriteTexture('rgba(255, 236, 179, 1)');
  for (let i = 0; i < 48; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, transparent: true, opacity: 0.26, depthWrite: false }));
    const base = new THREE.Vector3(-7.5 + Math.random() * 17, 0.7 + Math.random() * 3.0, -12.0 + Math.random() * 16.0);
    sp.position.copy(base);
    sp.scale.setScalar(0.06 + Math.random() * 0.055);
    worldGroup.add(sp);
    dustMotes.push({ sprite: sp, base, phase: Math.random() * Math.PI * 2 });
  }

  const fireflies = [];
  const ffTex = createGlowSpriteTexture('rgba(253, 224, 71, 1)');
  for (let i = 0; i < 38; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: ffTex, transparent: true, opacity: 0.75, depthWrite: false }));
    const base = new THREE.Vector3((Math.random() - 0.5) * 24, 0.6 + Math.random() * 3.6, 5.8 + Math.random() * 14.5);
    sp.position.copy(base);
    sp.scale.setScalar(0.18 + Math.random() * 0.16);
    worldGroup.add(sp);
    fireflies.push({ sprite: sp, base, phase: Math.random() * Math.PI * 2 });
  }

  const obstacles = [
    { minX: -8.5, maxX: -7.3, minY: 0, maxY: 2.9, minZ: -1.4, maxZ: 2.6 }, // TV + console
    { minX: -2.0, maxX: -0.7, minY: 0, maxY: 0.65, minZ: -0.4, maxZ: 1.7 }, // coffee table
    { minX: 4.8, maxX: 7.6, minY: 0, maxY: 0.9, minZ: 0.55, maxZ: 2.05 }, // dining table
    { minX: 4.55, maxX: 8.25, minY: 0, maxY: 1.05, minZ: -3.3, maxZ: -1.8 }, // marble island
    { minX: 3.5, maxX: 8.75, minY: 0, maxY: 1.05, minZ: -6.2, maxZ: -5.15 }, // kitchen counter
    { minX: 8.85, maxX: 10.1, minY: 0, maxY: 2.4, minZ: -6.1, maxZ: -5.0 }, // fridge
  ];

  const update = (t, dt, { feverish, breathMode }) => {
    tvCtrl.update(t);
    // Subtle dynamic colored light cast onto the living room from the TV!
    tvLight.color.setHSL(0.55 + Math.sin(t * 0.35) * 0.08, 0.72, 0.62);
    tvLight.intensity = 1.35 + Math.sin(t * 2.1) * 0.25;

    dogBody.scale.y = 0.54 + Math.sin(t * 1.6) * 0.03;
    livingFan.rotation.y += (feverish ? 4.4 : 2.3) * dt;
    bedroomFan.rotation.y += 1.6 * dt;

    // Gentle breeze sway on backyard tree canopies & pool shimmer
    for (let i = 0; i < treeGroups.length; i++) {
      treeGroups[i].rotation.z = Math.sin(t * 0.7 + i * 1.1) * 0.025;
      treeGroups[i].rotation.x = Math.cos(t * 0.55 + i * 0.9) * 0.018;
    }
    poolWater.scale.setScalar(1 + Math.sin(t * 1.4) * 0.008);

    for (const c of curtains) {
      c.mesh.rotation.y = Math.sin(t * 0.8 + c.side) * 0.08 * c.side;
      c.mesh.rotation.z = Math.sin(t * 0.6) * 0.025 * c.side;
    }

    for (const d of dustMotes) {
      d.sprite.position.x = d.base.x + Math.sin(t * 0.24 + d.phase) * 0.32;
      d.sprite.position.y = d.base.y + Math.cos(t * 0.28 + d.phase) * 0.18;
      d.sprite.material.opacity = feverish ? 0.36 : 0.2;
    }

    for (const orb of nectarOrbs) {
      if (orb.cooldown > 0) {
        orb.cooldown -= dt;
        orb.sprite.visible = false;
      } else {
        orb.sprite.visible = true;
        orb.sprite.position.y = orb.base.y + Math.sin(t * 2.4 + orb.base.x) * 0.08;
        orb.sprite.material.opacity = 0.75 + Math.sin(t * 3.5 + orb.base.x) * 0.25;
      }
    }

    for (const w of sockWisps) {
      const cycle = ((t * 0.55 + w.phase) % 1.4) / 1.4;
      w.sprite.position.y = 0.15 + cycle * 1.05;
      w.sprite.position.x = -1.25 + Math.sin(t * 1.5 + w.phase) * 0.12;
      w.sprite.material.opacity = Math.sin(cycle * Math.PI) * (breathMode ? 0.65 : 0.18);
    }

    for (const f of fireflies) {
      f.sprite.position.x = f.base.x + Math.sin(t * 0.55 + f.phase) * 0.55;
      f.sprite.position.y = f.base.y + Math.sin(t * 0.85 + f.phase * 1.3) * 0.32;
      f.sprite.material.opacity = 0.35 + Math.sin(t * 2.2 + f.phase) * 0.35;
    }

    livingMainLight.intensity += ((feverish ? 2.6 : 1.15) - livingMainLight.intensity) * 0.04;
    kitchenLight.intensity += ((feverish ? 2.3 : 1.05) - kitchenLight.intensity) * 0.04;
    diningLight.intensity += ((feverish ? 1.8 : 0.85) - diningLight.intensity) * 0.04;
    bedroomLampLight.intensity += ((feverish ? 1.9 : 0.85) - bedroomLampLight.intensity) * 0.04;
    puckMat.emissiveIntensity += ((feverish ? 1.65 : 0.55) - puckMat.emissiveIntensity) * 0.05;

    zapLight.intensity += ((feverish ? 4.2 + Math.sin(t * 4) * 0.45 : 0) - zapLight.intensity) * 0.05;
    zapCoreMat.emissiveIntensity += ((feverish ? 3.2 : 0.25) - zapCoreMat.emissiveIntensity) * 0.05;
  };

  return {
    dogTargetPos,
    pizzaPos,
    fanCenter,
    acPos,
    zapperPos: zapperGroup.position,
    nectarOrbs,
    socksPos: new THREE.Vector3(-1.25, 0.35, -4.55),
    obstacles,
    update,
  };
}
