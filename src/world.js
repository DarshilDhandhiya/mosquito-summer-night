import * as THREE from 'three';
import {
  createBlueSidingTexture,
  createClockTexture,
  createCurtainTexture,
  createGlowSpriteTexture,
  createGrassTexture,
  createMarqueeBannerTexture,
  createPaintingTexture,
  createPizzaTexture,
  createRugTexture,
  createStarfieldSkyTexture,
  createStonePathTexture,
  createTornScreenTexture,
  createTvTexture,
  createWoodFloorTexture,
} from './textures.js';

export const WINDOW_PORTAL = {
  x: 0,
  y: 1.95,
  z: 5.0,
  halfW: 0.78,
  halfH: 0.62,
};

export const ROOM_BOUNDS = {
  minX: -6.05,
  maxX: 6.05,
  minZ: -5.55,
  maxZ: 12.2,
  minY: 0.28,
  maxY: 3.55,
};

export function buildWorld(scene) {
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  // Dusk sky background & subtle fog
  scene.background = new THREE.Color(0x162441);
  scene.fog = new THREE.FogExp2(0x1b2944, 0.028);

  // Lighting rig
  const hemiLight = new THREE.HemisphereLight(0x88a8dc, 0x4e3928, 1.05);
  scene.add(hemiLight);

  const duskDir = new THREE.DirectionalLight(0xffb57b, 0.9);
  duskDir.position.set(-8, 7, 14);
  duskDir.castShadow = true;
  duskDir.shadow.mapSize.set(1024, 1024);
  duskDir.shadow.camera.near = 2;
  duskDir.shadow.camera.far = 36;
  duskDir.shadow.camera.left = -12;
  duskDir.shadow.camera.right = 12;
  duskDir.shadow.camera.top = 10;
  duskDir.shadow.camera.bottom = -6;
  scene.add(duskDir);

  // Interior warm lights (dim initially; brighten when FEVERISH!)
  const livingMainLight = new THREE.PointLight(0xffddb0, 1.85, 18, 1.3);
  livingMainLight.position.set(0.5, 3.4, 0.6);
  scene.add(livingMainLight);

  const diningLight = new THREE.PointLight(0xffc982, 0.95, 12, 1.4);
  diningLight.position.set(-0.2, 3.1, -3.9);
  scene.add(diningLight);

  const floorLampLight = new THREE.PointLight(0xffb967, 1.05, 8.5, 1.6);
  floorLampLight.position.set(4.55, 2.15, -2.55);
  scene.add(floorLampLight);

  const tvLight = new THREE.PointLight(0x60a5fa, 0.95, 8, 1.7);
  tvLight.position.set(-4.8, 1.65, 0.5);
  scene.add(tvLight);

  // Starfield twilight sky dome with drifting sunset clouds
  const skyGeo = new THREE.SphereGeometry(48, 32, 20);
  const skyDome = new THREE.Mesh(
    skyGeo,
    new THREE.MeshBasicMaterial({ map: createStarfieldSkyTexture(), side: THREE.BackSide, fog: false })
  );
  worldGroup.add(skyDome);

  // Glowing moon visible outside twilight sky
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0xfef3c7, fog: false })
  );
  moonMesh.position.set(-14, 14, -22);
  worldGroup.add(moonMesh);
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowSpriteTexture('rgba(254, 240, 138, 1)'),
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      fog: false,
    })
  );
  moonHalo.position.set(-14, 14, -22);
  moonHalo.scale.set(9.5, 9.5, 1);
  worldGroup.add(moonHalo);

  // Exterior dusk lawn + stepping stone path
  const lawn = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 24),
    new THREE.MeshStandardMaterial({ map: createGrassTexture(), roughness: 0.95 })
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.set(0, 0, 16.5);
  lawn.receiveShadow = true;
  worldGroup.add(lawn);

  const stonePath = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 6.2),
    new THREE.MeshStandardMaterial({ map: createStonePathTexture(), roughness: 0.92 })
  );
  stonePath.rotation.x = -Math.PI / 2;
  stonePath.position.set(0, 0.015, 9.4);
  worldGroup.add(stonePath);

  // Wooden side fences outside
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.9 });
  [-11.5, 11.5].forEach((fx) => {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.8, 16), fenceMat);
    f.position.set(fx, 0.9, 12.5);
    worldGroup.add(f);
  });

  // Interior hardwood floor
  const floorTex = createWoodFloorTexture();
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(13.2, 11.4),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.68, metalness: 0.05 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -0.5);
  floor.receiveShadow = true;
  worldGroup.add(floor);

  // Ceiling
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xe6ded2, roughness: 0.92 });
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(13.2, 11.4), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 3.8, -0.5);
  worldGroup.add(ceiling);

  // Recessed ceiling puck lights
  const puckMat = new THREE.MeshStandardMaterial({
    color: 0xfff7ed,
    emissive: 0xffd28a,
    emissiveIntensity: 0.6,
    roughness: 0.3,
  });
  const puckCoords = [
    [-2.4, 1.8],
    [2.4, 1.8],
    [-2.4, -2.0],
    [2.4, -2.0],
  ];
  puckCoords.forEach(([px, pz]) => {
    const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 20), puckMat);
    puck.position.set(px, 3.78, pz);
    worldGroup.add(puck);
  });

  // Walls: teal accent wall (left), cream right wall, cream back wall
  const tealWallMat = new THREE.MeshStandardMaterial({ color: 0x165e6d, roughness: 0.88 });
  const creamWallMat = new THREE.MeshStandardMaterial({ color: 0xdccfb8, roughness: 0.9 });
  const sidingMat = new THREE.MeshStandardMaterial({ map: createBlueSidingTexture(), roughness: 0.82 });

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.8, 11.2), tealWallMat);
  leftWall.position.set(-6.5, 1.9, -0.5);
  leftWall.receiveShadow = true;
  worldGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.8, 11.2), creamWallMat);
  rightWall.position.set(6.5, 1.9, -0.5);
  rightWall.receiveShadow = true;
  worldGroup.add(rightWall);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(13.25, 3.8, 0.25), creamWallMat);
  backWall.position.set(0, 1.9, -6.0);
  backWall.receiveShadow = true;
  worldGroup.add(backWall);

  // Front wall with open window cutout at x ∈ [-1.25, 1.25], y ∈ [1.15, 2.75], z = 5.0
  const buildFrontPiece = (w, h, x, y) => {
    // exterior blue siding + interior cream finish
    const ext = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.14), sidingMat);
    ext.position.set(x, y, 5.07);
    ext.receiveShadow = true;
    worldGroup.add(ext);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.14), creamWallMat);
    inner.position.set(x, y, 4.93);
    inner.receiveShadow = true;
    worldGroup.add(inner);
  };
  buildFrontPiece(5.4, 3.8, -3.95, 1.9); // left of window
  buildFrontPiece(5.4, 3.8, 3.95, 1.9); // right of window
  buildFrontPiece(2.5, 1.15, 0, 0.575); // below window
  buildFrontPiece(2.5, 1.05, 0, 3.275); // above window

  // Extended blue house facade flanking outside
  [-9.5, 9.5].forEach((ex) => {
    const sideWing = new THREE.Mesh(new THREE.BoxGeometry(6.2, 4.2, 0.3), sidingMat);
    sideWing.position.set(ex, 2.1, 5.0);
    worldGroup.add(sideWing);
  });

  // Gable roof edge above house
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x263242, roughness: 0.9 });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(26, 0.35, 3.4), roofMat);
  roof.position.set(0, 4.15, 5.8);
  roof.rotation.x = 0.22;
  worldGroup.add(roof);

  // Rooftop orange marquee banner (clean custom branding matching video mood)
  const bannerTex = createMarqueeBannerTexture('MOSQUITO · SUMMER NIGHT', 'FLY IN · DRINK 8 MG · ESCAPE');
  const bannerFrame = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 1.24, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.7 })
  );
  bannerFrame.position.set(0, 3.68, 5.45);
  worldGroup.add(bannerFrame);

  const bannerFace = new THREE.Mesh(
    new THREE.PlaneGeometry(4.62, 1.1),
    new THREE.MeshStandardMaterial({
      map: bannerTex,
      emissive: 0xd97706,
      emissiveMap: bannerTex,
      emissiveIntensity: 0.62,
      roughness: 0.4,
    })
  );
  bannerFace.position.set(0, 3.68, 5.57);
  worldGroup.add(bannerFace);

  // Matching interior wall poster
  const posterFace = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 0.68),
    new THREE.MeshStandardMaterial({
      map: bannerTex,
      emissive: 0x92400e,
      emissiveMap: bannerTex,
      emissiveIntensity: 0.25,
    })
  );
  posterFace.position.set(0, 2.7, -5.85);
  worldGroup.add(posterFace);

  // Window frame trim + TORN WINDOW SCREEN
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.5 });
  const winTop = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.14, 0.34), trimMat);
  winTop.position.set(0, 2.78, 5.0);
  worldGroup.add(winTop);
  const winBot = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.16, 0.42), trimMat);
  winBot.position.set(0, 1.12, 5.02);
  worldGroup.add(winBot);
  [-1.3, 1.3].forEach((wx) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.72, 0.34), trimMat);
    side.position.set(wx, 1.95, 5.0);
    worldGroup.add(side);
  });

  const tornScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.48, 1.58),
    new THREE.MeshBasicMaterial({
      map: createTornScreenTexture(),
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  tornScreen.position.set(0, 1.95, 5.08);
  worldGroup.add(tornScreen);

  // Warm golden light spill beam pouring outward from the window
  const lightSpill = new THREE.Mesh(
    new THREE.ConeGeometry(2.1, 4.4, 18, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.045,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  lightSpill.rotation.x = -Math.PI / 2;
  lightSpill.position.set(0, 1.85, 7.15);
  worldGroup.add(lightSpill);

  // Soft billowing interior linen curtains flanking the window
  const curtainMat = new THREE.MeshStandardMaterial({
    map: createCurtainTexture(),
    roughness: 0.95,
    side: THREE.DoubleSide,
  });
  const curtains = [];
  [-1.42, 1.42].forEach((cx, idx) => {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 2.35, 4, 8), curtainMat);
    c.position.set(cx, 1.92, 4.78);
    worldGroup.add(c);
    curtains.push({ mesh: c, side: idx === 0 ? -1 : 1 });
  });

  // Hanging summer string lights draped along house eaves
  const stringBulbMat = new THREE.MeshBasicMaterial({ color: 0xffe4a1 });
  for (let i = -8; i <= 8; i++) {
    const sx = i * 0.68;
    const sag = Math.sin((Math.abs(sx) / 5.6) * Math.PI) * 0.24;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), stringBulbMat);
    bulb.position.set(sx, 3.05 - sag, 5.42);
    worldGroup.add(bulb);
    if (i % 4 === 0) {
      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createGlowSpriteTexture('rgba(254, 215, 130, 1)'),
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
        })
      );
      glow.position.copy(bulb.position);
      glow.scale.set(0.75, 0.75, 1);
      worldGroup.add(glow);
    }
  }

  // Subtle exterior flower bushes right under the window + glowing nectar drops
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x264e32, roughness: 0.92 });
  const petalColors = [0xfda4af, 0xfbbf24, 0xf472b6, 0xfed7aa];
  const nectarOrbs = [];
  const nectarTex = createGlowSpriteTexture('rgba(94, 234, 212, 1)');
  for (let i = 0; i < 16; i++) {
    const bx = -4.2 + i * 0.56 + (Math.random() - 0.5) * 0.28;
    const bz = 5.75 + Math.random() * 1.45;
    const r = 0.32 + Math.random() * 0.28;
    const bush = new THREE.Mesh(new THREE.SphereGeometry(r, 9, 7), bushMat);
    bush.position.set(bx, r * 0.65, bz);
    bush.scale.set(1.2, 0.95, 1.0);
    worldGroup.add(bush);

    // Multi-petal blossoms on each bush
    for (let f = 0; f < 3; f++) {
      const fx = bx + (Math.random() - 0.5) * r * 1.1;
      const fy = r * 1.15 + Math.random() * 0.35;
      const fz = bz + (Math.random() - 0.5) * 0.35;
      const fMat = new THREE.MeshStandardMaterial({
        color: petalColors[(i + f) % petalColors.length],
        roughness: 0.65,
      });
      const flower = new THREE.Group();
      flower.position.set(fx, fy, fz);
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        const pet = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), fMat);
        pet.scale.set(1.3, 0.45, 0.85);
        pet.position.set(Math.cos(pa) * 0.065, 0, Math.sin(pa) * 0.065);
        pet.rotation.y = -pa;
        flower.add(pet);
      }
      const center = new THREE.Mesh(
        new THREE.SphereGeometry(0.038, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      flower.add(center);
      worldGroup.add(flower);

      // Select blossoms hold a glowing nectar drop for quick Dart refill!
      if (f === 0 && (i === 4 || i === 7 || i === 10 || i === 12)) {
        const orb = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: nectarTex,
            transparent: true,
            opacity: 0.9,
            depthWrite: false,
          })
        );
        orb.position.set(fx, fy + 0.25, fz);
        orb.scale.set(0.32, 0.32, 1);
        worldGroup.add(orb);
        nectarOrbs.push({ sprite: orb, base: new THREE.Vector3(fx, fy + 0.25, fz), cooldown: 0 });
      }
    }
  }

  // Outdoor Bug Zapper / pretty glowing trap (powers on during FEVERISH!)
  const zapperGroup = new THREE.Group();
  zapperGroup.position.set(3.2, 2.35, 6.0);
  const zapCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.08, 12),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
  );
  zapCap.position.y = 0.28;
  zapperGroup.add(zapCap);
  const zapBot = zapCap.clone();
  zapBot.position.y = -0.28;
  zapperGroup.add(zapBot);
  const zapCoreMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    emissive: 0x7c3aed,
    emissiveIntensity: 0.15,
    transparent: true,
    opacity: 0.85,
  });
  const zapCore = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.48, 12), zapCoreMat);
  zapperGroup.add(zapCore);
  const zapLight = new THREE.PointLight(0xa78bfa, 0, 8, 1.5);
  zapperGroup.add(zapLight);
  worldGroup.add(zapperGroup);

  // Rug
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 4.8),
    new THREE.MeshStandardMaterial({ map: createRugTexture(), roughness: 0.94 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(-0.2, 0.015, 0.8);
  rug.receiveShadow = true;
  worldGroup.add(rug);

  // TV & Media Console on left teal wall
  const tvCtrl = createTvTexture();
  const consoleMat = new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.65 });
  const tvStand = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 3.0), consoleMat);
  tvStand.position.set(-5.9, 0.325, 0.6);
  tvStand.castShadow = true;
  tvStand.receiveShadow = true;
  worldGroup.add(tvStand);

  const tvFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 1.58, 2.75),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35 })
  );
  tvFrame.position.set(-6.28, 1.72, 0.6);
  worldGroup.add(tvFrame);

  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.58, 1.42),
    new THREE.MeshBasicMaterial({ map: tvCtrl.texture })
  );
  tvScreen.rotation.y = Math.PI / 2;
  tvScreen.position.set(-6.21, 1.72, 0.6);
  worldGroup.add(tvScreen);

  // Potted plant in front-left corner
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.2, 0.45, 12),
    new THREE.MeshStandardMaterial({ color: 0x9a4a33, roughness: 0.85 })
  );
  pot.position.set(-5.3, 0.225, 3.7);
  worldGroup.add(pot);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.78 })
    );
    leaf.scale.set(0.55, 1.4, 0.22);
    leaf.position.set(-5.3 + Math.cos(a) * 0.24, 0.78 + (i % 2) * 0.14, 3.7 + Math.sin(a) * 0.24);
    leaf.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5);
    worldGroup.add(leaf);
  }

  // Gray 3-seat Couch facing left (-X toward TV)
  const couchMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.92 });
  const couchDarkMat = new THREE.MeshStandardMaterial({ color: 0x525866, roughness: 0.94 });
  const couchGroup = new THREE.Group();
  couchGroup.position.set(1.35, 0, 0.55);

  const seatBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.46, 3.95), couchDarkMat);
  seatBase.position.set(0, 0.23, 0);
  seatBase.castShadow = true;
  seatBase.receiveShadow = true;
  couchGroup.add(seatBase);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.95, 3.95), couchMat);
  backrest.position.set(0.48, 0.65, 0);
  backrest.castShadow = true;
  couchGroup.add(backrest);

  [-1.88, 1.88].forEach((az) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.68, 0.24), couchMat);
    arm.position.set(0, 0.34, az);
    couchGroup.add(arm);
  });

  worldGroup.add(couchGroup);

  // Coffee table + Pizza box + Pizza + Remote
  const tableMat = new THREE.MeshStandardMaterial({ color: 0x7c4d2b, roughness: 0.55 });
  const coffeeTop = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.08, 1.85), tableMat);
  coffeeTop.position.set(-0.75, 0.48, 0.65);
  coffeeTop.castShadow = true;
  coffeeTop.receiveShadow = true;
  worldGroup.add(coffeeTop);
  [[-1.18, -0.15], [-1.18, 1.45], [-0.32, -0.15], [-0.32, 1.45]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.48, 8), tableMat);
    leg.position.set(lx, 0.24, lz);
    worldGroup.add(leg);
  });

  const pizzaBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.05, 0.56),
    new THREE.MeshStandardMaterial({ color: 0xd8c3a5, roughness: 0.9 })
  );
  pizzaBox.position.set(-0.76, 0.545, 0.42);
  worldGroup.add(pizzaBox);
  const pizza = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.025, 18),
    new THREE.MeshStandardMaterial({ map: createPizzaTexture(), roughness: 0.72 })
  );
  pizza.position.set(-0.76, 0.575, 0.42);
  worldGroup.add(pizza);
  const pizzaPos = new THREE.Vector3(-0.76, 0.65, 0.42);

  // Soda cans & TV remote on coffee table
  const canColors = [0xdc2626, 0x2563eb];
  canColors.forEach((col, i) => {
    const can = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.048, 0.145, 12),
      new THREE.MeshStandardMaterial({ color: col, metalness: 0.55, roughness: 0.3 })
    );
    can.position.set(-0.62 + i * 0.18, 0.59, 1.05 + i * 0.12);
    worldGroup.add(can);
  });
  const remote = new THREE.Mesh(
    new THREE.BoxGeometry(0.075, 0.022, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5 })
  );
  remote.position.set(-0.95, 0.53, 1.12);
  remote.rotation.y = 0.4;
  worldGroup.add(remote);

  // Spinning ceiling fan overhead (interactive gentle knockback hazard!)
  const fanGroup = new THREE.Group();
  fanGroup.position.set(0.2, 3.44, 0.5);
  const fanRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.38, 10),
    new THREE.MeshStandardMaterial({ color: 0x292524, metalness: 0.4, roughness: 0.5 })
  );
  fanRod.position.y = 0.18;
  fanGroup.add(fanRod);
  const fanHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.09, 14),
    new THREE.MeshStandardMaterial({ color: 0x57534e, metalness: 0.5, roughness: 0.4 })
  );
  fanGroup.add(fanHub);
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.65 });
  for (let b = 0; b < 4; b++) {
    const ba = (b / 4) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.028, 0.2), bladeMat);
    blade.position.set(Math.cos(ba) * 0.68, 0, Math.sin(ba) * 0.68);
    blade.rotation.y = -ba;
    blade.rotation.x = 0.1;
    fanGroup.add(blade);
  }
  worldGroup.add(fanGroup);
  const fanCenter = new THREE.Vector3(0.2, 3.44, 0.5);

  // Glowing digital wall clock above dining nook
  const wallClock = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.46),
    new THREE.MeshBasicMaterial({ map: createClockTexture('21:47') })
  );
  wallClock.position.set(-3.4, 2.75, -5.85);
  worldGroup.add(wallClock);

  // Interior warm floating dust motes
  const dustMotes = [];
  const dustTex = createGlowSpriteTexture('rgba(255, 236, 179, 1)');
  for (let i = 0; i < 28; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: dustTex,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      })
    );
    const base = new THREE.Vector3(
      (Math.random() - 0.5) * 9.5,
      0.7 + Math.random() * 2.5,
      -4.2 + Math.random() * 8.4
    );
    sp.position.copy(base);
    sp.scale.setScalar(0.065 + Math.random() * 0.055);
    worldGroup.add(sp);
    dustMotes.push({ sprite: sp, base, phase: Math.random() * Math.PI * 2 });
  }

  // Armchair near right wall / lamp
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x8b6e58, roughness: 0.9 });
  const armChair = new THREE.Group();
  armChair.position.set(3.85, 0, -2.35);
  armChair.rotation.y = -0.58;
  const acSeat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.48, 1.1), chairMat);
  acSeat.position.y = 0.24;
  armChair.add(acSeat);
  const acBack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.98, 1.1), chairMat);
  acBack.position.set(0.45, 0.68, 0);
  armChair.add(acBack);
  [-0.52, 0.52].forEach((cz) => {
    const acArm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.68, 0.2), chairMat);
    acArm.position.set(0, 0.34, cz);
    armChair.add(acArm);
  });
  worldGroup.add(armChair);

  // Floor lamp beside armchair
  const lampPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.04, 1.95, 8),
    new THREE.MeshStandardMaterial({ color: 0x2f2a26, metalness: 0.5, roughness: 0.4 })
  );
  lampPole.position.set(4.55, 0.975, -2.55);
  worldGroup.add(lampPole);
  const lampShadeMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.72,
    side: THREE.DoubleSide,
    roughness: 0.6,
  });
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.38, 0.42, 16, 1, true), lampShadeMat);
  lampShade.position.set(4.55, 2.02, -2.55);
  worldGroup.add(lampShade);

  // Back dining table & chairs
  const diningTop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.09, 1.3), consoleMat);
  diningTop.position.set(-0.6, 0.78, -4.1);
  worldGroup.add(diningTop);
  [[-1.65, -4.62], [0.45, -4.62], [-1.65, -3.58], [0.45, -3.58]].forEach(([dx, dz]) => {
    const dl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), consoleMat);
    dl.position.set(dx, 0.39, dz);
    worldGroup.add(dl);
  });

  // Framed landscape painting on right wall
  const frameBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 1.48, 2.38),
    new THREE.MeshStandardMaterial({ color: 0x3b281a, roughness: 0.6 })
  );
  frameBox.position.set(6.35, 2.05, 0.2);
  worldGroup.add(frameBox);
  const paintPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.18, 1.28),
    new THREE.MeshStandardMaterial({ map: createPaintingTexture(), roughness: 0.7 })
  );
  paintPlane.rotation.y = -Math.PI / 2;
  paintPlane.position.set(6.3, 2.05, 0.2);
  worldGroup.add(paintPlane);

  // Bookshelf on right wall further back
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.3, 1.7), consoleMat);
  shelf.position.set(6.15, 1.15, -2.9);
  worldGroup.add(shelf);
  const bookColors = [0xdc2626, 0x2563eb, 0xf59e0b, 0x059669, 0x7c3aed, 0xec4899];
  for (let row = 0; row < 4; row++) {
    for (let b = 0; b < 7; b++) {
      const bh = 0.24 + ((row + b) % 3) * 0.05;
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, bh, 0.14),
        new THREE.MeshStandardMaterial({ color: bookColors[(row * 5 + b) % bookColors.length], roughness: 0.75 })
      );
      book.position.set(5.98, 0.52 + row * 0.48, -3.5 + b * 0.19);
      worldGroup.add(book);
    }
  }

  // Sleeping curled-up orange dog/cat on the rug near TV
  const dogGroup = new THREE.Group();
  dogGroup.position.set(-2.25, 0.18, 2.15);
  const furMat = new THREE.MeshStandardMaterial({ color: 0xc97b36, roughness: 0.96 });
  const dogBody = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 10), furMat);
  dogBody.scale.set(1.25, 0.54, 0.92);
  dogBody.castShadow = true;
  dogGroup.add(dogBody);
  const dogHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), furMat);
  dogHead.position.set(0.36, 0.05, 0.14);
  dogGroup.add(dogHead);
  [-0.1, 0.1].forEach((ez) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 6), furMat);
    ear.position.set(0.42, 0.18, 0.14 + ez);
    ear.rotation.z = -0.35;
    dogGroup.add(ear);
  });
  const dogTail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.4, 8), furMat);
  dogTail.rotation.z = Math.PI / 2;
  dogTail.rotation.y = 0.55;
  dogTail.position.set(-0.34, -0.04, 0.24);
  dogGroup.add(dogTail);
  worldGroup.add(dogGroup);
  const dogTargetPos = new THREE.Vector3(-2.15, 0.34, 2.18);

  // Old socks on the floor next to the armchair (easter egg!)
  const socksGroup = new THREE.Group();
  socksGroup.position.set(2.55, 0.06, -1.65);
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

  // Greenish perfume wisps above the old socks (stronger in breath mode)
  const sockWisps = [];
  const sockSpriteTex = createGlowSpriteTexture('rgba(134, 239, 172, 1)');
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sockSpriteTex,
        transparent: true,
        opacity: 0.15,
        depthWrite: false,
      })
    );
    sp.position.set(2.6 + (Math.random() - 0.5) * 0.25, 0.2 + i * 0.18, -1.6 + (Math.random() - 0.5) * 0.25);
    sp.scale.set(0.55, 0.55, 1);
    worldGroup.add(sp);
    sockWisps.push({ sprite: sp, phase: i * 1.1 });
  }

  // Exterior twilight fireflies / dust motes
  const fireflies = [];
  const ffTex = createGlowSpriteTexture('rgba(253, 224, 71, 1)');
  for (let i = 0; i < 18; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: ffTex,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      })
    );
    const base = new THREE.Vector3(
      (Math.random() - 0.5) * 11,
      0.7 + Math.random() * 2.8,
      5.6 + Math.random() * 5.2
    );
    sp.position.copy(base);
    sp.scale.setScalar(0.16 + Math.random() * 0.14);
    worldGroup.add(sp);
    fireflies.push({ sprite: sp, base, phase: Math.random() * Math.PI * 2 });
  }

  // Furniture obstacle AABBs inside room
  const obstacles = [
    { minX: -6.5, maxX: -5.4, minY: 0, maxY: 2.55, minZ: -1.0, maxZ: 2.2 }, // TV + console
    { minX: -1.35, maxX: -0.15, minY: 0, maxY: 0.65, minZ: -0.35, maxZ: 1.65 }, // coffee table
    { minX: -1.85, maxX: 0.65, minY: 0, maxY: 0.88, minZ: -4.8, maxZ: -3.4 }, // dining table
  ];

  const update = (t, dt, { feverish, breathMode }) => {
    tvCtrl.update(t);

    // Subtle sleeping breath on the orange dog
    dogBody.scale.y = 0.54 + Math.sin(t * 1.6) * 0.03;

    // Spinning ceiling fan (accelerates slightly during FEVERISH!)
    fanGroup.rotation.y += (feverish ? 4.4 : 2.3) * dt;

    // Soft billowing curtains by the torn screen
    for (const c of curtains) {
      c.mesh.rotation.y = Math.sin(t * 0.8 + c.side) * 0.08 * c.side;
      c.mesh.rotation.z = Math.sin(t * 0.6) * 0.025 * c.side;
    }

    // Interior golden dust motes
    for (const d of dustMotes) {
      d.sprite.position.x = d.base.x + Math.sin(t * 0.25 + d.phase) * 0.3;
      d.sprite.position.y = d.base.y + Math.cos(t * 0.3 + d.phase) * 0.18;
      d.sprite.material.opacity = feverish ? 0.38 : 0.2;
    }

    // Exterior nectar orb respawn & pulse
    for (const orb of nectarOrbs) {
      if (orb.cooldown > 0) {
        orb.cooldown -= dt;
        orb.sprite.visible = false;
      } else {
        orb.sprite.visible = true;
        orb.sprite.position.y = orb.base.y + Math.sin(t * 2.4 + orb.base.x) * 0.07;
        orb.sprite.material.opacity = 0.7 + Math.sin(t * 3.5 + orb.base.x) * 0.25;
      }
    }

    // Sock scent wisps drift upward
    for (const w of sockWisps) {
      const cycle = ((t * 0.55 + w.phase) % 1.4) / 1.4;
      w.sprite.position.y = 0.15 + cycle * 1.05;
      w.sprite.position.x = 2.6 + Math.sin(t * 1.5 + w.phase) * 0.12;
      w.sprite.material.opacity = Math.sin(cycle * Math.PI) * (breathMode ? 0.62 : 0.18);
    }

    // Fireflies drift gently outside
    for (const f of fireflies) {
      f.sprite.position.x = f.base.x + Math.sin(t * 0.6 + f.phase) * 0.4;
      f.sprite.position.y = f.base.y + Math.sin(t * 0.9 + f.phase * 1.3) * 0.25;
      f.sprite.material.opacity = 0.35 + Math.sin(t * 2.1 + f.phase) * 0.3;
    }

    // Lights & bug zapper ramp dramatically when FEVERISH!
    const targetMain = feverish ? 3.4 : 1.85;
    const targetDining = feverish ? 2.2 : 0.95;
    const targetLamp = feverish ? 2.1 : 1.05;
    livingMainLight.intensity += (targetMain - livingMainLight.intensity) * 0.04;
    diningLight.intensity += (targetDining - diningLight.intensity) * 0.04;
    floorLampLight.intensity += (targetLamp - floorLampLight.intensity) * 0.04;
    puckMat.emissiveIntensity += ((feverish ? 2.2 : 0.55) - puckMat.emissiveIntensity) * 0.05;

    const targetZap = feverish ? 3.6 + Math.sin(t * 4) * 0.45 : 0;
    zapLight.intensity += (targetZap - zapLight.intensity) * 0.05;
    zapCoreMat.emissiveIntensity += ((feverish ? 2.8 : 0.15) - zapCoreMat.emissiveIntensity) * 0.05;
  };

  return {
    dogTargetPos,
    dogGroup,
    pizzaPos,
    fanCenter,
    zapperPos: zapperGroup.position,
    nectarOrbs,
    socksPos: new THREE.Vector3(2.6, 0.35, -1.6),
    obstacles,
    update,
  };
}
